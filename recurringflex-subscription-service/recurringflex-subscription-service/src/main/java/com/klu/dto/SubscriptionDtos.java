package com.klu.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class SubscriptionDtos {

    public record PlanRequest(
            @NotBlank(message = "Plan name is required")
            String name,
            String description,
            @NotNull(message = "Plan price is required")
            @Positive(message = "Plan price must be greater than zero")
            Double price,
            String billingCycle,
            @Positive(message = "Duration days must be positive")
            Integer durationDays,
            String features,
            @Positive(message = "Device limit must be at least 1")
            Integer deviceLimit,
            Boolean active,
            Boolean recommended
    ) {
    }

    public record PlanResponse(
            Long id,
            String name,
            String description,
            Double price,
            String billingCycle,
            Integer durationDays,
            String features,
            Integer deviceLimit,
            Boolean active,
            Boolean recommended
    ) {
    }

    public record CreateSubscriptionRequest(
            @NotNull(message = "Plan ID is required")
            Long planId,
            Boolean autoRenew,
            String paymentMethod,
            String scenario
    ) {
    }

    public record RenewSubscriptionRequest(
            String paymentMethod,
            String scenario
    ) {
    }

    public record UpgradeSubscriptionRequest(
            @NotNull(message = "New plan ID is required")
            Long newPlanId,
            String paymentMethod,
            String scenario
    ) {
    }

    public record CancelSubscriptionRequest(
            Boolean immediate,
            Boolean requestRefund
    ) {
    }

    public record AutoRenewRequest(
            @NotNull(message = "autoRenew flag is required")
            Boolean autoRenew
    ) {
    }

    public record SubscriptionResponse(
            Long id,
            Long userId,
            Long planId,
            String planName,
            Double price,
            String billingCycle,
            Integer deviceLimit,
            LocalDate startDate,
            LocalDate expiryDate,
            LocalDate endDate,
            long daysRemaining,
            String status,
            Boolean autoRenew,
            Boolean cancelAtPeriodEnd,
            String paymentId,
            String lastTransactionId,
            LocalDateTime createdAt,
            LocalDateTime updatedAt
    ) {
    }

    public record GrowthPoint(
            String month,
            long newSubscriptions,
            long activeTotal
    ) {
    }

    public record SubscriptionStatsResponse(
            long totalSubscriptions,
            long activeSubscriptions,
            long expiredSubscriptions,
            long cancelledSubscriptions,
            List<GrowthPoint> growth
    ) {
    }

    public record LifecycleRunResponse(
            int processedCount,
            int autoRenewedCount,
            int expiredCount,
            int cancelledCount
    ) {
    }
}
