package org.emaniyamottukal.emannalam.notifications;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.emaniyamottukal.emannalam.notifications.NotificationDtos.CreateNotificationRequest;
import org.emaniyamottukal.emannalam.notifications.NotificationDtos.NotificationResponse;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/notifications")
@Tag(name = "Notifications", description = "Bilingual Trust notifications, reminders, and read tracking")
public class NotificationController {
    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    @Operation(summary = "List trust notifications and announcements")
    public List<NotificationResponse> listAll(
        @RequestParam(defaultValue = "false") boolean unreadOnly
    ) {
        return notificationService.listNotifications(unreadOnly);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Broadcast a new notification or reminder (Admin only)")
    public NotificationResponse create(@Valid @RequestBody CreateNotificationRequest req) {
        return notificationService.createNotification(req);
    }

    @PatchMapping("/{id}/read")
    @Operation(summary = "Mark a notification as read")
    public NotificationResponse markRead(@PathVariable String id) {
        return notificationService.markRead(id);
    }
}
