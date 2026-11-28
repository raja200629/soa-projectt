package com.klu;

import com.klu.client.PaymentClient;
import com.klu.dto.SubscriptionDtos.*;
import com.klu.entity.SubscriptionPlan;
import com.klu.exception.GlobalExceptionHandler.BadRequestException;
import com.klu.repository.SubscriptionPlanRepository;
import com.klu.repository.SubscriptionRepository;
import com.klu.service.PlanService;
import com.klu.service.SubscriptionService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;

@SpringBootTest
class RecurringflexSubscriptionServiceApplicationTests {

    @Autowired
    private SubscriptionService subscriptionService;

    @Autowired
    private PlanService planService;

    @Autowired
    private SubscriptionPlanRepository planRepository;

    @Autowired
    private SubscriptionRepository subscriptionRepository;

    @MockitoBean
    private PaymentClient paymentClient;

    @BeforeEach
    void setup() {
        subscriptionRepository.deleteAll();
    }

    @Test
    void fullSubscriptionLifecycleWithMockedPayment() {
        List<PlanResponse> plans = planService.getActivePlans();
        assertTrue(plans.size() >= 3);
        SubscriptionPlan proPlan = planRepository.findByNameIgnoreCase("PRO").orElseThrow();

        // 1. Failed payment must NOT activate subscription
        Mockito.when(paymentClient.authorize(any())).thenReturn(
                new PaymentClient.PaymentResponse(1L, "TXN-FAIL01", "TXN-FAIL01", 10L, null, proPlan.getId(), "PRO", 299.0, "UPI", "FAILED", "Declined")
        );
        assertThrows(BadRequestException.class, () ->
                subscriptionService.createSubscription(10L, new CreateSubscriptionRequest(proPlan.getId(), true, "UPI", "FAILED"))
        );
        assertNull(subscriptionService.getActiveSubscription(10L));

        // 2. Successful payment activates subscription
        Mockito.when(paymentClient.authorize(any())).thenReturn(
                new PaymentClient.PaymentResponse(2L, "TXN-PASS01", "TXN-PASS01", 10L, null, proPlan.getId(), "PRO", 299.0, "UPI", "SUCCESS", "Approved")
        );
        SubscriptionResponse created = subscriptionService.createSubscription(
                10L, new CreateSubscriptionRequest(proPlan.getId(), false, "UPI", "SUCCESS")
        );
        assertEquals("ACTIVE", created.status());
        assertEquals(LocalDate.now().plusDays(30), created.expiryDate());

        // 3. Manual renewal extends expiry date
        SubscriptionResponse renewed = subscriptionService.renew(created.id(), 10L, false, new RenewSubscriptionRequest("UPI", "SUCCESS"));
        assertEquals(created.expiryDate().plusDays(30), renewed.expiryDate());

        // 4. Period-end cancellation retains ACTIVE until expiry, then scheduler marks CANCELLED
        SubscriptionResponse pendingCancel = subscriptionService.cancel(created.id(), 10L, false, new CancelSubscriptionRequest(false, false));
        assertEquals("ACTIVE", pendingCancel.status());
        assertTrue(pendingCancel.cancelAtPeriodEnd());

        subscriptionService.forceExpire(created.id(), 10L, false);
        LifecycleRunResponse run = subscriptionService.processExpiredSubscriptions();
        assertEquals(1, run.cancelledCount());
        assertEquals("CANCELLED", subscriptionService.getSubscription(created.id(), 10L, false).status());
    }

    @Test
    void autoExpireWithoutAutoRenewMarksExpired() {
        SubscriptionPlan basic = planRepository.findByNameIgnoreCase("BASIC").orElseThrow();
        Mockito.when(paymentClient.authorize(any())).thenReturn(
                new PaymentClient.PaymentResponse(3L, "TXN-PASS02", "TXN-PASS02", 20L, null, basic.getId(), "BASIC", 99.0, "UPI", "SUCCESS", "Approved")
        );
        SubscriptionResponse created = subscriptionService.createSubscription(
                20L, new CreateSubscriptionRequest(basic.getId(), false, "UPI", "SUCCESS")
        );
        subscriptionService.forceExpire(created.id(), 20L, false);
        LifecycleRunResponse run = subscriptionService.processExpiredSubscriptions();
        assertEquals(1, run.expiredCount());
        assertEquals("EXPIRED", subscriptionService.getSubscription(created.id(), 20L, false).status());
    }

    @Test
    void adminCanCreatePlan() {
        PlanResponse created = planService.createPlan(new PlanRequest(
                "ENTERPRISE", "Custom enterprise plan", 1499.0, "MONTHLY", 30, "10 devices,SLA", 10, true, false
        ));
        assertEquals("ENTERPRISE", created.name());
        planService.deletePlan(created.id());
    }
}
