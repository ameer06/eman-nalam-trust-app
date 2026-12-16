package org.emaniyamottukal.emannalam.notifications;

import jakarta.validation.constraints.NotBlank;

public final class NotificationDtos {
    private NotificationDtos() {}

    public record CreateNotificationRequest(
        @NotBlank(message = "Notification category is required") String category,
        @NotBlank(message = "English title is required") String titleEn,
        String titleTa,
        @NotBlank(message = "English body is required") String bodyEn,
        String bodyTa
    ) {}

    public record NotificationResponse(
        String id,
        String category,
        String titleEn,
        String titleTa,
        String bodyEn,
        String bodyTa,
        String createdLabel,
        boolean read
    ) {
        public static NotificationResponse fromEntity(NotificationEntity n) {
            return new NotificationResponse(
                n.getId(),
                n.getCategory(),
                n.getTitleEn(),
                n.getTitleTa(),
                n.getBodyEn(),
                n.getBodyTa(),
                n.getCreatedLabel(),
                n.isRead()
            );
        }
    }
}
