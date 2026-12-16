package org.emaniyamottukal.emannalam.events;

import org.emaniyamottukal.emannalam.common.exception.BusinessValidationException;
import org.emaniyamottukal.emannalam.events.EventDtos.EventResponse;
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
class EventServiceTest {

    @Mock
    private TrustEventRepository eventRepo;

    private EventService eventService;

    @BeforeEach
    void setUp() {
        eventService = new EventService(eventRepo);
    }

    @Test
    void rsvpIncrementsSpotsAndThrowsWhenFull() {
        TrustEventEntity evt = new TrustEventEntity();
        evt.setId("evt-1");
        evt.setTitle("Food Kit Drive");
        evt.setSpotsTotal(2);
        evt.setSpotsFilled(1);

        when(eventRepo.findById("evt-1")).thenReturn(Optional.of(evt));
        when(eventRepo.save(any(TrustEventEntity.class))).thenAnswer(inv -> inv.getArgument(0));

        EventResponse updated = eventService.rsvpEvent("evt-1");
        assertEquals(2, updated.spotsFilled());

        assertThrows(BusinessValidationException.class, () -> eventService.rsvpEvent("evt-1"));
    }
}
