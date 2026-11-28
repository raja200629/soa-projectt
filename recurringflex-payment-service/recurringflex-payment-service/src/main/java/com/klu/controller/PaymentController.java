package com.klu.controller;

import com.klu.dto.PaymentDtos.*;
import com.klu.exception.GlobalExceptionHandler.ForbiddenException;
import com.klu.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping({"/authorize", "/charge"})
    public ResponseEntity<PaymentResponse> authorize(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody PaymentRequest request) {
        Long fallbackUserId = jwt != null ? Long.valueOf(jwt.getSubject()) : null;
        return ResponseEntity.ok(paymentService.authorizePayment(request, fallbackUserId));
    }

    @PutMapping("/{transactionId}/subscription/{subscriptionId}")
    public ResponseEntity<PaymentResponse> attachSubscription(
            @PathVariable String transactionId,
            @PathVariable Long subscriptionId) {
        return ResponseEntity.ok(paymentService.attachSubscription(transactionId, subscriptionId));
    }

    @PostMapping("/{transactionId}/refund")
    public ResponseEntity<PaymentResponse> refund(
            @AuthenticationPrincipal Jwt jwt,
            Authentication authentication,
            @PathVariable String transactionId) {
        Long userId = jwt != null ? Long.valueOf(jwt.getSubject()) : null;
        boolean privileged = isPrivileged(authentication);
        return ResponseEntity.ok(paymentService.refundPayment(transactionId, userId, privileged));
    }

    @PostMapping("/subscription/{subscriptionId}/refund")
    public ResponseEntity<PaymentResponse> refundSubscription(
            @AuthenticationPrincipal Jwt jwt,
            Authentication authentication,
            @PathVariable Long subscriptionId) {
        Long userId = jwt != null ? Long.valueOf(jwt.getSubject()) : null;
        boolean privileged = isPrivileged(authentication);
        return ResponseEntity.ok(paymentService.refundLatestForSubscription(subscriptionId, userId, privileged));
    }

    @GetMapping("/my")
    public ResponseEntity<List<PaymentResponse>> getMyPayments(@AuthenticationPrincipal Jwt jwt) {
        Long userId = Long.valueOf(jwt.getSubject());
        return ResponseEntity.ok(paymentService.getUserPayments(userId));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<PaymentResponse>> getUserPayments(
            @AuthenticationPrincipal Jwt jwt,
            Authentication authentication,
            @PathVariable Long userId) {
        Long currentUserId = jwt != null ? Long.valueOf(jwt.getSubject()) : null;
        if (!isPrivileged(authentication) && !userId.equals(currentUserId)) {
            throw new ForbiddenException("You are not authorized to view another user's payments");
        }
        return ResponseEntity.ok(paymentService.getUserPayments(userId));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<PaymentResponse>> getAllPayments() {
        return ResponseEntity.ok(paymentService.getAllPayments());
    }

    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PaymentStatsResponse> getPaymentStats() {
        return ResponseEntity.ok(paymentService.getPaymentStats());
    }

    private boolean isPrivileged(Authentication auth) {
        if (auth == null) return false;
        return auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_INTERNAL"));
    }
}
