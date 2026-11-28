package com.klu.controller;

import com.klu.dto.SubscriptionDtos.*;
import com.klu.service.PlanService;
import com.klu.service.SubscriptionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/subscriptions")
public class SubscriptionController {

    private final SubscriptionService subscriptionService;
    private final PlanService planService;

    public SubscriptionController(
            SubscriptionService subscriptionService,
            PlanService planService) {
        this.subscriptionService = subscriptionService;
        this.planService = planService;
    }

    @GetMapping("/plans")
    public ResponseEntity<List<PlanResponse>> getPlans() {
        return ResponseEntity.ok(planService.getActivePlans());
    }

    @PostMapping
    public ResponseEntity<SubscriptionResponse> createSubscription(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody CreateSubscriptionRequest request) {
        Long userId = Long.valueOf(jwt.getSubject());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(subscriptionService.createSubscription(userId, request));
    }

    @GetMapping("/active")
    public ResponseEntity<SubscriptionResponse> getActiveSubscription(@AuthenticationPrincipal Jwt jwt) {
        Long userId = Long.valueOf(jwt.getSubject());
        SubscriptionResponse active = subscriptionService.getActiveSubscription(userId);
        if (active == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(active);
    }

    @GetMapping("/my")
    public ResponseEntity<List<SubscriptionResponse>> getMySubscriptions(@AuthenticationPrincipal Jwt jwt) {
        Long userId = Long.valueOf(jwt.getSubject());
        return ResponseEntity.ok(subscriptionService.getUserSubscriptions(userId));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<SubscriptionResponse>> getAllSubscriptions() {
        return ResponseEntity.ok(subscriptionService.getAllSubscriptions());
    }

    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SubscriptionStatsResponse> getStats() {
        return ResponseEntity.ok(subscriptionService.getStats());
    }

    @GetMapping("/{id}")
    public ResponseEntity<SubscriptionResponse> getSubscription(
            @AuthenticationPrincipal Jwt jwt,
            Authentication authentication,
            @PathVariable Long id) {
        Long userId = Long.valueOf(jwt.getSubject());
        return ResponseEntity.ok(subscriptionService.getSubscription(id, userId, isAdmin(authentication)));
    }

    @PostMapping("/{id}/renew")
    public ResponseEntity<SubscriptionResponse> renew(
            @AuthenticationPrincipal Jwt jwt,
            Authentication authentication,
            @PathVariable Long id,
            @RequestBody(required = false) RenewSubscriptionRequest request) {
        Long userId = Long.valueOf(jwt.getSubject());
        return ResponseEntity.ok(subscriptionService.renew(id, userId, isAdmin(authentication), request));
    }

    @PostMapping("/{id}/upgrade")
    public ResponseEntity<SubscriptionResponse> upgrade(
            @AuthenticationPrincipal Jwt jwt,
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody UpgradeSubscriptionRequest request) {
        Long userId = Long.valueOf(jwt.getSubject());
        return ResponseEntity.ok(subscriptionService.upgrade(id, userId, isAdmin(authentication), request));
    }

    @PatchMapping("/{id}/auto-renew")
    public ResponseEntity<SubscriptionResponse> toggleAutoRenew(
            @AuthenticationPrincipal Jwt jwt,
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody AutoRenewRequest request) {
        Long userId = Long.valueOf(jwt.getSubject());
        return ResponseEntity.ok(subscriptionService.toggleAutoRenew(id, userId, isAdmin(authentication), request.autoRenew()));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<SubscriptionResponse> cancel(
            @AuthenticationPrincipal Jwt jwt,
            Authentication authentication,
            @PathVariable Long id,
            @RequestBody(required = false) CancelSubscriptionRequest request) {
        Long userId = Long.valueOf(jwt.getSubject());
        return ResponseEntity.ok(subscriptionService.cancel(id, userId, isAdmin(authentication), request));
    }

    @PostMapping("/{id}/force-expire")
    public ResponseEntity<SubscriptionResponse> forceExpire(
            @AuthenticationPrincipal Jwt jwt,
            Authentication authentication,
            @PathVariable Long id) {
        Long userId = Long.valueOf(jwt.getSubject());
        return ResponseEntity.ok(subscriptionService.forceExpire(id, userId, isAdmin(authentication)));
    }

    @PostMapping("/process-expirations")
    public ResponseEntity<LifecycleRunResponse> processExpirations() {
        return ResponseEntity.ok(subscriptionService.processExpiredSubscriptions());
    }

    private boolean isAdmin(Authentication authentication) {
        if (authentication == null) return false;
        return authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }
}
