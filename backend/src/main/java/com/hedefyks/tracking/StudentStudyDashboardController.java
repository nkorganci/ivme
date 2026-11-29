package com.hedefyks.tracking;

import com.hedefyks.common.ApiException;
import com.hedefyks.study.StudySessionService;
import com.hedefyks.user.AppUserDetails;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/student-dashboard")
public class StudentStudyDashboardController {
    private final StudentStudyDashboard dashboard;
    private final StudySessionService sessions;
    private final JdbcClient jdbc;

    public StudentStudyDashboardController(StudentStudyDashboard dashboard, StudySessionService sessions, JdbcClient jdbc) {
        this.dashboard = dashboard;
        this.sessions = sessions;
        this.jdbc = jdbc;
    }

    @GetMapping
    public StudentStudyDashboard.Dashboard get(@AuthenticationPrincipal AppUserDetails student) {
        return dashboard.dashboard(student.id());
    }

    @PutMapping("/goal")
    public StudentStudyDashboard.Dashboard goal(@AuthenticationPrincipal AppUserDetails student,
            @Valid @RequestBody StudentStudyDashboard.GoalInput input) {
        dashboard.saveGoal(student.id(), input);
        return dashboard.dashboard(student.id());
    }

    @PostMapping("/mixed")
    @Transactional
    public Map<String, Long> mixed(@AuthenticationPrincipal AppUserDetails student) {
        long user = student.id();
        dashboard.requireYks(user);
        LocalDate today = LocalDate.now(StudentStudyDashboard.ZONE);
        String area = jdbc.sql("SELECT area FROM student_yks_goals WHERE user_id=:user AND exam_date>=:today FOR UPDATE")
                .param("user", user).param("today", today).query(String.class).optional()
                .orElseThrow(() -> ApiException.badRequest("Önce sınav hedefini belirle."));
        Long active = dashboard.activeMixed(user);
        if (active != null) return Map.of("sessionId", active);
        var existing = jdbc.sql("SELECT session_id FROM student_mixed_practice WHERE user_id=:user AND study_date=:today")
                .param("user", user).param("today", today).query(Long.class).optional();
        if (existing.isPresent()) return Map.of("sessionId", existing.get());

        var recent = relevant(dashboard.activity(user, today.minusDays(6), today.plusDays(1), true).topics(), area);
        var older = relevant(dashboard.activity(user, today.minusDays(90), today.minusDays(6), true).topics(), area);
        var session = sessions.createDashboardMix(user, area.equals("TYT"), recent, older);
        jdbc.sql("INSERT INTO student_mixed_practice(user_id,study_date,session_id) VALUES (:user,:today,:session)")
                .param("user", user).param("today", today).param("session", session.id()).update();
        return Map.of("sessionId", session.id());
    }

    private static List<StudentStudyDashboard.Topic> relevant(List<StudentStudyDashboard.Topic> topics, String area) {
        return topics.stream().filter(t -> !t.name().equals("Konu belirtilmemiş"))
                .filter(t -> !area.equals("TYT") || t.exam().equals("TYT")).toList();
    }
}
