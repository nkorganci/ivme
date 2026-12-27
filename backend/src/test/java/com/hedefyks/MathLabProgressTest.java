package com.hedefyks;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.hedefyks.user.Role;
import com.hedefyks.user.User;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpSession;

class MathLabProgressTest extends TestBase {
    private static final String PATH = "/api/math-lab/progress";
    private static final String STATE = "{\"stops\":{\"egim\":{\"done\":true,\"at\":5}},\"types\":{},\"hooks\":{\"egim\":{\"text\":\"eğim = hız\",\"at\":5}},"
            + "\"cards\":{\"k:egim\":{\"due\":\"2027-01-01T00:00:00.000Z\",\"stability\":2.3065}},\"last\":{\"stop\":\"egim\",\"at\":5}}";

    private static String body(String state, long revision) {
        return "{\"state\":" + state + ",\"revision\":" + revision + "}";
    }

    @Test
    void twoDevicesOfOneStudentShareProgressAndAStaleWriteIsRefused() throws Exception {
        user("lab_ayse", Role.USER);
        user("lab_mehmet", Role.USER);
        MockHttpSession phone = login("lab_ayse", "Sifre1234"), laptop = login("lab_ayse", "Sifre1234"), other = login("lab_mehmet", "Sifre1234");

        send(phone, get(PATH), null).andExpect(status().isOk()).andExpect(jsonPath("$.topics").isEmpty());
        send(phone, put(PATH + "/turev"), body(STATE, 0)).andExpect(status().isOk()).andExpect(jsonPath("$.revision").value(1));
        JsonNode topic = read(send(laptop, get(PATH), null)).path("topics").path("turev");
        assertThat(topic.path("state")).isEqualTo(json.readTree(STATE));
        assertThat(topic.path("revision").asLong()).isEqualTo(1);
        send(other, get(PATH), null).andExpect(jsonPath("$.topics").isEmpty());

        send(laptop, put(PATH + "/turev"), body("{\"stops\":{}}", 0)).andExpect(status().isConflict());
        send(laptop, put(PATH + "/turev"), body("{\"stops\":{\"egim\":{\"at\":9}}}", 1)).andExpect(jsonPath("$.revision").value(2));
        send(phone, put(PATH + "/turev"), body(STATE, 1)).andExpect(status().isConflict());
        send(phone, get(PATH), null).andExpect(jsonPath("$.topics.turev.state.stops.egim.at").value(9));
        assertThat(jdbc.queryForList("SELECT operation || ':' || record_key || ':' || revision FROM user_record_audit WHERE record_type = 'math_lab_progress' ORDER BY id",
                String.class)).containsExactly("INSERT:turev:1", "UPDATE:turev:2");
    }

    @Test
    void onlyTheSignedInOwnerCanReadOrWrite() throws Exception {
        User ayse = user("lab_ayse", Role.USER), mehmet = user("lab_mehmet", Role.USER);
        user("lab_teacher", Role.TEACHER);
        MockHttpSession session = login("lab_ayse", "Sifre1234");
        mvc.perform(get(PATH)).andExpect(status().isUnauthorized());
        send(login("lab_teacher", "Sifre1234"), get(PATH), null).andExpect(status().isForbidden());
        send(session, get(PATH + "?expectedUserId=" + ayse.getId()), null).andExpect(status().isOk());
        send(session, get(PATH + "?expectedUserId=" + mehmet.getId()), null).andExpect(status().isConflict());
        send(session, put(PATH + "/turev"), "{\"state\":{},\"revision\":0,\"expectedUserId\":" + mehmet.getId() + "}").andExpect(status().isConflict());
        assertThat(jdbc.queryForObject("SELECT count(*) FROM math_lab_progress", Integer.class)).isZero();
    }

    @Test
    void malformedOrOversizedRecordsAreRejected() throws Exception {
        user("lab_ayse", Role.USER);
        MockHttpSession session = login("lab_ayse", "Sifre1234");
        for (String state : new String[]{"null", "[]", "\"x\"", "{\"scores\":{}}", "{\"stops\":[]}", "{\"stops\":{\"a\":\"" + "x".repeat(65_536) + "\"}}"})
            send(session, put(PATH + "/turev"), body(state, 0)).andExpect(status().isBadRequest());
        send(session, put(PATH + "/Turev_1"), body(STATE, 0)).andExpect(status().isBadRequest());
        send(session, put(PATH + "/turev"), body(STATE, 3)).andExpect(status().isConflict());
        assertThat(jdbc.queryForObject("SELECT count(*) FROM math_lab_progress", Integer.class)).isZero();
    }

    @Test
    void recordIsExportedWithTheAccountAndErasedWithIt() throws Exception {
        User ayse = user("lab_ayse", Role.USER), mehmet = user("lab_mehmet", Role.USER);
        MockHttpSession session = login("lab_ayse", "Sifre1234"), other = login("lab_mehmet", "Sifre1234");
        send(session, put(PATH + "/turev"), body(STATE, 0)).andExpect(status().isOk());
        send(other, put(PATH + "/limit"), body(STATE, 0)).andExpect(status().isOk());
        send(session, post("/api/account/export"), "{\"currentPassword\":\"Sifre1234\"}").andExpect(status().isOk())
                .andExpect(jsonPath("$.mathLabProgress.length()").value(1)).andExpect(jsonPath("$.mathLabProgress[0].topic_id").value("turev"));
        send(session, post("/api/account/delete"), "{\"currentPassword\":\"Sifre1234\",\"confirmation\":\"HESABIMI SIL\"}").andExpect(status().isNoContent());
        assertThat(jdbc.queryForList("SELECT user_id FROM math_lab_progress", Long.class)).containsExactly(mehmet.getId()).doesNotContain(ayse.getId());
    }
}
