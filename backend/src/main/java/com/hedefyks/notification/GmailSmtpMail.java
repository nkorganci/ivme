package com.hedefyks.notification;

import jakarta.mail.AuthenticationFailedException;
import jakarta.mail.MessagingException;
import jakarta.mail.Session;
import jakarta.mail.Transport;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import java.io.UnsupportedEncodingException;
import java.nio.charset.StandardCharsets;
import java.util.Properties;
import java.util.UUID;
import org.eclipse.angus.mail.smtp.SMTPAddressFailedException;
import org.eclipse.angus.mail.smtp.SMTPSendFailedException;

final class GmailSmtpMail {
    private GmailSmtpMail() {}

    static Session session() {
        var properties = new Properties();
        properties.setProperty("mail.smtp.host", "smtp.gmail.com");
        properties.setProperty("mail.smtp.port", "587");
        properties.setProperty("mail.smtp.auth", "true");
        properties.setProperty("mail.smtp.starttls.enable", "true");
        properties.setProperty("mail.smtp.starttls.required", "true");
        properties.setProperty("mail.smtp.ssl.checkserveridentity", "true");
        properties.setProperty("mail.smtp.connectiontimeout", "5000");
        properties.setProperty("mail.smtp.timeout", "10000");
        properties.setProperty("mail.smtp.writetimeout", "10000");
        return Session.getInstance(properties);
    }

    static MimeMessage message(Session session, UUID key, String sender, String recipient,
                               String subject, String content) throws MessagingException, UnsupportedEncodingException {
        var message = new MimeMessage(session) {
            @Override
            protected void updateMessageID() throws MessagingException {
                setHeader("Message-ID", "<" + key + "@ivme.dev>");
            }
        };
        String encoding = StandardCharsets.UTF_8.name();
        message.setFrom(new InternetAddress(sender, "İvme", encoding));
        message.setRecipient(MimeMessage.RecipientType.TO, new InternetAddress(recipient, true));
        message.setSubject(subject, encoding);
        message.setText(content, encoding);
        return message;
    }

    static RegistrationMail.Result send(RegistrationMailSettings settings, UUID key, String recipient,
                                        String subject, String content) {
        try {
            var message = message(session(), key, settings.getSender(), recipient, subject, content);
            Transport.send(message, settings.getSender(), settings.getGmailAppPassword());
            return new RegistrationMail.Result(true, false, null, message.getMessageID());
        } catch (AuthenticationFailedException e) {
            return new RegistrationMail.Result(false, false, "SMTP_AUTHENTICATION", null);
        } catch (jakarta.mail.internet.AddressException | UnsupportedEncodingException e) {
            return new RegistrationMail.Result(false, false, "INVALID_ADDRESS", null);
        } catch (MessagingException e) {
            return failure(e);
        }
    }

    static RegistrationMail.Result failure(MessagingException exception) {
        for (Exception error = exception; error instanceof MessagingException mailError; error = mailError.getNextException()) {
            int code = switch (error) {
                case SMTPSendFailedException failure -> failure.getReturnCode();
                case SMTPAddressFailedException failure -> failure.getReturnCode();
                default -> 0;
            };
            if (code >= 400 && code < 600) {
                return new RegistrationMail.Result(false, code < 500, "SMTP_" + code, null);
            }
        }
        return new RegistrationMail.Result(false, true, "SMTP_TRANSPORT", null);
    }
}
