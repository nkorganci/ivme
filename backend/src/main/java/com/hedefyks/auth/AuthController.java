package com.hedefyks.auth;

import com.hedefyks.auth.AuthDtos.LoginRequest;
import com.hedefyks.auth.AuthDtos.RegisterRequest;
import com.hedefyks.auth.AuthDtos.UserDto;
import com.hedefyks.common.ApiException;
import com.hedefyks.progress.LoginActivity;
import com.hedefyks.user.AppUserDetails;
import com.hedefyks.user.Role;
import com.hedefyks.user.User;
import com.hedefyks.user.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.time.Duration;
import java.util.Locale;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    public record ActivityRequest(@NotNull @Min(1) @Max(90) Integer activeSeconds) {}

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final AuthenticationManager authManager;
    private final SecurityContextRepository contextRepository;
    private final LoginActivity loginActivity;
    private final boolean requireEmail;
    private final com.hedefyks.notification.EmailVerification emailVerification;
    private final com.hedefyks.notification.RegistrationNotificationOutbox registrationNotifications;

    // Kaba kuvvet koruması: aynı IP + kullanıcı için 10 dk'da 8, aynı IP için toplam 40 hatalı giriş; IP başına saatte 10 kayıt
    private final SlidingWindowLimiter loginPerUser = new SlidingWindowLimiter(8, Duration.ofMinutes(10));
    private final SlidingWindowLimiter loginPerIp = new SlidingWindowLimiter(40, Duration.ofMinutes(10));
    private final SlidingWindowLimiter registerPerIp = new SlidingWindowLimiter(10, Duration.ofHours(1));

    public AuthController(UserRepository users, PasswordEncoder encoder, AuthenticationManager authManager,
                          SecurityContextRepository contextRepository, LoginActivity loginActivity,
                          com.hedefyks.notification.EmailVerification emailVerification,
                          @org.springframework.beans.factory.annotation.Value("${app.student-mail.require-existing:true}") boolean requireEmail,
                          com.hedefyks.notification.RegistrationNotificationOutbox registrationNotifications) {
        this.users = users;
        this.encoder = encoder;
        this.authManager = authManager;
        this.contextRepository = contextRepository;
        this.loginActivity = loginActivity;
        this.emailVerification = emailVerification;
        this.requireEmail = requireEmail;
        this.registrationNotifications = registrationNotifications;
    }

    public record VerificationRequest(
            @jakarta.validation.constraints.Email @jakarta.validation.constraints.NotBlank
            @jakarta.validation.constraints.Size(max = 254) String email) {}
    public record VerificationConfirmation(@NotNull java.util.UUID token) {}

    @PostMapping("/email-verification")
    public ResponseEntity<Map<String, String>> requestEmailVerification(@Valid @RequestBody VerificationRequest body,
            HttpServletRequest request) {
        String key = clientIp(request) + "|email";
        if (registerPerIp.isBlocked(key)) throw tooManyRequests("Çok fazla doğrulama isteği gönderildi.");
        registerPerIp.record(key);
        return verificationAccepted(emailVerification.requestSignup(body.email().trim()));
    }

    @PostMapping("/email-verification/confirm")
    public ResponseEntity<Void> confirmEmail(@Valid @RequestBody VerificationConfirmation body) {
        emailVerification.confirmExisting(body.token());
        return ResponseEntity.noContent().build();
    }

    public record ExistingVerificationRequest(
            @jakarta.validation.constraints.Email @jakarta.validation.constraints.Size(max = 254) String email,
            @jakarta.validation.constraints.Size(max = 1024) String password) {
        @Override public String toString() { return "ExistingVerificationRequest[redacted]"; }
    }

    @PostMapping("/email-verification/resend")
    @org.springframework.transaction.annotation.Transactional
    public ResponseEntity<Map<String, String>> resendEmail(@AuthenticationPrincipal AppUserDetails me,
            @Valid @RequestBody ExistingVerificationRequest body, HttpServletRequest request) {
        User user = users.findById(me.id()).orElseThrow();
        if (StudentImpersonation.managerId(request.getSession(false)) != null || !user.requiresEmailVerification()) throw ApiException.badRequest("E-posta adresin zaten doğrulandı.");
        String address = body.email() == null || body.email().isBlank() ? user.getEmail() : body.email().trim();
        if (!address.equalsIgnoreCase(user.getEmail())) {
            if (body.password() == null || !encoder.matches(body.password(), user.getPasswordHash()))
                throw ApiException.badRequest("Adresi değiştirmek için mevcut şifreni doğru gir.");
            if (User.isSharedRoleEmail(address) || users.existsByEmail(address))
                throw ApiException.badRequest("Bu adres kullanılamıyor.");
            emailVerification.invalidateAddress(user.getId());
            user.setEmail(address);
        }
        return verificationAccepted(emailVerification.requestExisting(user.getId(), address));
    }

    private ResponseEntity<Map<String, String>> verificationAccepted(String localLink) {
        if (localLink == null) return ResponseEntity.accepted().build();
        return ResponseEntity.accepted().cacheControl(CacheControl.noStore()).body(Map.of("localLink", localLink));
    }

    @PostMapping("/register")
    @org.springframework.transaction.annotation.Transactional
    public ResponseEntity<UserDto> register(@Valid @RequestBody RegisterRequest req, HttpServletRequest request) {
        String ip = clientIp(request);
        if (registerPerIp.isBlocked(ip)) {
            throw tooManyRequests("Çok fazla kayıt denemesi yapıldı. Lütfen daha sonra tekrar dene.");
        }
        registerPerIp.record(ip);
        String username = req.username().trim();
        String email = req.email().trim();
        String phone = PhoneNumbers.normalize(req.phone());
        PasswordRules.checkBytes(req.password(), "password");
        if (users.existsByUsername(username)) {
            throw new ApiException(HttpStatus.CONFLICT, "Bu kullanıcı adı alınmış.",
                    Map.of("username", "Bu kullanıcı adı alınmış."));
        }
        if (User.isSharedRoleEmail(email) || users.existsByEmail(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "Bu e-posta ile zaten bir hesap var.",
                    Map.of("email", "Bu e-posta ile zaten bir hesap var."));
        }
        emailVerification.consumeSignup(email, req.emailToken());
        User u = new User();
        u.setEmailVerifiedAt(java.time.Instant.now());
        u.setUsername(username);
        u.setEmail(email);
        u.setPhone(phone);
        u.setPasswordHash(encoder.encode(req.password()));
        u.setApproved(false);
        u.setCategory(req.category());
        u.setRole(switch(req.category()) { case STUDENT -> Role.USER; case PARENT -> Role.PARENT; case TEACHER -> Role.TEACHER; });
        users.save(u);
        registrationNotifications.enqueue(u.getId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(UserDto.of(u));
    }

    @PostMapping("/login")
    public UserDto login(@Valid @RequestBody LoginRequest req, HttpServletRequest request, HttpServletResponse response) {
        String ip = clientIp(request);
        String userKey = ip + "|" + req.login().trim().toLowerCase(Locale.ROOT);
        if (loginPerUser.isBlocked(userKey) || loginPerIp.isBlocked(ip)) {
            throw tooManyRequests("Çok fazla hatalı giriş denemesi. Lütfen birkaç dakika sonra tekrar dene.");
        }
        Authentication auth;
        try {
            auth = authManager.authenticate(UsernamePasswordAuthenticationToken.unauthenticated(
                    req.login().trim(), req.password()));
        } catch (AuthenticationException e) {
            // Explain the pending state only after checking the supplied password.
            User pending = users.findByLogin(req.login().trim()).orElse(null);
            if (pending != null && !pending.isApproved() && pending.isEnabled() && pending.getArchivedAt() == null
                    && encoder.matches(req.password(), pending.getPasswordHash())) {
                throw new ApiException(HttpStatus.FORBIDDEN,
                        "Kaydınız alındı. Yönetici onayı verildikten sonra sisteme giriş yapabilirsiniz.");
            }
            loginPerUser.record(userKey);
            loginPerIp.record(ip);
            // Hangi alanın yanlış olduğunu söylemeyiz (kullanıcı adı sızdırmamak için)
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Kullanıcı adı veya şifre hatalı");
        }
        AppUserDetails principal = (AppUserDetails) auth.getPrincipal();
        User signedIn = users.findById(principal.id())
                .orElseThrow(() -> ApiException.notFound("Kullanıcı bulunamadı."));
        if (signedIn.isPasswordChangeRequired() && signedIn.getRole() != Role.USER
                && !isLocalRequest(request)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Geçici yetkili hesabı yalnız yerel bilgisayarda kullanılabilir.");
        }
        loginPerUser.clear(userKey);
        // A regular login always discards any previous manager return identity.
        StudentImpersonation.clearManager(request.getSession(false));
        if (request.getSession(false) != null) {
            request.changeSessionId();                       // oturum sabitlemeye karşı
        }
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(auth);
        SecurityContextHolder.setContext(context);
        contextRepository.saveContext(context, request, response);
        loginActivity.login(principal.id(), request.getSession(), cloudflareCountry(request));
        return UserDto.of(signedIn, false, requireEmail);
    }

    @PostMapping("/activity")
    public ResponseEntity<Void> recordActivity(@AuthenticationPrincipal AppUserDetails me,
            @Valid @RequestBody ActivityRequest activity, HttpServletRequest request) {
        if (StudentImpersonation.managerId(request.getSession(false)) == null)
            loginActivity.active(me.id(), request.getSession(false), activity.activeSeconds());
        return ResponseEntity.noContent().build();
    }

    private static String cloudflareCountry(HttpServletRequest request) {
        if (request.getHeader("CF-Connecting-IP") == null) return null;
        String country = request.getHeader("CF-IPCountry");
        if (country == null) return null;
        String normalized = country.trim().toUpperCase(Locale.ROOT);
        return normalized.matches("[A-Z]{2}|T1") ? normalized : null;
    }

    private static boolean isLocalRequest(HttpServletRequest request) {
        if (request.getHeader("CF-Connecting-IP") != null) return false;
        String remote = request.getRemoteAddr();
        if (!"127.0.0.1".equals(remote) && !"::1".equals(remote)
                && !"0:0:0:0:0:0:0:1".equals(remote)) return false;
        String host = request.getServerName();
        String forwardedHost = request.getHeader("X-Forwarded-Host");
        return localHost(host) && (forwardedHost == null || localHost(forwardedHost));
    }

    private static boolean localHost(String host) {
        return host != null && host.matches("(?i)^(localhost|127\\.0\\.0\\.1|\\[::1\\]|::1)(:\\d{1,5})?$");
    }

    private static ApiException tooManyRequests(String message) {
        return new ApiException(HttpStatus.TOO_MANY_REQUESTS, message);
    }

    /** Yalnız yerel cloudflared vekilinden gelen istemci başlığına güvenir. */
    private static String clientIp(HttpServletRequest request) {
        String remote = request.getRemoteAddr();
        if (!"127.0.0.1".equals(remote) && !"::1".equals(remote)
                && !"0:0:0:0:0:0:0:1".equals(remote)) {
            return remote;
        }
        String ip = request.getHeader("CF-Connecting-IP");
        if (ip != null && ip.length() <= 45 && ip.matches("[0-9A-Fa-f:.]+")) {
            return ip;
        }
        return remote;
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(@AuthenticationPrincipal AppUserDetails me, HttpServletRequest request) {
        var session = request.getSession(false);
        if (session != null) {
            Long manager = StudentImpersonation.managerId(session);
            loginActivity.logout(manager == null ? me.id() : manager, session);
            session.invalidate();
        }
        SecurityContextHolder.clearContext();
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    public UserDto me(@AuthenticationPrincipal AppUserDetails me, HttpServletRequest request) {
        return UserDto.of(users.findById(me.id())
                .orElseThrow(() -> ApiException.notFound("Kullanıcı bulunamadı.")),
                StudentImpersonation.managerId(request.getSession(false)) != null, requireEmail,
                DevLoginController.isLocalTestSession(me, request));
    }
}
