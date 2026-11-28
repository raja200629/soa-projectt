package com.klu.service;

import com.klu.entity.SubscriptionPlan;
import com.klu.repository.SubscriptionPlanRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final SubscriptionPlanRepository planRepository;

    public DataInitializer(SubscriptionPlanRepository planRepository) {
        this.planRepository = planRepository;
    }

    @Override
    public void run(String... args) {
        if (planRepository.count() == 0) {
            planRepository.save(new SubscriptionPlan(
                    "BASIC",
                    "Essential subscription tier for individuals starting with RecurringFlex.",
                    99.0,
                    "MONTHLY",
                    30,
                    "1 connected device,Standard billing analytics,Email renewal alerts,Basic API access",
                    1,
                    true,
                    false
            ));

            planRepository.save(new SubscriptionPlan(
                    "PRO",
                    "Recommended plan for growing teams needing automation and multi-device access.",
                    299.0,
                    "MONTHLY",
                    30,
                    "Up to 3 connected devices,Auto-renew & dunning workflows,Priority webhook alerts,Full payment history & exports",
                    3,
                    true,
                    true
            ));

            planRepository.save(new SubscriptionPlan(
                    "PREMIUM",
                    "Complete enterprise lifecycle suite with maximum limits and priority support.",
                    599.0,
                    "MONTHLY",
                    30,
                    "Up to 5 connected devices,All PRO features included,Advanced lifecycle controls,24/7 priority engineering support",
                    5,
                    true,
                    false
            ));
        }
    }
}
