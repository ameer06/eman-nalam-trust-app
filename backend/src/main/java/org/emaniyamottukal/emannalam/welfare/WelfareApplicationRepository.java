package org.emaniyamottukal.emannalam.welfare;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WelfareApplicationRepository extends JpaRepository<WelfareApplicationEntity, String> {
    List<WelfareApplicationEntity> findByStatusIgnoreCase(String status);
}
