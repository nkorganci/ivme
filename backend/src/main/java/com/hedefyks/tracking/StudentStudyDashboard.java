package com.hedefyks.tracking;

import com.hedefyks.common.ApiException;
import com.hedefyks.examtrack.ExamTrackService;
import com.hedefyks.question.ExamType;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.*;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StudentStudyDashboard {
    public static final ZoneId ZONE = ZoneId.of("Europe/Istanbul");
    public enum Area { TYT, SAY, EA, SOZ, DIL }
    public record GoalInput(@NotNull LocalDate examDate, @NotNull Area area,
            @NotNull @DecimalMin("0") @DecimalMax("120") @Digits(integer=3, fraction=2) BigDecimal tytTarget,
            @DecimalMin("0") @DecimalMax("80") @Digits(integer=2, fraction=2) BigDecimal aytTarget,
            @NotNull @Min(1) @Max(60) Integer weeklyHours) {}
    public record Goal(LocalDate examDate, Area area, double tytTarget, Double aytTarget, int weeklyHours, LocalDate startedOn) {}
    public record Topic(String exam, String subject, String name, int solved, int wrong, Instant lastSeen) {}
    public record Activity(int solved, int correct, int wrong, List<Topic> topics) {}
    public record Period(String label, LocalDate from, LocalDate until, int questionTarget, int trialTarget, Activity activity) {}
    public record Dashboard(LocalDate today, Goal goal, List<Period> periods, List<Topic> priorities, Long mixedSessionId,
            com.fasterxml.jackson.databind.JsonNode tytRows, com.fasterxml.jackson.databind.JsonNode aytRows) {}

    private final JdbcClient jdbc;
    private final ExamTrackService tracks;
    private final com.fasterxml.jackson.databind.ObjectMapper json;

    public StudentStudyDashboard(JdbcClient jdbc, ExamTrackService tracks, com.fasterxml.jackson.databind.ObjectMapper json) {
        this.jdbc = jdbc;
        this.tracks = tracks;
        this.json = json;
    }

    public void requireYks(long student) {
        if (!tracks.examTypes(student).contains(ExamType.TYT)) throw ApiException.badRequest("Bu çalışma planı YKS içindir.");
    }

    @Transactional
    public void saveGoal(long student, GoalInput goal) {
        requireYks(student);
        LocalDate today = LocalDate.now(ZONE);
        if (!goal.examDate().isAfter(today) || goal.examDate().isAfter(today.plusYears(3)))
            throw ApiException.badRequest("Bugünden sonraki üç yıl içinde bir sınav tarihi seç.");
        if ((goal.area() == Area.TYT) != (goal.aytTarget() == null))
            throw ApiException.badRequest("Seçtiğin alana uygun hedef netleri gir.");
        jdbc.sql("""
                INSERT INTO student_yks_goals(user_id,exam_date,area,tyt_target,ayt_target,weekly_hours,started_on)
                VALUES (:student,:date,:area,:tyt,:ayt,:hours,:today)
                ON CONFLICT (user_id) DO UPDATE SET exam_date=excluded.exam_date, area=excluded.area,
                  tyt_target=excluded.tyt_target, ayt_target=excluded.ayt_target, weekly_hours=excluded.weekly_hours,
                  started_on=CASE WHEN student_yks_goals.exam_date < :today THEN :today ELSE student_yks_goals.started_on END
                """).param("student", student).param("date", goal.examDate()).param("area", goal.area().name())
                .param("tyt", goal.tytTarget()).param("ayt", goal.aytTarget()).param("hours", goal.weeklyHours())
                .param("today", today).update();
    }

    public Dashboard dashboard(long student) {
        requireYks(student);
        LocalDate today = LocalDate.now(ZONE);
        Goal goal = jdbc.sql("SELECT * FROM student_yks_goals WHERE user_id=:student").param("student", student)
                .query((rs, i) -> new Goal(rs.getObject("exam_date", LocalDate.class), Area.valueOf(rs.getString("area")),
                        rs.getDouble("tyt_target"), nullableNet(rs.getBigDecimal("ayt_target")), rs.getInt("weekly_hours"),
                        rs.getObject("started_on", LocalDate.class))).optional().orElse(null);
        if (goal == null) return new Dashboard(today, null, List.of(), List.of(), null, null, null);

        LocalDate monday = today.with(DayOfWeek.MONDAY);
        LocalDate month = today.withDayOfMonth(1);
        var periods = List.of(
                period(student, "Bugün", today, today, today, goal),
                period(student, "Bu hafta", monday, monday.plusDays(6), today, goal),
                period(student, "Bu ay", month, month.plusMonths(1).minusDays(1), today, goal),
                period(student, "Sınava kadar", goal.startedOn(), goal.examDate(), today, goal));
        var priorities = priorities(student, today);
        Long mixed = activeMixed(student);
        return new Dashboard(today, goal, periods, priorities, mixed, trialRows(student, true),
                goal.area() == Area.TYT ? null : trialRows(student, false));
    }

    public List<Topic> priorities(long student, LocalDate today) {
        return activity(student, today.minusDays(27), today.plusDays(1), true).topics().stream()
                .filter(topic -> topic.wrong() > 0 && !topic.name().equals("Konu belirtilmemiş"))
                .sorted(Comparator.comparingInt(Topic::wrong).reversed().thenComparing(Topic::name))
                .limit(3).toList();
    }

    public Long activeMixed(long student) {
        return jdbc.sql("""
                SELECT s.id FROM student_mixed_practice p JOIN study_sessions s ON s.id=p.session_id
                WHERE p.user_id=:student AND s.status='IN_PROGRESS' ORDER BY p.study_date DESC LIMIT 1
                """).param("student", student).query(Long.class).optional().orElse(null);
    }

    private static Double nullableNet(BigDecimal net) {
        return net == null ? null : net.doubleValue();
    }

    private Period period(long student, String label, LocalDate from, LocalDate until, LocalDate today, Goal goal) {
        LocalDate starts = from.isBefore(goal.startedOn()) ? goal.startedOn() : from;
        LocalDate ends = until.isAfter(goal.examDate()) ? goal.examDate() : until;
        long days = Math.max(0, ChronoUnit.DAYS.between(starts, ends) + 1);
        int questions = (int) Math.ceil(days * goal.weeklyHours() * 6.0 / 7);
        int trials = days == 0 || label.equals("Bugün") ? 0 : (int) Math.ceil(days / 7.0);
        LocalDate observedThrough = today.isBefore(until) ? today : until;
        return new Period(label, from, until, questions, trials, activity(student, from, observedThrough.plusDays(1), true));
    }

    public Activity activity(long student, LocalDate from, LocalDate until, boolean yksOnly) {
        if (!from.isBefore(until)) return new Activity(0, 0, 0, List.of());
        List<Topic> topics = jdbc.sql("""
                WITH answers AS (
                    SELECT a.question_id, q.exam_type, q.subject, q.topic, a.created_at AS answered, a.is_correct
                    FROM question_attempts a JOIN questions q ON q.id=a.question_id
                    WHERE a.user_id=:student AND a.event_type='ANSWER' AND a.created_at>=:from AND a.created_at<:until
                    UNION ALL
                    SELECT eq.question_id, q.exam_type, eq.subject, eq.topic, e.submitted_at, eq.is_correct
                    FROM exams e JOIN exam_questions eq ON eq.exam_id=e.id JOIN questions q ON q.id=eq.question_id
                    WHERE e.user_id=:student AND e.status='SUBMITTED' AND eq.is_correct IS NOT NULL
                      AND e.submitted_at>=:from AND e.submitted_at<:until
                ), first_answers AS (
                    SELECT DISTINCT ON (question_id) * FROM answers
                    WHERE NOT :yks OR exam_type IN ('TYT', 'AYT', 'YDT')
                    ORDER BY question_id, answered, is_correct
                )
                SELECT exam_type, subject, coalesce(nullif(topic,''),'Konu belirtilmemiş'),
                       count(*), count(*) FILTER (WHERE NOT is_correct), max(answered)
                FROM first_answers GROUP BY 1,2,3 ORDER BY 4 DESC,1,2,3
                """).param("student", student).param("from", from.atStartOfDay(ZONE).toOffsetDateTime())
                .param("until", until.atStartOfDay(ZONE).toOffsetDateTime()).param("yks", yksOnly)
                .query((rs, i) -> new Topic(rs.getString(1), rs.getString(2), rs.getString(3),
                        rs.getInt(4), rs.getInt(5), rs.getTimestamp(6).toInstant())).list();
        int total = topics.stream().mapToInt(Topic::solved).sum();
        int wrong = topics.stream().mapToInt(Topic::wrong).sum();
        return new Activity(total, total - wrong, wrong, topics);
    }

    private com.fasterxml.jackson.databind.JsonNode trialRows(long student, boolean tyt) {
        String sql = tyt ? "SELECT payload->'rows' FROM tyt_trial_sheets WHERE user_id=:student"
                : "SELECT payload->'rows' FROM ayt_trial_sheets WHERE user_id=:student";
        var raw = jdbc.sql(sql).param("student", student).query(String.class).optional();
        try {
            return raw.isPresent() ? json.readTree(raw.get()) : json.createArrayNode();
        } catch (java.io.IOException error) { throw new IllegalStateException(error); }
    }
}
