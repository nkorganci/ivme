package com.hedefyks;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.hedefyks.tracking.StudentStudyDashboard;
import com.hedefyks.user.Role;
import java.time.LocalDate;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class StudentStudyDashboardTest extends TestBase {
    @Test
    void dashboardTracksDistinctAnswersAndKeepsGoalsAndMixedTestsPerStudent() throws Exception {
        var first = user("planner", Role.USER);
        user("other", Role.USER);
        var question = question("plan-q", "Matematik", "A");
        var session = login("planner", "Sifre1234");
        var other = login("other", "Sifre1234");
        String path = "/api/student-dashboard";
        mvc.perform(get(path).session(session)).andExpect(status().isOk())
                .andExpect(jsonPath("$.goal").doesNotExist());
        LocalDate target = LocalDate.now(StudentStudyDashboard.ZONE).plusMonths(3);
        send(session, put(path + "/goal"), """
                {"examDate":"%s","area":"TYT","tytTarget":80,"weeklyHours":7}
                """.formatted(target)).andExpect(status().isOk()).andExpect(jsonPath("$.goal.tytTarget").value(80));
        for (boolean correct : new boolean[]{false, true}) {
            jdbc.update("""
                    INSERT INTO question_attempts(user_id,question_id,client_event_id,event_type,
                      selected_answer,correct_answer,is_correct,created_at)
                    VALUES (?,?,?,'ANSWER',?,'A',?,now())
                    """, first.getId(), question.getId(), UUID.randomUUID(), correct ? "A" : "B", correct);
        }
        mvc.perform(get(path).session(session)).andExpect(status().isOk())
                .andExpect(jsonPath("$.periods[0].questionTarget").value(6))
                .andExpect(jsonPath("$.periods[1].activity.solved").value(1))
                .andExpect(jsonPath("$.periods[1].activity.wrong").value(1))
                .andExpect(jsonPath("$.priorities[0].name").value("Konu"));
        mvc.perform(get(path).session(other)).andExpect(status().isOk()).andExpect(jsonPath("$.goal").doesNotExist());
        var one = send(session, post(path + "/mixed"), "{}").andExpect(status().isOk());
        var two = send(session, post(path + "/mixed"), "{}").andExpect(status().isOk());
        assertThat(read(one).path("sessionId").asLong()).isPositive().isEqualTo(read(two).path("sessionId").asLong());
        send(other, post(path + "/mixed"), "{}").andExpect(status().isBadRequest());
    }
}
