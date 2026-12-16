package org.emaniyamottukal.emannalam.membership;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MemberRepository extends JpaRepository<MemberEntity, String> {
    Optional<MemberEntity> findByMembershipCode(String membershipCode);
    boolean existsByEmailIgnoreCase(String email);
}
