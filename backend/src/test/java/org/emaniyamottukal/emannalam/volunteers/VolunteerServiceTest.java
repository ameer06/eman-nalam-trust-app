package org.emaniyamottukal.emannalam.volunteers;

import org.emaniyamottukal.emannalam.common.exception.BusinessValidationException;
import org.emaniyamottukal.emannalam.volunteers.VolunteerDtos.VolunteerTaskResponse;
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
class VolunteerServiceTest {

    @Mock
    private VolunteerTaskRepository taskRepo;

    private VolunteerService volunteerService;

    @BeforeEach
    void setUp() {
        volunteerService = new VolunteerService(taskRepo);
    }

    @Test
    void acceptAndCompleteTaskFollowsStatusTransitions() {
        VolunteerTaskEntity task = new VolunteerTaskEntity();
        task.setId("vol-1");
        task.setTitle("Ration Packing");
        task.setStatus("OPEN");

        when(taskRepo.findById("vol-1")).thenReturn(Optional.of(task));
        when(taskRepo.save(any(VolunteerTaskEntity.class))).thenAnswer(inv -> inv.getArgument(0));

        VolunteerTaskResponse accepted = volunteerService.acceptTask("vol-1", "aisha.s@example.org");
        assertEquals("ASSIGNED", accepted.status());
        assertEquals("aisha.s@example.org", accepted.assignedTo());

        assertThrows(BusinessValidationException.class, () -> volunteerService.acceptTask("vol-1", "other@example.org"));

        VolunteerTaskResponse completed = volunteerService.completeTask("vol-1");
        assertEquals("COMPLETED", completed.status());
    }
}
