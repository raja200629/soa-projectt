package com.klu.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.time.LocalDateTime;
import java.util.List;

public class PaymentDtos {

    public record PaymentRequest(
            Long userId,
            Long subscriptionId,
            Long planId,
            String planName,
            @NotNull(message = "Payment amount is required")
            @Positive(message = "Payment amount must be greater than zero")
            Double amount,
            String paymentMethod,
            String scenario
    ) {
    }

    public record PaymentResponse(
            Long id,
            String transactionId,
            String paymentId,
            Long userId,
            Long subscriptionId,
            Long planId,
            String planName,
            Double amount,
            String paymentMethod,
            String status,
            String message,
            LocalDateTime createdAt
    ) {
    }

    public record MonthlyRevenuePoint(
            String month,
            double revenue,
            long transactions
    ) {
    }

    public record PaymentStatsResponse(
            double totalRevenue,
            long totalTransactions,
            long successCount,
            long failedCount,
            long pendingCount,
            long refundedCount,
            List<MonthlyRevenuePoint> monthlyRevenue
    ) {
    }
}
