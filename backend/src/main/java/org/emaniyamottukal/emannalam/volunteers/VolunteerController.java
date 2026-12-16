package org.emaniyamottukal.emannalam.volunteers;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.emaniyamottukal.emannalam.volunteers.VolunteerDtos.AssignVolunteerRequest;
import org.emaniyamottukal.emannalam.volunteers.VolunteerDtos.CreateVolunteerTaskRequest;
import org.emaniyamottukal.emannalam.volunteers.VolunteerDtos.VolunteerTaskResponse;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/volunteers/tasks")
@Tag(name = "Volunteers", description = "Volunteer duty roster, event assignment, and participation tracking")
public class VolunteerController {
    private final VolunteerService volunteerService;

    public VolunteerController(VolunteerService volunteerService) {
        this.volunteerService = volunteerService;
    }

    @GetMapping
    @Operation(summary = "List volunteer duties with optional status filter (OPEN, ASSIGNED, COMPLETED)")
    public List<VolunteerTaskResponse> listTasks(@RequestParam(required = false) String status) {
        return volunteerService.listTasks(status);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new volunteer duty (Admin only)")
    public VolunteerTaskResponse createTask(@Valid @RequestBody CreateVolunteerTaskRequest req) {
        return volunteerService.createTask(req);
    }

    @PatchMapping("/{id}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Assign a volunteer to an open duty (Admin only)")
    public VolunteerTaskResponse assignTask(
        @PathVariable String id,
        @Valid @RequestBody AssignVolunteerRequest req
    ) {
        return volunteerService.assignTask(id, req.volunteerName());
    }

    @PostMapping("/{id}/accept")
    @PreAuthorize("hasAnyRole('ADMIN', 'VOLUNTEER', 'MEMBER')")
    @Operation(summary = "Claim an open volunteer duty")
    public VolunteerTaskResponse acceptTask(@PathVariable String id, Authentication auth) {
        return volunteerService.acceptTask(id, auth.getName());
    }

    @PostMapping("/{id}/complete")
    @PreAuthorize("hasAnyRole('ADMIN', 'VOLUNTEER', 'MEMBER')")
    @Operation(summary = "Mark a volunteer duty as completed")
    public VolunteerTaskResponse completeTask(@PathVariable String id) {
        return volunteerService.completeTask(id);
    }
}
