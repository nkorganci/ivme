package com.hedefyks.config;

import com.hedefyks.user.AppUserDetails;
import com.hedefyks.user.UserRepository;
import com.hedefyks.auth.StudentImpersonation;
import com.hedefyks.auth.DevLoginController;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

/** Revoke existing sessions on the next API request after blocking or account deletion. */
final class AccountStatusFilter extends OncePerRequestFilter {
    private final UserRepository users;
    private final boolean requireEmail;

    AccountStatusFilter(UserRepository users, boolean requireEmail) {
        this.users = users;
        this.requireEmail = requireEmail;
    }

    @Override protected boolean shouldNotFilter(HttpServletRequest request) {
        return !request.getRequestURI().startsWith("/api/");
    }

    @Override protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                               FilterChain chain) throws ServletException, IOException {
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        Long managerId = StudentImpersonation.managerId(request.getSession(false));
        boolean managerRevoked = managerId != null
                && !StudentImpersonation.activeManager(users.findById(managerId).orElse(null));
        if (authentication != null && authentication.getPrincipal() instanceof AppUserDetails principal
                && (!users.accountActive(principal.id()) || managerRevoked)) {
            var session = request.getSession(false);
            if (session != null) session.invalidate();
            SecurityContextHolder.clearContext();
        }
        // An old tab must never save its form into a newly selected student's account.
        String expectedUser = request.getHeader("X-Ivme-User-Id");
        var current = SecurityContextHolder.getContext().getAuthentication();
        if (expectedUser != null && current != null && current.getPrincipal() instanceof AppUserDetails principal
                && !expectedUser.equals(principal.id().toString())) {
            response.setStatus(409);
            response.setHeader("X-Ivme-Account-Changed", "true");
            response.setContentType("application/json;charset=UTF-8");
            response.getWriter().write("{\"hata\":\"Hesap değişti. Sayfayı yenileyip tekrar dene.\"}");
            return;
        }
        String path = request.getRequestURI();
        if (requireEmail && managerId == null && current != null
                && current.getPrincipal() instanceof AppUserDetails principal
                && !allowedBeforeVerification(path)
                && !DevLoginController.isLocalTestSession(principal, request)
                && users.findById(principal.id()).map(user -> user.requiresEmailVerification()).orElse(false)) {
            response.setStatus(403);
            response.setHeader("X-Ivme-Email-Verification", "required");
            response.setContentType("application/json;charset=UTF-8");
            response.getWriter().write("{\"hata\":\"Devam etmek için e-posta adresini doğrula.\"}");
            return;
        }
        chain.doFilter(request, response);
    }

    private static boolean allowedBeforeVerification(String path) {
        return switch (path) {
            case "/api/auth/me", "/api/auth/logout", "/api/auth/login",
                 "/api/auth/email-verification/confirm", "/api/auth/email-verification/resend",
                 "/api/auth/dev-accounts", "/api/auth/dev-login" -> true;
            default -> path.startsWith("/api/auth/dev-switch/");
        };
    }
}
