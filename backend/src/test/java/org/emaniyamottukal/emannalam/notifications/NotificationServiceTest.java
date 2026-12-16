package org.emaniyamottukal.emannalam.notifications;

import org.emaniyamottukal.emannalam.notifications.NotificationDtos.CreateNotificationRequest;
import org.emaniyamottukal.emannalam.notifications.NotificationDtos.NotificationResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class NotificationServiceTest {

    @Mock
    private NotificationRepository notificationRepo;

    private NotificationService notificationService;

    @BeforeEach
    void setUp() {
        notificationService = new NotificationService(notificationRepo);
    }

    @Test
    void createAndMarkReadUpdatesState() {
        when(notificationRepo.save(any(NotificationEntity.class))).thenAnswer(inv -> inv.getArgument(0));

        NotificationResponse created = notificationService.createNotification(new CreateNotificationRequest(
            "subscription", "Due Notice", null, "December fee is due", null
        ));
        assertFalse(created.read());
        assertEquals("SUBSCRIPTION", created.category());

        NotificationEntity entity = new NotificationEntity();
        entity.setId("not-01");
        entity.setCategory("TRUST");
        entity.setTitleEn("Notice");
        entity.setTitleTa("அறிவிப்பு");
        entity.setBodyEn("Body");
        entity.setBodyTa("விவரம்");
        entity.setCreatedLabel("1h ago");
        entity.setRead(false);

        when(notificationRepo.findById("not-01")).thenReturn(Optional.of(entity));
        NotificationResponse read = notificationService.markRead("not-01");
        assertTrue(read.read());
    }
}
