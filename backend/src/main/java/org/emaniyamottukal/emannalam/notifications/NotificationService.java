package org.emaniyamottukal.emannalam.notifications;

import org.emaniyamottukal.emannalam.common.exception.ResourceNotFoundException;
import org.emaniyamottukal.emannalam.notifications.NotificationDtos.CreateNotificationRequest;
import org.emaniyamottukal.emannalam.notifications.NotificationDtos.NotificationResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class NotificationService {
    private final NotificationRepository notificationRepo;

    public NotificationService(NotificationRepository notificationRepo) {
        this.notificationRepo = notificationRepo;
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> listNotifications(boolean unreadOnly) {
        List<NotificationEntity> rows = unreadOnly
            ? notificationRepo.findByReadFalse()
            : notificationRepo.findAll();
        return rows.stream()
            .map(NotificationResponse::fromEntity)
            .toList();
    }

    @Transactional
    public NotificationResponse createNotification(CreateNotificationRequest req) {
        NotificationEntity n = new NotificationEntity();
        n.setId("not-" + UUID.randomUUID().toString().substring(0, 8));
        n.setCategory(req.category().trim().toUpperCase());
        n.setTitleEn(req.titleEn().trim());
        n.setTitleTa(
            req.titleTa() != null && !req.titleTa().isBlank()
                ? req.titleTa().trim()
                : req.titleEn().trim()
        );
        n.setBodyEn(req.bodyEn().trim());
        n.setBodyTa(
            req.bodyTa() != null && !req.bodyTa().isBlank()
                ? req.bodyTa().trim()
                : req.bodyEn().trim()
        );
        n.setCreatedLabel("Just now");
        n.setRead(false);
        return NotificationResponse.fromEntity(notificationRepo.save(n));
    }

    @Transactional
    public NotificationResponse markRead(String id) {
        NotificationEntity n = notificationRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Notification not found: " + id));
        n.setRead(true);
        return NotificationResponse.fromEntity(notificationRepo.save(n));
    }
}
