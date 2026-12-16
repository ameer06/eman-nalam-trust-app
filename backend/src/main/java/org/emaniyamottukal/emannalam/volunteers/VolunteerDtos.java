package org.emaniyamottukal.emannalam.volunteers;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

public final class VolunteerDtos {
    private VolunteerDtos() {}

    public record CreateVolunteerTaskRequest(
        @NotBlank(message = "Task title is required") String title,
        @NotBlank(message = "Drive name is required") String driveName,
        @NotBlank(message = "City is required") String city,
        @NotBlank(message = "Task date is required") String date,
        @Positive(message = "Hours estimate must be positive") int hoursEstimate
    ) {}

    public record AssignVolunteerRequest(
        @NotBlank(message = "Volunteer name or email is required") String volunteerName
    ) {}

    public record VolunteerTaskResponse(
        String id,
        String title,
        String driveName,
        String city,
        String date,
        int hoursEstimate,
        String status,
        String assignedTo
    ) {
        public static VolunteerTaskResponse fromEntity(VolunteerTaskEntity t) {
            return new VolunteerTaskResponse(
                t.getId(),
                t.getTitle(),
                t.getDriveName(),
                t.getCity(),
                t.getDate(),
                t.getHoursEstimate(),
                t.getStatus(),
                t.getAssignedTo()
            );
        }
    }
}
