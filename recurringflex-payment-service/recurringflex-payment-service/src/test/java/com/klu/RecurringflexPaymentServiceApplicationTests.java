package com.klu;

import com.klu.dto.PaymentDtos.PaymentRequest;
import com.klu.dto.PaymentDtos.PaymentResponse;
import com.klu.service.PaymentService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class RecurringflexPaymentServiceApplicationTests {

    @Autowired
    private PaymentService paymentService;

    @Test
    void authorizeSuccessFailureAndRefundLifecycle() {
        PaymentResponse success = paymentService.authorizePayment(
                new PaymentRequest(1L, 10L, 2L, "PRO", 299.0, "UPI", "SUCCESS"),
                1L
        );
        assertEquals("SUCCESS", success.status());
        assertTrue(success.transactionId().startsWith("TXN-"));

        PaymentResponse failed = paymentService.authorizePayment(
                new PaymentRequest(1L, null, 2L, "PRO", 299.0, "CREDIT_CARD", "INSUFFICIENT_BALANCE"),
                1L
        );
        assertEquals("FAILED", failed.status());

        PaymentResponse refunded = paymentService.refundPayment(success.transactionId(), 1L, false);
        assertEquals("REFUNDED", refunded.status());

        assertFalse(paymentService.getUserPayments(1L).isEmpty());
        assertTrue(paymentService.getPaymentStats().totalTransactions() >= 2);
    }
}
