package com.klu.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(
        name = "PAYMENT-SERVICE",
        configuration = com.klu.config.FeignConfig.class
)
public interface PaymentClient {

    @PostMapping("/api/payments/authorize")
    PaymentResponse authorize(@RequestBody PaymentRequest request);

    @PutMapping("/api/payments/{transactionId}/subscription/{subscriptionId}")
    PaymentResponse attachSubscription(
            @PathVariable("transactionId") String transactionId,
            @PathVariable("subscriptionId") Long subscriptionId);

    @PostMapping("/api/payments/subscription/{subscriptionId}/refund")
    PaymentResponse refundForSubscription(@PathVariable("subscriptionId") Long subscriptionId);

    record PaymentRequest(
            Long userId,
            Long subscriptionId,
            Long planId,
            String planName,
            Double amount,
            String paymentMethod,
            String scenario
    ) {
    }

    record PaymentResponse(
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
            String message
    ) {
    }
}
