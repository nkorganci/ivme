package com.hedefyks.user;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@org.hibernate.annotations.DynamicUpdate
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
public class User {

    public static final String SHARED_ROLE_EMAIL = "nkorganci@gmail.com";

    public static boolean isSharedRoleEmail(String email) {
        return SHARED_ROLE_EMAIL.equalsIgnoreCase(email);
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String username;
    private String email;
    private Instant emailVerifiedAt;

    public boolean requiresEmailVerification() {
        return emailVerifiedAt == null && (role == Role.USER || role == Role.PARENT || role == Role.TEACHER)
                && !siteManager;
    }

    @Column(length = 16)
    private String phone;

    @Column(name = "password_hash")
    private String passwordHash;

    @Column(name = "password_change_required", nullable = false)
    private boolean passwordChangeRequired;

    @Enumerated(EnumType.STRING)
    private Role role = Role.USER;

    private boolean enabled = true;

    @Column(nullable = false)
    private boolean approved = true;

    @Enumerated(EnumType.STRING)
    private AccountCategory category;
    @Column(name="site_manager")
    private boolean siteManager;
    @Column(name="archived_at")
    private Instant archivedAt;
    @Column(name="pause_reason")
    private String pauseReason;
    @Column(name="last_login_at")
    private Instant lastLoginAt;
    @Column(name="last_seen_at")
    private Instant lastSeenAt;

    @Column(name="active_seconds", nullable=false)
    private long activeSeconds;

    @Column(name="last_login_country_code", length=2)
    private String lastLoginCountryCode;

    @Column(name = "created_at")
    private Instant createdAt = Instant.now();
}
