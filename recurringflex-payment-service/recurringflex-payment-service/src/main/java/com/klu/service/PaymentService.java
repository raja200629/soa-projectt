package com.klu.service;

import com.klu.dto.PaymentDtos.*;
import com.klu.entity.Payment;
import com.klu.exception.GlobalExceptionHandler.*;
import com.klu.repository.PaymentRepository;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class PaymentService {

    private static final Set<String> VALID_METHODS = Set.of("UPI", "CREDIT_CARD", "DEBIT_CARD", "WALLET");
    private static final DateTimeFormatter MONTH_FMT = DateTimeFormatter.ofPattern("MMM yyyy");

    private final PaymentRepository paymentRepository;

    public PaymentService(PaymentRepository paymentRepository) {
        this.paymentRepository = paymentRepository;
    }

    public PaymentResponse authorizePayment(PaymentRequest request, Long fallbackUserId) {
        Long resolvedUserId = request.userId() != null ? request.userId() : fallbackUserId;
        if (resolvedUserId == null) {
            throw new BadRequestException("User ID is required for payment authorization");
        }

        String method = normalizeMethod(request.paymentMethod());
        String scenario = request.scenario() != null && !request.scenario().isBlank()
                ? request.scenario().trim().toUpperCase()
                : "SUCCESS";

        String status;
        String message;
        String failureReason = null;

        switch (scenario) {
            case "FAILED" -> {
                status = "FAILED";
                failureReason = "Payment declined by mock payment processor";
                message = "Payment declined by issuing bank (simulated)";
            }
            case "INSUFFICIENT_BALANCE" -> {
                status = "FAILED";
                failureReason = "Insufficient balance in " + method + " account";
                message = "Insufficient balance (simulated)";
            }
            case "TIMEOUT" -> {
                try {
                    Thread.sleep(350);
                } catch (InterruptedException ignored) {
                    Thread.currentThread().interrupt();
                }
                status = "FAILED";
                failureReason = "Gateway timeout while awaiting bank response";
                message = "Payment gateway timed out (simulated)";
            }
            case "PENDING" -> {
                status = "PENDING";
                message = "Payment authorization is pending confirmation";
            }
            default -> {
                status = "SUCCESS";
                message = "Mock payment authorized successfully via " + method;
            }
        }

        String transactionId = "TXN-" + UUID.randomUUID().toString().replace("-", "").substring(0, 10).toUpperCase();

        Payment payment = new Payment();
        payment.setTransactionId(transactionId);
        payment.setUserId(resolvedUserId);
        payment.setSubscriptionId(request.subscriptionId());
        payment.setPlanId(request.planId());
        payment.setPlanName(request.planName());
        payment.setAmount(request.amount());
        payment.setPaymentMethod(method);
        payment.setStatus(status);
        payment.setFailureReason(failureReason);

        Payment saved = paymentRepository.save(payment);
        return toResponse(saved, message);
    }

    public PaymentResponse attachSubscription(String transactionId, Long subscriptionId) {
        Payment payment = paymentRepository.findByTransactionId(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found: " + transactionId));
        payment.setSubscriptionId(subscriptionId);
        Payment saved = paymentRepository.save(payment);
        return toResponse(saved, "Subscription linked to payment");
    }

    public PaymentResponse refundPayment(String transactionId, Long requesterId, boolean privileged) {
        Payment payment = paymentRepository.findByTransactionId(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found: " + transactionId));

        if (!privileged && !payment.getUserId().equals(requesterId)) {
            throw new ForbiddenException("You are not authorized to refund this transaction");
        }

        if (!"SUCCESS".equalsIgnoreCase(payment.getStatus())) {
            throw new BadRequestException("Only successful payments can be refunded");
        }

        payment.setStatus("REFUNDED");
        payment.setFailureReason("Refunded upon subscription cancellation");
        Payment saved = paymentRepository.save(payment);
        return toResponse(saved, "Refund processed successfully");
    }

    public PaymentResponse refundLatestForSubscription(Long subscriptionId, Long requesterId, boolean privileged) {
        List<Payment> payments = paymentRepository.findBySubscriptionIdAndStatusOrderByCreatedAtDesc(subscriptionId, "SUCCESS");
        if (payments.isEmpty()) {
            throw new ResourceNotFoundException("No refundable payment found for subscription " + subscriptionId);
        }
        return refundPayment(payments.get(0).getTransactionId(), requesterId, privileged);
    }

    public List<PaymentResponse> getUserPayments(Long userId) {
        return paymentRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(p -> toResponse(p, statusMessage(p)))
                .toList();
    }

    public List<PaymentResponse> getAllPayments() {
        return paymentRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(p -> toResponse(p, statusMessage(p)))
                .toList();
    }

    public PaymentStatsResponse getPaymentStats() {
        List<Payment> all = paymentRepository.findAllByOrderByCreatedAtDesc();
        double totalRevenue = all.stream()
                .filter(p -> "SUCCESS".equalsIgnoreCase(p.getStatus()))
                .mapToDouble(Payment::getAmount)
                .sum();
        long successCount = all.stream().filter(p -> "SUCCESS".equalsIgnoreCase(p.getStatus())).count();
        long failedCount = all.stream().filter(p -> "FAILED".equalsIgnoreCase(p.getStatus())).count();
        long pendingCount = all.stream().filter(p -> "PENDING".equalsIgnoreCase(p.getStatus())).count();
        long refundedCount = all.stream().filter(p -> "REFUNDED".equalsIgnoreCase(p.getStatus())).count();

        Map<String, double[]> byMonth = new LinkedHashMap<>();
        List<Payment> chronological = new ArrayList<>(all);
        Collections.reverse(chronological);
        for (Payment p : chronological) {
            if (p.getCreatedAt() == null) continue;
            String key = p.getCreatedAt().format(MONTH_FMT);
            double[] bucket = byMonth.computeIfAbsent(key, k -> new double[]{0.0, 0.0});
            if ("SUCCESS".equalsIgnoreCase(p.getStatus())) {
                bucket[0] += p.getAmount();
            }
            bucket[1] += 1;
        }

        List<MonthlyRevenuePoint> monthly = byMonth.entrySet().stream()
                .map(e -> new MonthlyRevenuePoint(e.getKey(), e.getValue()[0], (long) e.getValue()[1]))
                .toList();

        return new PaymentStatsResponse(
                totalRevenue,
                all.size(),
                successCount,
                failedCount,
                pendingCount,
                refundedCount,
                monthly
        );
    }

    private String normalizeMethod(String rawMethod) {
        if (rawMethod == null || rawMethod.isBlank()) {
            return "UPI";
        }
        String normalized = rawMethod.trim().toUpperCase().replace(" ", "_");
        return VALID_METHODS.contains(normalized) ? normalized : "UPI";
    }

    private String statusMessage(Payment p) {
        if (p.getFailureReason() != null && !p.getFailureReason().isBlank()) {
            return p.getFailureReason();
        }
        return switch (p.getStatus()) {
            case "SUCCESS" -> "Payment authorized via " + p.getPaymentMethod();
            case "REFUNDED" -> "Payment refunded";
            case "PENDING" -> "Payment pending confirmation";
            default -> "Payment failed";
        };
    }

    private PaymentResponse toResponse(Payment p, String message) {
        return new PaymentResponse(
                p.getId(),
                p.getTransactionId(),
                p.getTransactionId(),
                p.getUserId(),
                p.getSubscriptionId(),
                p.getPlanId(),
                p.getPlanName(),
                p.getAmount(),
                p.getPaymentMethod(),
                p.getStatus(),
                message,
                p.getCreatedAt()
        );
    }
}
