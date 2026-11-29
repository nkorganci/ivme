package com.hedefyks.notification;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import com.hedefyks.TestBase;
import com.hedefyks.tracking.StudentStudyDashboard;
import com.hedefyks.user.Role;
import com.hedefyks.user.User;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

class StudentMailTest extends TestBase {
    @Autowired JdbcClient client;
    @Autowired PlatformTransactionManager transactionManager;
    @Autowired StudentStudyDashboard dashboard;

    private RegistrationMailSettings sender() {
        var settings = new RegistrationMailSettings();
        settings.setSender("sender@example.com");
        settings.setApiKey("fixture-key");
        return settings;
    }

    @Test
    void verificationSendsOneInvitationWithoutCreatingOrChangingAccounts() {
        user("student", Role.USER);
        var mail = mock(BrevoRegistrationMail.class);
        when(mail.send(any(UUID.class), anyString(), anyString(), anyString()))
                .thenReturn(new BrevoRegistrationMail.Result(true, false, null, "fixture"));
        var verification = new EmailVerification(client, mail, sender(), "https://example.com", true);
        var tx = new TransactionTemplate(transactionManager);
        tx.executeWithoutResult(ignored -> verification.requestSignup("new@example.com"));
        tx.executeWithoutResult(ignored -> verification.requestSignup("new@example.com"));
        tx.executeWithoutResult(ignored -> verification.requestSignup(User.SHARED_ROLE_EMAIL));
        for (int i = 0; i < 3; i++) tx.executeWithoutResult(ignored -> verification.deliverNext());

        verify(mail).send(any(UUID.class), eq("new@example.com"), anyString(),
                org.mockito.AdditionalMatchers.and(contains("/kayit#kayit="), contains("yönetici onayı")));
        verify(mail).send(any(UUID.class), eq("student@example.com"), anyString(), contains("/kayit#dogrula="));
        verifyNoMoreInteractions(mail);
        assertThat(users.existsByEmail("new@example.com")).isFalse();
        assertThat(jdbc.queryForObject("SELECT email_verified_at IS NOT NULL FROM users WHERE username='student'", Boolean.class)).isFalse();
    }

    @Test
    void reportSendsAtEightOnlyToVerifiedStudentsAndOncePerCycle() {
        var student = user("verified", Role.USER);
        student.setEmailVerifiedAt(Instant.parse("2026-01-01T00:00:00Z"));
        users.save(student);
        user("unverified", Role.USER);
        var parent = user("parent", Role.PARENT);
        parent.setEmailVerifiedAt(student.getEmailVerifiedAt());
        users.save(parent);
        var mail = mock(BrevoRegistrationMail.class);
        when(mail.send(any(UUID.class), anyString(), anyString(), anyString()))
                .thenReturn(new BrevoRegistrationMail.Result(true, false, null, "fixture"));
        var verification = new EmailVerification(client, mail, sender(), "https://example.com", false);
        var report = new StudentProgressMail(client, mail, verification, dashboard, true, "https://example.com");
        var due = LocalDate.of(2026, 1, 4).atTime(8, 0).atZone(StudentStudyDashboard.ZONE);
        var tx = new TransactionTemplate(transactionManager);
        tx.executeWithoutResult(ignored -> report.deliverAt(due.minusMinutes(1)));
        tx.executeWithoutResult(ignored -> report.deliverAt(due.plusDays(1)));
        verifyNoInteractions(mail);
        tx.executeWithoutResult(ignored -> report.deliverAt(due));
        tx.executeWithoutResult(ignored -> report.deliverAt(due.plusMinutes(1)));
        verify(mail).send(any(UUID.class), eq("verified@example.com"), eq("İvme çalışma raporun"),
                contains("Bu dönemde kayıtlı soru çözümü yok."));
        verifyNoMoreInteractions(mail);
        assertThat(jdbc.queryForObject("SELECT state FROM student_progress_mail", String.class)).isEqualTo("ACCEPTED");
    }
}
