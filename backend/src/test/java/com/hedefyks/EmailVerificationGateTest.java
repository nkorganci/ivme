package com.hedefyks;

import static org.mockito.Mockito.doReturn;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.hedefyks.notification.EmailVerification;
import com.hedefyks.user.Role;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;

@TestPropertySource(properties = "app.student-mail.require-existing=true")
class EmailVerificationGateTest extends TestBase {
    @MockitoSpyBean EmailVerification verification;

    @Test
    void existingSessionCanOnlyVerifyUntilTheCurrentAddressIsConfirmed() throws Exception {
        var student = user("pending_email", Role.USER);
        String credentials = "{\"login\":\"pending_email\",\"password\":\"Sifre1234\"}";
        var firstSession = login(student.getUsername(), "Sifre1234");
        mvc.perform(post("/api/auth/logout").session(firstSession).with(csrf())).andExpect(status().isNoContent());
        var session = new MockHttpSession();
        mvc.perform(post("/api/auth/login").session(session).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content(credentials)).andExpect(status().isOk())
                .andExpect(jsonPath("$.emailVerificationRequired").value(true));
        mvc.perform(get("/api/auth/me").session(session)).andExpect(status().isOk())
                .andExpect(jsonPath("$.emailVerificationRequired").value(true));
        mvc.perform(get("/eposta-dogrula").session(session)).andExpect(status().isOk())
                .andExpect(forwardedUrl("/index.html"));
        mvc.perform(get("/api/exams/summary").session(session)).andExpect(status().isForbidden())
                .andExpect(header().string("X-Ivme-Email-Verification", "required"));
        String resend = "/api/auth/email-verification/resend";
        send(session, post(resend), "{\"email\":\"new@example.com\",\"password\":\"wrong\"}")
                .andExpect(status().isBadRequest());
        send(session, post(resend), "{}").andExpect(status().isServiceUnavailable());
        doReturn(null).when(verification).requestExisting(student.getId(), "new@example.com");
        send(session, post(resend), "{\"email\":\"new@example.com\",\"password\":\"Sifre1234\"}")
                .andExpect(status().isAccepted());
        var token = UUID.randomUUID();
        jdbc.update("INSERT INTO email_verification_links(token,email,user_id,expires_at,sent_at) VALUES (?,?,?,now()+interval '1 hour',now())",
                token, "new@example.com", student.getId());
        send(session, post("/api/auth/email-verification/confirm"), "{\"token\":\"" + token + "\"}")
                .andExpect(status().isNoContent());
        mvc.perform(get("/api/auth/me").session(session)).andExpect(status().isOk())
                .andExpect(jsonPath("$.emailVerificationRequired").value(false));
        mvc.perform(get("/api/exams/summary").session(session)).andExpect(status().isOk());
        mvc.perform(post("/api/auth/logout").session(session).with(csrf())).andExpect(status().isNoContent());
        mvc.perform(post("/api/auth/login").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content(credentials)).andExpect(status().isOk())
                .andExpect(jsonPath("$.emailVerificationRequired").value(false));
    }
}
