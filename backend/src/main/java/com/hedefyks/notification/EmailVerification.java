package com.hedefyks.notification;

import com.hedefyks.common.ApiException;
import com.hedefyks.user.User;
import java.net.URI;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EmailVerification {
    private record Link(UUID token, String email, Long userId) {}

    private final JdbcClient jdbc;
    private final RegistrationMail mail;
    private final RegistrationMailSettings settings;
    private final String site;
    private final boolean inviteExisting;
    private final boolean localLinks;

    public EmailVerification(JdbcClient jdbc, RegistrationMail mail, RegistrationMailSettings settings,
            @Value("${app.public-base-url:}") String site,
            @Value("${app.student-mail.invite-existing:false}") boolean inviteExisting,
            @Value("${app.student-mail.local-links:false}") boolean localLinks) {
        this.jdbc = jdbc;
        this.mail = mail;
        this.settings = settings;
        this.site = site.replaceAll("/+$", "");
        this.inviteExisting = inviteExisting;
        this.localLinks = localLinks && site.isBlank();
    }

    public boolean ready() {
        if (!settings.senderReady()) return false;
        try {
            URI url = URI.create(site);
            return url.getHost() != null && url.getUserInfo() == null && url.getRawQuery() == null
                    && url.getRawFragment() == null && ("https".equals(url.getScheme())
                    || ("http".equals(url.getScheme()) && "localhost".equals(url.getHost())));
        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    @Transactional
    public String requestSignup(String email) {
        if (!localLinks && !ready()) throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                "Doğrulama e-postası şu anda gönderilemiyor. Daha sonra tekrar dene.");
        if (User.isSharedRoleEmail(email)) return null;
        jdbc.sql("SELECT 1 FROM pg_advisory_xact_lock(hashtext(lower(:email)))")
                .param("email", email).query(Integer.class).single();
        UUID token = UUID.randomUUID();
        int created = jdbc.sql("""
                INSERT INTO email_verification_links(token, email, expires_at, sent_at)
                SELECT :token, :email, now() + interval '1 hour', CASE WHEN :local THEN now() END
                WHERE NOT EXISTS (SELECT 1 FROM users WHERE lower(email) = lower(:email))
                  AND (:local OR NOT EXISTS (SELECT 1 FROM email_verification_links
                       WHERE lower(email) = lower(:email) AND created_at > now() - interval '2 minutes'))
                """).param("token", token).param("email", email).param("local", localLinks).update();
        return localLinks && created == 1 ? "/kayit#kayit=" + token : null;
    }

    public String requestExisting(long userId, String email) {
        if (!localLinks && !ready()) throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                "Doğrulama e-postası şu anda gönderilemiyor. Daha sonra tekrar dene.");
        if (!email.matches("^[^ @]+@[^ @]+[.][^ @]+$"))
            throw ApiException.badRequest("Geçerli bir e-posta adresi gir.");
        UUID token = UUID.randomUUID();
        int created = jdbc.sql("""
                INSERT INTO email_verification_links(token, email, user_id, expires_at, sent_at)
                VALUES (:token, :email, :user, now() + interval '7 days', CASE WHEN :local THEN now() END)
                ON CONFLICT (user_id) WHERE user_id IS NOT NULL DO UPDATE SET
                    token=excluded.token, email=excluded.email, expires_at=excluded.expires_at,
                    created_at=now(), sent_at=excluded.sent_at, failed_at=NULL
                WHERE :local OR email_verification_links.created_at <= now() - interval '2 minutes'
                """).param("token", token).param("email", email).param("user", userId)
                .param("local", localLinks).update();
        return localLinks && created == 1 ? "/kayit#dogrula=" + token : null;
    }

    public void consumeSignup(String email, UUID token) {
        if (token == null || jdbc.sql("""
                DELETE FROM email_verification_links WHERE token = :token AND lower(email) = lower(:email)
                  AND user_id IS NULL AND expires_at > now() AND sent_at IS NOT NULL
                """).param("token", token).param("email", email).update() != 1) {
            throw ApiException.badRequest("E-posta bağlantısı geçersiz veya süresi dolmuş. Yeni bağlantı iste.");
        }
    }

    public void invalidateAddress(long userId) {
        jdbc.sql("DELETE FROM email_verification_links WHERE user_id = :userId").param("userId", userId).update();
        jdbc.sql("UPDATE users SET email_verified_at = NULL WHERE id = :userId").param("userId", userId).update();
    }

    @Transactional
    public void confirmExisting(UUID token) {
        int updated = jdbc.sql("""
                WITH consumed AS (
                    UPDATE email_verification_links SET expires_at = now()
                    WHERE token = :token AND user_id IS NOT NULL AND expires_at > now() AND sent_at IS NOT NULL
                    RETURNING user_id, email
                )
                UPDATE users u SET email_verified_at = now() FROM consumed
                WHERE u.id = consumed.user_id AND lower(u.email) = lower(consumed.email) AND u.archived_at IS NULL
                """).param("token", token).update();
        if (updated != 1) throw ApiException.badRequest("E-posta bağlantısı geçersiz veya süresi dolmuş.");
    }

    @Scheduled(fixedDelayString = "${app.student-mail.verification-delay:5000}")
    @Transactional
    public void deliverNext() {
        if (!ready()) return;
        jdbc.sql("DELETE FROM email_verification_links WHERE user_id IS NULL AND expires_at < now() - interval '1 day'").update();
        if (inviteExisting) {
            jdbc.sql("""
                    INSERT INTO email_verification_links (token, email, user_id, expires_at)
                    SELECT gen_random_uuid(), u.email, u.id, now() + interval '7 days' FROM users u
                    WHERE u.enabled AND u.archived_at IS NULL AND u.email_verified_at IS NULL
                      AND NOT u.site_manager AND u.role IN ('USER', 'PARENT', 'TEACHER') AND u.email ~ '^[^ @]+@[^ @]+[.][^ @]+$'
                      AND NOT EXISTS (SELECT 1 FROM email_verification_links l WHERE l.user_id = u.id)
                    ORDER BY u.id LIMIT 20 ON CONFLICT DO NOTHING
                    """).update();
        }
        var next = jdbc.sql("""
                SELECT l.token, l.email, l.user_id FROM email_verification_links l
                WHERE l.sent_at IS NULL AND l.failed_at IS NULL AND l.expires_at > now()
                  AND (l.user_id IS NULL OR EXISTS (SELECT 1 FROM users u WHERE u.id = l.user_id
                       AND u.enabled AND u.archived_at IS NULL AND lower(u.email) = lower(l.email)
                       AND u.email_verified_at IS NULL))
                ORDER BY (l.user_id IS NOT NULL), l.created_at, l.token LIMIT 1 FOR UPDATE SKIP LOCKED
                """).query((rs, row) -> new Link(rs.getObject(1, UUID.class), rs.getString(2), rs.getObject(3, Long.class))).optional();
        next.ifPresent(link -> {
            String fragment = link.userId() == null ? "#kayit=" : "#dogrula=";
            var result = mail.send(link.token(), link.email(), "İvme e-posta doğrulama",
                    link.userId() == null
                            ? "E-posta adresini doğrulayıp İvme kaydını tamamlamak için bağlantıyı aç:\n"
                              + site + "/kayit" + fragment + link.token()
                              + "\n\nBağlantı 1 saat geçerli. Formu gönderdikten sonra yönetici onayıyla giriş yapabilirsin."
                              + "\nBu isteği sen göndermediysen e-postayı yok sayabilirsin."
                            : "İvme hesabının e-posta adresini doğrulamak için bağlantıyı aç:\n"
                              + site + "/kayit" + fragment + link.token());
            jdbc.sql(result.accepted() ? "UPDATE email_verification_links SET sent_at = now() WHERE token = :token"
                    : "UPDATE email_verification_links SET failed_at = now() WHERE token = :token")
                    .param("token", link.token()).update();
        });
    }
}
