package com.klu.service;

import com.klu.dto.SubscriptionDtos.*;
import com.klu.entity.SubscriptionPlan;
import com.klu.exception.GlobalExceptionHandler.*;
import com.klu.repository.SubscriptionPlanRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PlanService {

    private final SubscriptionPlanRepository planRepository;

    public PlanService(SubscriptionPlanRepository planRepository) {
        this.planRepository = planRepository;
    }

    public List<PlanResponse> getActivePlans() {
        return planRepository.findByActiveTrueOrderByPriceAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<PlanResponse> getAllPlans() {
        return planRepository.findAllByOrderByPriceAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public PlanResponse getPlanById(Long id) {
        SubscriptionPlan plan = planRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subscription plan not found"));
        return toResponse(plan);
    }

    public PlanResponse createPlan(PlanRequest request) {
        String normalizedName = request.name().trim().toUpperCase();
        if (planRepository.existsByNameIgnoreCase(normalizedName)) {
            throw new ConflictException("Plan with name '" + normalizedName + "' already exists");
        }

        SubscriptionPlan plan = new SubscriptionPlan();
        applyFields(plan, request, normalizedName);
        return toResponse(planRepository.save(plan));
    }

    public PlanResponse updatePlan(Long id, PlanRequest request) {
        SubscriptionPlan plan = planRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subscription plan not found"));

        String normalizedName = request.name().trim().toUpperCase();
        planRepository.findByNameIgnoreCase(normalizedName).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new ConflictException("Another plan with name '" + normalizedName + "' already exists");
            }
        });

        applyFields(plan, request, normalizedName);
        return toResponse(planRepository.save(plan));
    }

    public PlanResponse togglePlanActive(Long id) {
        SubscriptionPlan plan = planRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subscription plan not found"));
        plan.setActive(!Boolean.TRUE.equals(plan.getActive()));
        return toResponse(planRepository.save(plan));
    }

    public void deletePlan(Long id) {
        SubscriptionPlan plan = planRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subscription plan not found"));
        planRepository.delete(plan);
    }

    private void applyFields(SubscriptionPlan plan, PlanRequest request, String normalizedName) {
        plan.setName(normalizedName);
        plan.setDescription(request.description() != null ? request.description().trim() : "");
        plan.setPrice(request.price());
        String cycle = request.billingCycle() != null && !request.billingCycle().isBlank()
                ? request.billingCycle().trim().toUpperCase()
                : "MONTHLY";
        plan.setBillingCycle(cycle);
        int defaultDays = switch (cycle) {
            case "YEARLY" -> 365;
            case "QUARTERLY" -> 90;
            default -> 30;
        };
        plan.setDurationDays(request.durationDays() != null ? request.durationDays() : defaultDays);
        plan.setFeatures(request.features() != null ? request.features().trim() : "");
        plan.setDeviceLimit(request.deviceLimit() != null ? request.deviceLimit() : 1);
        plan.setActive(request.active() != null ? request.active() : true);
        plan.setRecommended(request.recommended() != null ? request.recommended() : false);
    }

    public PlanResponse toResponse(SubscriptionPlan plan) {
        return new PlanResponse(
                plan.getId(),
                plan.getName(),
                plan.getDescription(),
                plan.getPrice(),
                plan.getBillingCycle(),
                plan.getDurationDays(),
                plan.getFeatures(),
                plan.getDeviceLimit(),
                plan.getActive(),
                plan.getRecommended()
        );
    }
}
