package com.hedefyks.notification;

import com.hedefyks.tracking.StudentStudyDashboard;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZonedDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class StudentProgressMail {
    private static final LocalDate CYCLE_START = LocalDate.of(2026, 1, 1);
    private static final LocalTime SEND_AT = LocalTime.of(8, 0);
    private record Delivery(long student, String email, UUID eventKey) {}

    private final JdbcClient jdbc;
    private final BrevoRegistrationMail mail;
    private final EmailVerification verification;
    private final StudentStudyDashboard dashboard;
    private final boolean enabled;
    private final String site;

    public StudentProgressMail(JdbcClient jdbc, BrevoRegistrationMail mail, EmailVerification verification,
            StudentStudyDashboard dashboard, @Value("${app.student-mail.reports-enabled:false}") boolean enabled,
            @Value("${app.public-base-url:}") String site) {
        this.jdbc = jdbc;
        this.mail = mail;
        this.verification = verification;
        this.dashboard = dashboard;
        this.enabled = enabled;
        this.site = site.replaceAll("/+$", "");
    }

    @Scheduled(fixedDelayString = "${app.student-mail.report-delay:10000}")
    @Transactional
    public void deliver() {
        if (!enabled || !verification.ready()) return;
        deliverAt(ZonedDateTime.now(StudentStudyDashboard.ZONE));
    }

    void deliverAt(ZonedDateTime now) {
        LocalDate today = now.toLocalDate();
        if (now.toLocalTime().isBefore(SEND_AT) || ChronoUnit.DAYS.between(CYCLE_START, today) % 3 != 0) return;

        jdbc.sql("""
                INSERT INTO student_progress_mail(user_id,report_date)
                SELECT id,:today FROM users u WHERE u.role='USER' AND u.approved AND u.enabled
                    AND u.archived_at IS NULL AND u.email_verified_at IS NOT NULL AND NOT EXISTS (
                        SELECT 1 FROM student_progress_mail m WHERE m.user_id=u.id AND m.report_date=:today)
                ORDER BY u.id LIMIT 100 ON CONFLICT DO NOTHING
                """).param("today", today).update();
        var delivery = jdbc.sql("""
                SELECT m.user_id,u.email,m.event_key FROM student_progress_mail m JOIN users u ON u.id=m.user_id
                WHERE m.report_date=:today AND m.state='PENDING' AND m.next_attempt_at<=now()
                    AND u.role='USER' AND u.approved AND u.enabled AND u.archived_at IS NULL
                    AND u.email_verified_at IS NOT NULL
                ORDER BY m.next_attempt_at,m.user_id LIMIT 1 FOR UPDATE OF m,u SKIP LOCKED
                """).param("today", today)
                .query((rs, i) -> new Delivery(rs.getLong(1), rs.getString(2), rs.getObject(3, UUID.class))).optional();

        delivery.ifPresent(job -> {
            int marked = jdbc.sql("""
                    UPDATE student_progress_mail SET first_attempt_at=coalesce(first_attempt_at,now())
                    WHERE event_key=:key AND (first_attempt_at IS NULL OR first_attempt_at>now()-interval '15 minutes')
                    """).param("key", job.eventKey()).update();
            if (marked == 0) {
                state(job, "FAILED");
                return;
            }
            var current = dashboard.activity(job.student(), today.minusDays(3), today, false);
            var previous = dashboard.activity(job.student(), today.minusDays(6), today.minusDays(3), false);
            var result = mail.send(job.eventKey(), job.email(), "İvme çalışma raporun", message(today, current, previous));
            if (result.accepted()) state(job, "ACCEPTED");
            else if (!result.retryable()) state(job, "FAILED");
            else jdbc.sql("UPDATE student_progress_mail SET next_attempt_at=now()+interval '2 minutes' WHERE event_key=:key")
                    .param("key", job.eventKey()).update();
        });
    }

    private void state(Delivery job, String state) {
        jdbc.sql("UPDATE student_progress_mail SET state=:state WHERE event_key=:key")
                .param("state", state).param("key", job.eventKey()).update();
    }

    private String message(LocalDate today, StudentStudyDashboard.Activity current, StudentStudyDashboard.Activity previous) {
        StringBuilder body = new StringBuilder("Merhaba,\n\n");
        body.append(today.minusDays(3)).append(" – ").append(today.minusDays(1)).append("\n");
        if (current.solved() == 0) body.append("Bu dönemde kayıtlı soru çözümü yok.\n");
        else body.append("%d soru · %d doğru · %d yanlış\n".formatted(current.solved(), current.correct(), current.wrong()));
        current.topics().stream().limit(6).forEach(t -> body.append("• ").append(t.subject()).append(" / ")
                .append(t.name()).append(" · ").append(t.solved()).append(" soru, ").append(t.wrong()).append(" yanlış\n"));
        if (current.solved() > 0 && previous.solved() > 0) {
            double change = 100.0 * ((double) current.correct() / current.solved() - (double) previous.correct() / previous.solved());
            body.append(String.format(Locale.forLanguageTag("tr"), "\nÖnceki döneme göre doğruluk farkı %+.1f yüzde puan.\n", change));
        }
        current.topics().stream().filter(t -> t.wrong() > 0 && !t.name().equals("Konu belirtilmemiş"))
                .max(java.util.Comparator.comparingInt(StudentStudyDashboard.Topic::wrong))
                .ifPresent(t -> body.append("\nSıradaki tekrar · ").append(t.subject()).append(" / ").append(t.name()).append('\n'));
        return body.append("\nSonraki çalışmanı ve tüm konu sonuçlarını görmek için İvme'yi aç:\n").append(site).append('/').toString();
    }
}
