package org.emaniyamottukal.emannalam.volunteers;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VolunteerTaskRepository extends JpaRepository<VolunteerTaskEntity, String> {
    List<VolunteerTaskEntity> findByStatusIgnoreCase(String status);
}
