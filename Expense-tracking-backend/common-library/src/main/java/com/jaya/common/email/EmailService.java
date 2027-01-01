package com.jaya.common.email;

import java.util.List;

public interface EmailService {
    void send(EmailRequest request);

    default void sendBulk(List<EmailRequest> requests) {
        requests.forEach(this::send);
    }

    default void sendTemplate(EmailRequest request) {
        send(request);
    }

    default void sendWithAttachments(EmailRequest request) {
        send(request);
    }
}
