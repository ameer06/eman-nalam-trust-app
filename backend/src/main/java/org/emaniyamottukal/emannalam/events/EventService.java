package org.emaniyamottukal.emannalam.events;

import org.emaniyamottukal.emannalam.common.exception.BusinessValidationException;
import org.emaniyamottukal.emannalam.common.exception.ResourceNotFoundException;
import org.emaniyamottukal.emannalam.events.EventDtos.CreateEventRequest;
import org.emaniyamottukal.emannalam.events.EventDtos.EventResponse;
import org.emaniyamottukal.emannalam.events.EventDtos.UpdateEventRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class EventService {
    private final TrustEventRepository eventRepo;

    public EventService(TrustEventRepository eventRepo) {
        this.eventRepo = eventRepo;
    }

    @Transactional(readOnly = true)
    public List<EventResponse> listEvents() {
        return eventRepo.findAll().stream()
            .map(EventResponse::fromEntity)
            .toList();
    }

    @Transactional(readOnly = true)
    public EventResponse getEvent(String id) {
        return EventResponse.fromEntity(findOrThrow(id));
    }

    @Transactional
    public EventResponse createEvent(CreateEventRequest req) {
        TrustEventEntity evt = new TrustEventEntity();
        evt.setId("evt-" + UUID.randomUUID().toString().substring(0, 8));
        evt.setType(req.type().trim().toUpperCase());
        evt.setTitle(req.title().trim());
        evt.setSummary(req.summary().trim());
        evt.setDate(req.date().trim());
        evt.setLocation(req.location().trim());
        evt.setSpotsTotal(req.spotsTotal());
        evt.setSpotsFilled(0);
        return EventResponse.fromEntity(eventRepo.save(evt));
    }

    @Transactional
    public EventResponse updateEvent(String id, UpdateEventRequest req) {
        TrustEventEntity evt = findOrThrow(id);
        if (req.spotsTotal() < evt.getSpotsFilled()) {
            throw new BusinessValidationException("Total spots cannot be less than currently filled spots");
        }
        evt.setType(req.type().trim().toUpperCase());
        evt.setTitle(req.title().trim());
        evt.setSummary(req.summary().trim());
        evt.setDate(req.date().trim());
        evt.setLocation(req.location().trim());
        evt.setSpotsTotal(req.spotsTotal());
        return EventResponse.fromEntity(eventRepo.save(evt));
    }

    @Transactional
    public EventResponse rsvpEvent(String id) {
        TrustEventEntity evt = findOrThrow(id);
        if (evt.getSpotsFilled() >= evt.getSpotsTotal()) {
            throw new BusinessValidationException("Event registration is full: " + evt.getTitle());
        }
        evt.setSpotsFilled(evt.getSpotsFilled() + 1);
        return EventResponse.fromEntity(eventRepo.save(evt));
    }

    @Transactional
    public void deleteEvent(String id) {
        TrustEventEntity evt = findOrThrow(id);
        eventRepo.delete(evt);
    }

    private TrustEventEntity findOrThrow(String id) {
        return eventRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Event not found: " + id));
    }
}
