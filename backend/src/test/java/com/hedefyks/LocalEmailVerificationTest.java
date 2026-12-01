package com.hedefyks;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.hedefyks.user.Role;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;

@ActiveProfiles(value = {"dev", "test"}, inheritProfiles = false)
@TestPropertySource(properties = {"app.student-mail.require-existing=true",
        "app.student-mail.local-links=true", "app.public-base-url=",
        "spring.datasource.url=${YKS_TEST_DB_URL:jdbc:postgresql://localhost:5432/ivme_test}"})
class LocalEmailVerificationTest extends TestBase {
    @Test
    void testRoleSwitchPersistsAcrossRequestsAndKeepsNormalLoginRequirements() throws Exception {
        user("student", Role.USER);
        user("admin", Role.ADMIN);
        user("teacher", Role.TEACHER);
        user("parent", Role.PARENT);
        var regularSession = login("student", "Sifre1234");
        mvc.perform(get("/api/auth/me").session(regularSession)).andExpect(status().isOk())
                .andExpect(jsonPath("$.localTestSession").value(false))
                .andExpect(jsonPath("$.emailVerificationRequired").value(true));
        mvc.perform(get("/api/auth/dev-accounts").session(regularSession))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(4));

        var session = regularSession;
        for (Role role : new Role[]{Role.USER, Role.ADMIN, Role.TEACHER, Role.PARENT}) {
            var switched = mvc.perform(post("/api/auth/dev-switch/" + role).session(session).with(csrf()))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.role").value(role.name()))
                    .andExpect(jsonPath("$.localTestSession").value(true))
                    .andExpect(jsonPath("$.emailVerificationRequired").value(false))
                    .andReturn();
            session = (MockHttpSession) switched.getRequest().getSession(false);
            mvc.perform(get("/api/auth/me").session(session)).andExpect(status().isOk())
                    .andExpect(jsonPath("$.role").value(role.name()))
                    .andExpect(jsonPath("$.contactComplete").value(false))
                    .andExpect(jsonPath("$.localTestSession").value(true))
                    .andExpect(jsonPath("$.emailVerificationRequired").value(false));
            if (role == Role.USER) {
                mvc.perform(get("/api/exams/summary").session(session)).andExpect(status().isOk());
                mvc.perform(get("/api/exams/summary").session(session).header("X-Forwarded-Host", "net.ivme.dev"))
                        .andExpect(status().isForbidden())
                        .andExpect(header().string("X-Ivme-Email-Verification", "required"));
            }
        }
    }

    @Test
    void existingAccountCanReplaceAndConfirmItsAddressWithoutMailSettings() throws Exception {
        var student = user("local_email", Role.USER);
        var session = login(student.getUsername(), "Sifre1234");
        mvc.perform(get("/api/auth/me").session(session)).andExpect(status().isOk())
                .andExpect(jsonPath("$.emailVerificationRequired").value(true));

        String resend = "/api/auth/email-verification/resend";
        send(session, post(resend), "{}").andExpect(status().isAccepted())
                .andExpect(jsonPath("$.localLink").isString());
        String link = read(send(session, post(resend), "{\"email\":\"new-local@example.com\",\"password\":\"Sifre1234\"}")
                .andExpect(status().isAccepted()).andExpect(header().string("Cache-Control", "no-store")))
                .path("localLink").asText();
        String prefix = "/kayit#dogrula=";
        assertTrue(link.startsWith(prefix));
        send(session, post("/api/auth/email-verification/confirm"), "{\"token\":\"" + link.substring(prefix.length()) + "\"}")
                .andExpect(status().isNoContent());
        mvc.perform(get("/api/auth/me").session(session)).andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("new-local@example.com"))
                .andExpect(jsonPath("$.emailVerificationRequired").value(false));
    }

    @Test
    void signupCanConsumeTheLocalVerificationLink() throws Exception {
        var session = new MockHttpSession();
        String address = "local-signup@example.com";
        String link = read(send(session, post("/api/auth/email-verification"), "{\"email\":\"" + address + "\"}")
                .andExpect(status().isAccepted())).path("localLink").asText();
        String prefix = "/kayit#kayit=";
        assertTrue(link.startsWith(prefix));
        var body = json.createObjectNode().put("email", address).put("emailToken", link.substring(prefix.length()))
                .put("username", "local_signup").put("password", "Sifre1234").put("phone", "05551234567")
                .put("category", "STUDENT");
        send(session, post("/api/auth/register"), body.toString()).andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value(address))
                .andExpect(jsonPath("$.approved").value(false));
    }
}
