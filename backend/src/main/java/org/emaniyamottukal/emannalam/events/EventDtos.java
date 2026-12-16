package org.emaniyamottukal.emannalam.events;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

public final class EventDtos {
    private EventDtos() {}

    public record CreateEventRequest(
        @NotBlank(message = "Event type is required") String type,
        @NotBlank(message = "Event title is required") String title,
        @NotBlank(message = "Event summary is required") String summary,
        @NotBlank(message = "Event date is required") String date,
        @NotBlank(message = "Event location is required") String location,
        @Positive(message = "Total spots must be positive") int spotsTotal
    ) {}

    public record UpdateEventRequest(
        @NotBlank(message = "Event type is required") String type,
        @NotBlank(message = "Event title is required") String title,
        @NotBlank(message = "Event summary is required") String summary,
        @NotBlank(message = "Event date is required") String date,
        @NotBlank(message = "Event location is required") String location,
        @Positive(message = "Total spots must be positive") int spotsTotal
    ) {}

    public record EventResponse(
        String id,
        String type,
        String title,
        String summary,
        String date,
        String location,
        int spotsTotal,
        int spotsFilled
    ) {
        public static EventResponse fromEntity(TrustEventEntity e) {
            return new EventResponse(
                e.getId(),
                e.getType(),
                e.getTitle(),
                e.getSummary(),
                e.getDate(),
                e.getLocation(),
                e.getSpotsTotal(),
                e.getSpotsFilled()
            );
        }
    }
}
