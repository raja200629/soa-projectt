package com.klu.repository;

import com.klu.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    List<Payment> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<Payment> findAllByOrderByCreatedAtDesc();

    Optional<Payment> findByTransactionId(String transactionId);

    List<Payment> findBySubscriptionIdAndStatusOrderByCreatedAtDesc(Long subscriptionId, String status);

    long countByStatus(String status);
}
