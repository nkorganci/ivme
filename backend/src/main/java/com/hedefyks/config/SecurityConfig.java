package com.hedefyks.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hedefyks.common.GlobalExceptionHandler.ErrorBody;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.crypto.password.DelegatingPasswordEncoder;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.www.BasicAuthenticationFilter;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Oturum çerezi (JSESSIONID, HttpOnly) + çift gönderimli CSRF (XSRF-TOKEN çerezi → X-XSRF-TOKEN başlığı).
 * Şifreler BCrypt ile saklanır ({bcrypt} önekli; ileride algoritma yükseltmek kolay).
 */
@Configuration
public class SecurityConfig {

    @Bean
    PasswordEncoder passwordEncoder() {
        var encoder = (DelegatingPasswordEncoder) PasswordEncoderFactories.createDelegatingPasswordEncoder();
        // Local fixtures use "!" to mark accounts without a usable password.
        encoder.setDefaultPasswordEncoderForMatches(new PasswordEncoder() {
            @Override public String encode(CharSequence rawPassword) {
                throw new UnsupportedOperationException();
            }
            @Override public boolean matches(CharSequence rawPassword, String encodedPassword) {
                return false;
            }
        });
        return encoder;
    }

    @Bean
    AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) throws Exception {
        return configuration.getAuthenticationManager();
    }

    @Bean
    SecurityContextRepository securityContextRepository() {
        return new HttpSessionSecurityContextRepository();
    }

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http, ObjectMapper mapper,
                                    SecurityContextRepository contextRepository,
                                    com.hedefyks.user.UserRepository users,
                                    @Value("${server.servlet.session.cookie.secure:false}") boolean secureCookies,
                                    @Value("${app.csrf-cookie-name:XSRF-TOKEN}") String csrfCookieName,
                                    @Value("${app.student-mail.require-existing:true}") boolean requireEmail)
            throws Exception {
        CookieCsrfTokenRepository csrfTokens = CookieCsrfTokenRepository.withHttpOnlyFalse();
        csrfTokens.setCookieName(csrfCookieName);
        if (secureCookies) {
            csrfTokens.setCookieCustomizer(cookie -> cookie.secure(true));
        }
        http
                .securityContext(c -> c.securityContextRepository(contextRepository))
                .csrf(csrf -> csrf
                        .csrfTokenRepository(csrfTokens)
                        .csrfTokenRequestHandler(new CsrfTokenRequestAttributeHandler()))
                .headers(headers -> {
                    headers.frameOptions(frame -> frame.disable());
                    headers.addHeaderWriter((request, response) -> response.setHeader("X-Frame-Options",
                            request.getRequestURI().matches("^/api/topic-pdfs/[0-9]+/file$|^/api/learning-resources/pdf/[0-9]+$")
                                    ? "SAMEORIGIN" : "DENY"));
                    if (secureCookies) {
                        headers.httpStrictTransportSecurity(hsts -> hsts
                                .requestMatcher(request -> true)
                                .includeSubDomains(false)
                                .maxAgeInSeconds(15552000));
                    }
                })
                .addFilterAfter(new CsrfCookieFilter(), BasicAuthenticationFilter.class)
                .addFilterBefore(new AccountStatusFilter(users, requireEmail),
                        org.springframework.security.web.access.intercept.AuthorizationFilter.class)
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/actuator/health/liveness", "/actuator/health/readiness").permitAll()
                        .requestMatchers("/actuator/metrics", "/actuator/metrics/**").hasRole("ADMIN")
                        .requestMatchers("/actuator/**").denyAll()
                        .requestMatchers("/api/auth/register", "/api/auth/email-verification", "/api/auth/email-verification/confirm", "/api/auth/login", "/api/auth/dev-login", "/api/auth/dev-accounts", "/api/auth/dev-switch/*", "/api/auth/dev-physics-review-login", "/api/auth/dev-teacher-review-login").permitAll()
                        .requestMatchers("/api/admin/accounts", "/api/admin/accounts/**").hasRole("SITE_MANAGER")
                        .requestMatchers(HttpMethod.GET, "/api/admin/students").hasRole("SITE_MANAGER")
                        .requestMatchers("/api/admin/stats").hasRole("ADMIN")
                        .requestMatchers("/api/admin/**").denyAll()
                        .requestMatchers("/api/operator/**").hasRole("OPERATOR")
                        .requestMatchers("/api/auth/me", "/api/auth/email-verification/resend", "/api/auth/logout", "/api/auth/activity", "/api/auth/impersonation/stop", "/api/auth/dev-review-available", "/api/account/**").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/questions/*/image", "/api/questions/*/solution-image")
                            .hasAnyRole("USER", "OPERATOR")
                        .requestMatchers("/api/**").hasRole("USER")
                        .anyRequest().permitAll())                      // ön yüz dosyaları
                .exceptionHandling(e -> e
                        .authenticationEntryPoint((req, res, ex) ->
                                writeError(mapper, res, HttpStatus.UNAUTHORIZED, "Devam etmek için giriş yapmalısın."))
                        .accessDeniedHandler((req, res, ex) ->
                                writeError(mapper, res, HttpStatus.FORBIDDEN, "Bu işlem için yetkin yok.")))
                .formLogin(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable)
                .logout(AbstractHttpConfigurer::disable);               // çıkış /api/auth/logout ile
        return http.build();
    }

    private static void writeError(ObjectMapper mapper, HttpServletResponse res, HttpStatus status, String message)
            throws IOException {
        res.setStatus(status.value());
        res.setContentType(MediaType.APPLICATION_JSON_VALUE);
        res.setCharacterEncoding("UTF-8");
        mapper.writeValue(res.getWriter(), new ErrorBody(message, null));
    }

    /** Ertelenmiş CSRF belirtecini her istekte yükler; böylece XSRF-TOKEN çerezi ilk istekte yazılır. */
    static final class CsrfCookieFilter extends OncePerRequestFilter {
        @Override
        protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
                throws ServletException, IOException {
            CsrfToken token = (CsrfToken) request.getAttribute(CsrfToken.class.getName());
            if (token != null) {
                token.getToken();
            }
            chain.doFilter(request, response);
        }
    }
}
