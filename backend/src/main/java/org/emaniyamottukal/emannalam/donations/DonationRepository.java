package org.emaniyamottukal.emannalam.donations;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DonationRepository extends JpaRepository<DonationEntity, String> {
    List<DonationEntity> findByCategoryIgnoreCase(String category);
}
