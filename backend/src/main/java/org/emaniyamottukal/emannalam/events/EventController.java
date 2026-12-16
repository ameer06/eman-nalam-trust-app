package org.emaniyamottukal.emannalam.events;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.emaniyamottukal.emannalam.events.EventDtos.CreateEventRequest;
import org.emaniyamottukal.emannalam.events.EventDtos.EventResponse;
import org.emaniyamottukal.emannalam.events.EventDtos.UpdateEventRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/events")
@Tag(name = "Events", description = "Trust community events, announcements, and attendee registration")
public class EventController {
    private final EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    @GetMapping
    @Operation(summary = "List upcoming trust events and announcements")
    public List<EventResponse> listEvents() {
        return eventService.listEvents();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get details for a single trust event")
    public EventResponse getEvent(@PathVariable String id) {
        return eventService.getEvent(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new trust event or circular (Admin only)")
    public EventResponse createEvent(@Valid @RequestBody CreateEventRequest req) {
        return eventService.createEvent(req);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Edit an existing trust event (Admin only)")
    public EventResponse updateEvent(
        @PathVariable String id,
        @Valid @RequestBody UpdateEventRequest req
    ) {
        return eventService.updateEvent(id, req);
    }

    @PostMapping("/{id}/rsvp")
    @Operation(summary = "Register/RSVP for an upcoming trust event")
    public EventResponse rsvpEvent(@PathVariable String id) {
        return eventService.rsvpEvent(id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete a trust event (Admin only)")
    public void deleteEvent(@PathVariable String id) {
        eventService.deleteEvent(id);
    }
}
