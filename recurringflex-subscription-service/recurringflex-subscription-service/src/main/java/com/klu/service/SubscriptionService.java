package com.klu.service;

import com.klu.client.PaymentClient;
import com.klu.dto.SubscriptionDtos.*;
import com.klu.entity.Subscription;
import com.klu.entity.SubscriptionPlan;
import com.klu.exception.GlobalExceptionHandler.*;
import com.klu.repository.SubscriptionPlanRepository;
import com.klu.repository.SubscriptionRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class SubscriptionService {

    private static final Logger log = LoggerFactory.getLogger(SubscriptionService.class);
    private static final DateTimeFormatter MONTH_FMT = DateTimeFormatter.ofPattern("MMM yyyy");

    private final SubscriptionRepository subscriptionRepository;
    private final SubscriptionPlanRepository planRepository;
    private final PaymentClient paymentClient;

    public SubscriptionService(
            SubscriptionRepository subscriptionRepository,
            SubscriptionPlanRepository planRepository,
            PaymentClient paymentClient) {
        this.subscriptionRepository = subscriptionRepository;
        this.planRepository = planRepository;
        this.paymentClient = paymentClient;
    }

    public SubscriptionResponse createSubscription(Long userId, CreateSubscriptionRequest request) {
        SubscriptionPlan plan = planRepository.findById(request.planId())
                .orElseThrow(() -> new ResourceNotFoundException("Subscription plan not found"));

        if (!Boolean.TRUE.equals(plan.getActive())) {
            throw new BadRequestException("Selected subscription plan is currently inactive");
        }

        if (subscriptionRepository.existsByUserIdAndStatus(userId, "ACTIVE")) {
            throw new ConflictException("You already have an active subscription. Please upgrade or cancel it first.");
        }

        PaymentClient.PaymentResponse paymentResponse = authorizePayment(
                userId, null, plan, request.paymentMethod(), request.scenario());

        LocalDate startDate = LocalDate.now();
        LocalDate expiryDate = startDate.plusDays(plan.getDurationDays());

        Subscription subscription = new Subscription();
        subscription.setUserId(userId);
        subscription.setPlanId(plan.getId());
        subscription.setStartDate(startDate);
        subscription.setExpiryDate(expiryDate);
        subscription.setStatus("ACTIVE");
        subscription.setAutoRenew(Boolean.TRUE.equals(request.autoRenew()));
        subscription.setCancelAtPeriodEnd(false);
        subscription.setLastTransactionId(paymentResponse.transactionId());

        Subscription saved = subscriptionRepository.save(subscription);
        safeAttachSubscription(paymentResponse.transactionId(), saved.getId());

        return toResponse(saved, plan, paymentResponse.transactionId());
    }

    public SubscriptionResponse getActiveSubscription(Long userId) {
        return subscriptionRepository.findFirstByUserIdAndStatusOrderByCreatedAtDesc(userId, "ACTIVE")
                .map(sub -> {
                    SubscriptionPlan plan = planRepository.findById(sub.getPlanId()).orElse(null);
                    return toResponse(sub, plan, sub.getLastTransactionId());
                })
                .orElse(null);
    }

    public List<SubscriptionResponse> getUserSubscriptions(Long userId) {
        return subscriptionRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(sub -> {
                    SubscriptionPlan plan = planRepository.findById(sub.getPlanId()).orElse(null);
                    return toResponse(sub, plan, sub.getLastTransactionId());
                })
                .toList();
    }

    public List<SubscriptionResponse> getAllSubscriptions() {
        return subscriptionRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(sub -> {
                    SubscriptionPlan plan = planRepository.findById(sub.getPlanId()).orElse(null);
                    return toResponse(sub, plan, sub.getLastTransactionId());
                })
                .toList();
    }

    public SubscriptionResponse getSubscription(Long subscriptionId, Long userId, boolean isAdmin) {
        Subscription sub = getAuthorizedSubscription(subscriptionId, userId, isAdmin);
        SubscriptionPlan plan = planRepository.findById(sub.getPlanId()).orElse(null);
        return toResponse(sub, plan, sub.getLastTransactionId());
    }

    public SubscriptionResponse renew(Long subscriptionId, Long userId, boolean isAdmin, RenewSubscriptionRequest request) {
        Subscription sub = getAuthorizedSubscription(subscriptionId, userId, isAdmin);
        if ("CANCELLED".equalsIgnoreCase(sub.getStatus())) {
            throw new BadRequestException("Cancelled subscriptions cannot be renewed. Please subscribe to a plan.");
        }

        SubscriptionPlan plan = planRepository.findById(sub.getPlanId())
                .orElseThrow(() -> new ResourceNotFoundException("Subscription plan not found"));

        if (!Boolean.TRUE.equals(plan.getActive())) {
            throw new BadRequestException("Plan is no longer active for renewal");
        }

        String method = request != null ? request.paymentMethod() : "UPI";
        String scenario = request != null ? request.scenario() : "SUCCESS";
        PaymentClient.PaymentResponse paymentResponse = authorizePayment(
                sub.getUserId(), sub.getId(), plan, method, scenario);

        LocalDate today = LocalDate.now();
        LocalDate baseDate = (sub.getExpiryDate() != null && sub.getExpiryDate().isAfter(today))
                ? sub.getExpiryDate()
                : today;

        sub.setExpiryDate(baseDate.plusDays(plan.getDurationDays()));
        sub.setStatus("ACTIVE");
        sub.setCancelAtPeriodEnd(false);
        sub.setLastTransactionId(paymentResponse.transactionId());

        Subscription saved = subscriptionRepository.save(sub);
        return toResponse(saved, plan, paymentResponse.transactionId());
    }

    public SubscriptionResponse upgrade(Long subscriptionId, Long userId, boolean isAdmin, UpgradeSubscriptionRequest request) {
        Subscription sub = getAuthorizedSubscription(subscriptionId, userId, isAdmin);
        if (!"ACTIVE".equalsIgnoreCase(sub.getStatus())) {
            throw new BadRequestException("Only active subscriptions can be upgraded");
        }

        SubscriptionPlan newPlan = planRepository.findById(request.newPlanId())
                .orElseThrow(() -> new ResourceNotFoundException("Target subscription plan not found"));

        if (!Boolean.TRUE.equals(newPlan.getActive())) {
            throw new BadRequestException("Target subscription plan is inactive");
        }
        if (newPlan.getId().equals(sub.getPlanId())) {
            throw new BadRequestException("You are already subscribed to this plan");
        }

        PaymentClient.PaymentResponse paymentResponse = authorizePayment(
                sub.getUserId(), sub.getId(), newPlan, request.paymentMethod(), request.scenario());

        LocalDate today = LocalDate.now();
        sub.setPlanId(newPlan.getId());
        sub.setStartDate(today);
        sub.setExpiryDate(today.plusDays(newPlan.getDurationDays()));
        sub.setStatus("ACTIVE");
        sub.setCancelAtPeriodEnd(false);
        sub.setLastTransactionId(paymentResponse.transactionId());

        Subscription saved = subscriptionRepository.save(sub);
        return toResponse(saved, newPlan, paymentResponse.transactionId());
    }

    public SubscriptionResponse toggleAutoRenew(Long subscriptionId, Long userId, boolean isAdmin, Boolean autoRenew) {
        Subscription sub = getAuthorizedSubscription(subscriptionId, userId, isAdmin);
        if (!"ACTIVE".equalsIgnoreCase(sub.getStatus())) {
            throw new BadRequestException("Auto-renew can only be configured for active subscriptions");
        }
        if (Boolean.TRUE.equals(autoRenew) && Boolean.TRUE.equals(sub.getCancelAtPeriodEnd())) {
            sub.setCancelAtPeriodEnd(false);
        }
        sub.setAutoRenew(Boolean.TRUE.equals(autoRenew));
        Subscription saved = subscriptionRepository.save(sub);
        SubscriptionPlan plan = planRepository.findById(saved.getPlanId()).orElse(null);
        return toResponse(saved, plan, saved.getLastTransactionId());
    }

    public SubscriptionResponse cancel(Long subscriptionId, Long userId, boolean isAdmin, CancelSubscriptionRequest request) {
        Subscription sub = getAuthorizedSubscription(subscriptionId, userId, isAdmin);
        if ("CANCELLED".equalsIgnoreCase(sub.getStatus())) {
            throw new BadRequestException("Subscription is already cancelled");
        }
        if ("EXPIRED".equalsIgnoreCase(sub.getStatus())) {
            throw new BadRequestException("Expired subscriptions cannot be cancelled");
        }

        boolean immediate = request != null && Boolean.TRUE.equals(request.immediate());
        boolean requestRefund = request != null && Boolean.TRUE.equals(request.requestRefund());

        if (immediate) {
            sub.setStatus("CANCELLED");
            sub.setAutoRenew(false);
            sub.setCancelAtPeriodEnd(false);
            sub.setExpiryDate(LocalDate.now());
            if (requestRefund) {
                try {
                    paymentClient.refundForSubscription(sub.getId());
                } catch (Exception ex) {
                    log.warn("Refund skipped or unavailable for subscription {}: {}", sub.getId(), ex.getMessage());
                }
            }
        } else {
            sub.setCancelAtPeriodEnd(true);
            sub.setAutoRenew(false);
        }

        Subscription saved = subscriptionRepository.save(sub);
        SubscriptionPlan plan = planRepository.findById(saved.getPlanId()).orElse(null);
        return toResponse(saved, plan, saved.getLastTransactionId());
    }

    public SubscriptionResponse forceExpire(Long subscriptionId, Long userId, boolean isAdmin) {
        Subscription sub = getAuthorizedSubscription(subscriptionId, userId, isAdmin);
        sub.setExpiryDate(LocalDate.now().minusDays(1));
        sub.setStatus("ACTIVE");
        Subscription saved = subscriptionRepository.save(sub);
        SubscriptionPlan plan = planRepository.findById(saved.getPlanId()).orElse(null);
        return toResponse(saved, plan, saved.getLastTransactionId());
    }

    @Scheduled(fixedDelay = 60000)
    public void scheduledExpirationCheck() {
        LifecycleRunResponse result = processExpiredSubscriptions();
        if (result.processedCount() > 0) {
            log.info("Lifecycle scheduler processed {} subscriptions (renewed={}, expired={}, cancelled={})",
                    result.processedCount(), result.autoRenewedCount(), result.expiredCount(), result.cancelledCount());
        }
    }

    public LifecycleRunResponse processExpiredSubscriptions() {
        List<Subscription> due = subscriptionRepository.findByStatusAndExpiryDateBefore("ACTIVE", LocalDate.now());
        int renewed = 0;
        int expired = 0;
        int cancelled = 0;

        for (Subscription sub : due) {
            if (Boolean.TRUE.equals(sub.getCancelAtPeriodEnd())) {
                sub.setStatus("CANCELLED");
                sub.setAutoRenew(false);
                sub.setCancelAtPeriodEnd(false);
                subscriptionRepository.save(sub);
                cancelled++;
                continue;
            }

            if (Boolean.TRUE.equals(sub.getAutoRenew())) {
                SubscriptionPlan plan = planRepository.findById(sub.getPlanId()).orElse(null);
                if (plan != null && Boolean.TRUE.equals(plan.getActive())) {
                    try {
                        PaymentClient.PaymentResponse payment = paymentClient.authorize(
                                new PaymentClient.PaymentRequest(
                                        sub.getUserId(),
                                        sub.getId(),
                                        plan.getId(),
                                        plan.getName(),
                                        plan.getPrice(),
                                        "UPI",
                                        "SUCCESS"
                                )
                        );
                        if ("SUCCESS".equalsIgnoreCase(payment.status())) {
                            sub.setExpiryDate(LocalDate.now().plusDays(plan.getDurationDays()));
                            sub.setLastTransactionId(payment.transactionId());
                            subscriptionRepository.save(sub);
                            renewed++;
                            continue;
                        }
                    } catch (Exception ex) {
                        log.warn("Auto-renewal payment error for subscription {}: {}", sub.getId(), ex.getMessage());
                    }
                }
            }

            sub.setStatus("EXPIRED");
            sub.setAutoRenew(false);
            subscriptionRepository.save(sub);
            expired++;
        }

        return new LifecycleRunResponse(due.size(), renewed, expired, cancelled);
    }

    public SubscriptionStatsResponse getStats() {
        List<Subscription> all = subscriptionRepository.findAllByOrderByCreatedAtDesc();
        long active = all.stream().filter(s -> "ACTIVE".equalsIgnoreCase(s.getStatus())).count();
        long expired = all.stream().filter(s -> "EXPIRED".equalsIgnoreCase(s.getStatus())).count();
        long cancelled = all.stream().filter(s -> "CANCELLED".equalsIgnoreCase(s.getStatus())).count();

        Map<String, long[]> byMonth = new LinkedHashMap<>();
        List<Subscription> chronological = new ArrayList<>(all);
        Collections.reverse(chronological);
        long cumulativeActive = 0;
        for (Subscription sub : chronological) {
            if (sub.getCreatedAt() == null) continue;
            String key = sub.getCreatedAt().format(MONTH_FMT);
            long[] bucket = byMonth.computeIfAbsent(key, k -> new long[]{0L, 0L});
            bucket[0] += 1;
            if ("ACTIVE".equalsIgnoreCase(sub.getStatus())) {
                cumulativeActive += 1;
            }
            bucket[1] = cumulativeActive;
        }

        List<GrowthPoint> growth = byMonth.entrySet().stream()
                .map(e -> new GrowthPoint(e.getKey(), e.getValue()[0], e.getValue()[1]))
                .toList();

        return new SubscriptionStatsResponse(all.size(), active, expired, cancelled, growth);
    }

    private PaymentClient.PaymentResponse authorizePayment(
            Long userId,
            Long subscriptionId,
            SubscriptionPlan plan,
            String paymentMethod,
            String scenario) {

        PaymentClient.PaymentRequest paymentRequest = new PaymentClient.PaymentRequest(
                userId,
                subscriptionId,
                plan.getId(),
                plan.getName(),
                plan.getPrice(),
                paymentMethod != null ? paymentMethod : "UPI",
                scenario != null ? scenario : "SUCCESS"
        );

        PaymentClient.PaymentResponse paymentResponse;
        try {
            paymentResponse = paymentClient.authorize(paymentRequest);
        } catch (Exception ex) {
            throw new BadRequestException("Payment service unavailable: " + ex.getMessage());
        }

        if (paymentResponse == null || !"SUCCESS".equalsIgnoreCase(paymentResponse.status())) {
            String msg = paymentResponse != null && paymentResponse.message() != null
                    ? paymentResponse.message()
                    : "Payment authorization was declined";
            throw new BadRequestException("Payment failed: " + msg);
        }

        return paymentResponse;
    }

    private void safeAttachSubscription(String transactionId, Long subscriptionId) {
        if (transactionId == null) return;
        try {
            paymentClient.attachSubscription(transactionId, subscriptionId);
        } catch (Exception ex) {
            log.warn("Could not link transaction {} to subscription {}: {}", transactionId, subscriptionId, ex.getMessage());
        }
    }

    private Subscription getAuthorizedSubscription(Long subscriptionId, Long userId, boolean isAdmin) {
        Subscription sub = subscriptionRepository.findById(subscriptionId)
                .orElseThrow(() -> new ResourceNotFoundException("Subscription not found"));
        if (!isAdmin && !sub.getUserId().equals(userId)) {
            throw new ForbiddenException("You are not authorized to access this subscription");
        }
        return sub;
    }

    private SubscriptionResponse toResponse(Subscription sub, SubscriptionPlan plan, String paymentId) {
        long daysRemaining = 0;
        if (sub.getExpiryDate() != null && "ACTIVE".equalsIgnoreCase(sub.getStatus())) {
            daysRemaining = Math.max(0, ChronoUnit.DAYS.between(LocalDate.now(), sub.getExpiryDate()));
        }

        return new SubscriptionResponse(
                sub.getId(),
                sub.getUserId(),
                sub.getPlanId(),
                plan != null ? plan.getName() : "UNKNOWN",
                plan != null ? plan.getPrice() : 0.0,
                plan != null ? plan.getBillingCycle() : "MONTHLY",
                plan != null ? plan.getDeviceLimit() : 1,
                sub.getStartDate(),
                sub.getExpiryDate(),
                sub.getExpiryDate(),
                daysRemaining,
                sub.getStatus(),
                sub.getAutoRenew(),
                sub.getCancelAtPeriodEnd(),
                paymentId,
                sub.getLastTransactionId(),
                sub.getCreatedAt(),
                sub.getUpdatedAt()
        );
    }
}
