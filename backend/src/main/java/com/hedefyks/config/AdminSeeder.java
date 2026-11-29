package com.hedefyks.config;

import com.hedefyks.user.Role;
import com.hedefyks.user.User;
import com.hedefyks.user.UserRepository;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Yönetici hesabını açılışta, şifre YALNIZ yapılandırmadan (ortam değişkeni) gelirse oluşturur.
 * Hesap zaten varsa dokunmaz (arayüzden değiştirilen şifre ezilmez).
 * Kaynak kodda gerçek şifre yoktur.
 */
@Component
class AdminSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminSeeder.class);

    private final AppProperties props;
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final Environment env;

    AdminSeeder(AppProperties props, UserRepository users, PasswordEncoder encoder, Environment env) {
        this.props = props;
        this.users = users;
        this.encoder = encoder;
        this.env = env;
    }

    @Override
    public void run(ApplicationArguments args) {
        boolean dev = env.acceptsProfiles(Profiles.of("dev", "test"));
        if (!dev) {
            if (!Boolean.TRUE.equals(env.getProperty("server.servlet.session.cookie.secure", Boolean.class))) {
                throw new IllegalStateException("Üretimde güvenli oturum çerezi gerekli (YKS_COOKIE_SECURE=true).");
            }
            URI site;
            try {
                site = URI.create(props.publicBaseUrl());
            } catch (RuntimeException e) {
                throw new IllegalStateException("Üretimde geçerli HTTPS site adresi gerekli (YKS_SITE_ADRESI).", e);
            }
            if (!"https".equalsIgnoreCase(site.getScheme()) || site.getHost() == null
                    || site.getUserInfo() != null || site.getQuery() != null || site.getFragment() != null) {
                throw new IllegalStateException("Üretimde geçerli HTTPS site adresi gerekli (YKS_SITE_ADRESI).");
            }
            for (User privileged : users.findByRoleIn(List.of(Role.ADMIN, Role.OPERATOR))) {
                if (privileged.isPasswordChangeRequired()) {
                    throw new IllegalStateException("Geçici parolalı yetkili hesapla üretim başlatılamaz; hesabın parolasını yerelde değiştir.");
                }
                if (encoder.matches("root", privileged.getPasswordHash())) {
                    throw new IllegalStateException("Varsayılan root parolası olan yetkili hesapla üretim başlatılamaz; parolayı değiştir.");
                }
            }
        }
        AppProperties.Admin admin = props.admin();
        if (admin == null || admin.password() == null || admin.password().isBlank()) {
            log.info("YKS_ADMIN_SIFRE tanımlı değil; yönetici hesabı oluşturulmadı.");
            return;
        }
        if (users.existsByUsername(admin.username())) {
            return;
        }
        if (!dev && (admin.password().codePointCount(0, admin.password().length()) < 8
                || admin.password().getBytes(StandardCharsets.UTF_8).length > 72)) {
            throw new IllegalStateException("Üretimde yönetici şifresi en az 8 karakter ve en fazla 72 UTF-8 bayt olmalı (YKS_ADMIN_SIFRE).");
        }
        User u = new User();
        u.setUsername(admin.username());
        u.setEmail("admin".equalsIgnoreCase(admin.username()) ? User.SHARED_ROLE_EMAIL : admin.email());
        u.setPasswordHash(encoder.encode(admin.password()));
        u.setRole(Role.ADMIN);
        users.save(u);
        log.info("Yönetici hesabı oluşturuldu: {}", admin.username());
    }
}
