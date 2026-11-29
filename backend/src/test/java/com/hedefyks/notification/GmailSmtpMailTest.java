package com.hedefyks.notification;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.UUID;
import org.eclipse.angus.mail.smtp.SMTPSendFailedException;
import org.junit.jupiter.api.Test;

class GmailSmtpMailTest {
    @Test
    void gmailUsesTheAppPasswordAndRequiresVerifiedTls() throws Exception {
        var settings = new RegistrationMailSettings();
        settings.setProvider(RegistrationMailSettings.Provider.GMAIL);
        settings.setSender("sender@gmail.com");
        settings.setApiKey("unused-brevo-key");
        assertThat(settings.senderReady()).isFalse();
        settings.setGmailAppPassword("abcdefghijklmnop");
        assertThat(settings.senderReady()).isTrue();

        var session = GmailSmtpMail.session();
        assertThat(session.getProperty("mail.smtp.host")).isEqualTo("smtp.gmail.com");
        assertThat(session.getProperty("mail.smtp.starttls.required")).isEqualTo("true");
        assertThat(session.getProperty("mail.smtp.ssl.checkserveridentity")).isEqualTo("true");
        var key = UUID.randomUUID();
        var message = GmailSmtpMail.message(session, key, settings.getSender(), "recipient@example.com",
                "İvme e-posta doğrulama", "Tek kullanımlık bağlantı");
        message.saveChanges();
        assertThat(message.getFrom()[0].toString()).contains("sender@gmail.com");
        assertThat(message.getAllRecipients()[0].toString()).isEqualTo("recipient@example.com");
        assertThat(message.getSubject()).isEqualTo("İvme e-posta doğrulama");
        assertThat(message.getContent()).isEqualTo("Tek kullanımlık bağlantı");
        assertThat(message.getMessageID()).isEqualTo("<" + key + "@ivme.dev>");
    }

    @Test
    void transientRejectionsCanBeRetried() {
        var busy = new SMTPSendFailedException("DATA", 421, "Retry later", null, null, null, null);
        var invalid = new SMTPSendFailedException("DATA", 550, "Invalid recipient", null, null, null, null);
        assertThat(GmailSmtpMail.failure(busy)).isEqualTo(new RegistrationMail.Result(false, true, "SMTP_421", null));
        assertThat(GmailSmtpMail.failure(invalid)).isEqualTo(new RegistrationMail.Result(false, false, "SMTP_550", null));
    }
}
