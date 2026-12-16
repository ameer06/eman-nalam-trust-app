package org.emaniyamottukal.emannalam.volunteers;

import org.emaniyamottukal.emannalam.common.exception.BusinessValidationException;
import org.emaniyamottukal.emannalam.common.exception.ResourceNotFoundException;
import org.emaniyamottukal.emannalam.volunteers.VolunteerDtos.CreateVolunteerTaskRequest;
import org.emaniyamottukal.emannalam.volunteers.VolunteerDtos.VolunteerTaskResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class VolunteerService {
    private final VolunteerTaskRepository taskRepo;

    public VolunteerService(VolunteerTaskRepository taskRepo) {
        this.taskRepo = taskRepo;
    }

    @Transactional(readOnly = true)
    public List<VolunteerTaskResponse> listTasks(String status) {
        List<VolunteerTaskEntity> rows = (status != null && !status.isBlank())
            ? taskRepo.findByStatusIgnoreCase(status.trim())
            : taskRepo.findAll();
        return rows.stream()
            .map(VolunteerTaskResponse::fromEntity)
            .toList();
    }

    @Transactional
    public VolunteerTaskResponse createTask(CreateVolunteerTaskRequest req) {
        VolunteerTaskEntity task = new VolunteerTaskEntity();
        task.setId("vol-" + UUID.randomUUID().toString().substring(0, 8));
        task.setTitle(req.title().trim());
        task.setDriveName(req.driveName().trim());
        task.setCity(req.city().trim());
        task.setDate(req.date().trim());
        task.setHoursEstimate(req.hoursEstimate());
        task.setStatus("OPEN");
        return VolunteerTaskResponse.fromEntity(taskRepo.save(task));
    }

    @Transactional
    public VolunteerTaskResponse assignTask(String id, String volunteerName) {
        VolunteerTaskEntity task = findOrThrow(id);
        if ("COMPLETED".equalsIgnoreCase(task.getStatus())) {
            throw new BusinessValidationException("Completed task cannot be reassigned");
        }
        task.setStatus("ASSIGNED");
        task.setAssignedTo(volunteerName.trim());
        return VolunteerTaskResponse.fromEntity(taskRepo.save(task));
    }

    @Transactional
    public VolunteerTaskResponse acceptTask(String id, String volunteerEmail) {
        VolunteerTaskEntity task = findOrThrow(id);
        if (!"OPEN".equalsIgnoreCase(task.getStatus())) {
            throw new BusinessValidationException("Only OPEN tasks can be accepted");
        }
        task.setStatus("ASSIGNED");
        task.setAssignedTo(volunteerEmail);
        return VolunteerTaskResponse.fromEntity(taskRepo.save(task));
    }

    @Transactional
    public VolunteerTaskResponse completeTask(String id) {
        VolunteerTaskEntity task = findOrThrow(id);
        task.setStatus("COMPLETED");
        return VolunteerTaskResponse.fromEntity(taskRepo.save(task));
    }

    private VolunteerTaskEntity findOrThrow(String id) {
        return taskRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Task not found: " + id));
    }
}
