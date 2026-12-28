package com.hedefyks;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.hedefyks.user.Role;
import com.hedefyks.user.User;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpSession;

class MockExamTest extends TestBase {
    private static final String PATH = "/api/mock-exams";
    private static final String SUBJECTS = "[{\"section\":\"TYT\",\"name\":\"Matematik\",\"questions\":40,\"correct\":15,\"wrong\":1,\"blank\":24}]";
    private static final String TOPICS = "[{\"section\":\"TYT\",\"subject\":\"Matematik\",\"code\":\"21.3.1\",\"name\":\"Rasyonel Sayılar\",\"correct\":1,\"wrong\":0,\"blank\":0}]";

    private static String body(String name, String subjects, String topics, long revision) {
        return "{\"examDate\":\"2026-10-10\",\"name\":\"" + name + "\",\"subjects\":" + subjects + ",\"topics\":" + topics
                + ",\"revision\":" + revision + "}";
    }

    @Test
    void studentAddsEditsAndDeletesOnlyOwnExams() throws Exception {
        user("exam_ayse", Role.USER);
        user("exam_mehmet", Role.USER);
        MockHttpSession session = login("exam_ayse", "Sifre1234"), other = login("exam_mehmet", "Sifre1234");

        send(session, get(PATH), null).andExpect(status().isOk()).andExpect(jsonPath("$.exams").isEmpty());
        long id = read(send(session, post(PATH), body("Deneme 1", SUBJECTS, TOPICS, 0)).andExpect(status().isCreated())).path("id").asLong();
        send(session, post(PATH), body("Deneme 1", SUBJECTS, TOPICS, 0)).andExpect(status().isConflict());
        send(session, get(PATH), null).andExpect(jsonPath("$.exams[0].examDate").value("2026-10-10"))
                .andExpect(jsonPath("$.exams[0].subjects[0].correct").value(15))
                .andExpect(jsonPath("$.exams[0].topics[0].name").value("Rasyonel Sayılar"));

        send(other, get(PATH), null).andExpect(jsonPath("$.exams").isEmpty());
        send(other, put(PATH + "/" + id), body("Başkası", SUBJECTS, "[]", 1)).andExpect(status().isConflict());
        send(other, delete(PATH + "/" + id), null).andExpect(status().isNotFound());

        send(session, put(PATH + "/" + id), body("Deneme 1b", SUBJECTS, "[]", 1)).andExpect(jsonPath("$.revision").value(2));
        send(session, put(PATH + "/" + id), body("Eski", SUBJECTS, "[]", 1)).andExpect(status().isConflict());
        send(session, delete(PATH + "/" + id), null).andExpect(status().isNoContent());
        assertThat(jdbc.queryForList("SELECT operation FROM user_record_audit WHERE record_type = 'mock_exam_results' ORDER BY id",
                String.class)).containsExactly("INSERT", "UPDATE", "DELETE");
    }

    @Test
    void inconsistentNumbersAndOtherRolesAreRejected() throws Exception {
        user("exam_ayse", Role.USER);
        user("exam_teacher", Role.TEACHER);
        MockHttpSession session = login("exam_ayse", "Sifre1234");
        for (String subjects : new String[]{"[]", "null", SUBJECTS.replace("\"blank\":24", "\"blank\":23"),
                SUBJECTS.replace("\"wrong\":1", "\"wrong\":-1"), SUBJECTS.replace("\"TYT\"", "\"XYZ\""),
                "[" + SUBJECTS.substring(1, SUBJECTS.length() - 1) + "," + SUBJECTS.substring(1)})
            send(session, post(PATH), body("Deneme", subjects, "[]", 0)).andExpect(status().isBadRequest());
        send(session, post(PATH), body(" ", SUBJECTS, "[]", 0)).andExpect(status().isBadRequest());
        send(session, post(PATH), body("Deneme", SUBJECTS, TOPICS.replace("\"subject\":\"Matematik\"", "\"subject\":\"Fizik\""), 0))
                .andExpect(status().isBadRequest());
        send(session, post(PATH), body("Deneme", SUBJECTS, TOPICS.replace("\"correct\":1", "\"correct\":0"), 0))
                .andExpect(status().isBadRequest());
        mvc.perform(get(PATH)).andExpect(status().isUnauthorized());
        send(login("exam_teacher", "Sifre1234"), get(PATH), null).andExpect(status().isForbidden());
        assertThat(jdbc.queryForObject("SELECT count(*) FROM mock_exam_results", Integer.class)).isZero();
    }

    @Test
    void examsAreExportedWithTheAccountAndErasedWithIt() throws Exception {
        User mehmet;
        user("exam_ayse", Role.USER);
        mehmet = user("exam_mehmet", Role.USER);
        MockHttpSession session = login("exam_ayse", "Sifre1234"), other = login("exam_mehmet", "Sifre1234");
        send(session, post(PATH), body("Benim", SUBJECTS, "[]", 0)).andExpect(status().isCreated());
        send(other, post(PATH), body("Onun", SUBJECTS, "[]", 0)).andExpect(status().isCreated());
        send(session, post("/api/account/export"), "{\"currentPassword\":\"Sifre1234\"}").andExpect(status().isOk())
                .andExpect(jsonPath("$.mockExams.length()").value(1)).andExpect(jsonPath("$.mockExams[0].name").value("Benim"));
        send(session, post("/api/account/delete"), "{\"currentPassword\":\"Sifre1234\",\"confirmation\":\"HESABIMI SIL\"}")
                .andExpect(status().isNoContent());
        assertThat(jdbc.queryForList("SELECT user_id FROM mock_exam_results", Long.class)).containsExactly(mehmet.getId());
    }
}
