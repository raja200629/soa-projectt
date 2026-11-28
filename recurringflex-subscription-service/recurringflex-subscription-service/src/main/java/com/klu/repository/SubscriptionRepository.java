package com.klu.repository;

import com.klu.entity.Subscription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {

    List<Subscription> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<Subscription> findAllByOrderByCreatedAtDesc();

    Optional<Subscription> findFirstByUserIdAndStatusOrderByCreatedAtDesc(Long userId, String status);

    boolean existsByUserIdAndStatus(Long userId, String status);

    List<Subscription> findByStatusAndExpiryDateBefore(String status, LocalDate date);

    long countByStatus(String status);
}
