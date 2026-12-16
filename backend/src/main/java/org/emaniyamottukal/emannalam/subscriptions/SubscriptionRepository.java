package org.emaniyamottukal.emannalam.subscriptions;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SubscriptionRepository extends JpaRepository<SubscriptionEntity, String> {
    List<SubscriptionEntity> findByStatusIgnoreCase(String status);
}
