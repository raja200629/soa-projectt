package com.klu.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "subscription_plans")
public class SubscriptionPlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(length = 500)
    private String description;

    @Column(nullable = false)
    private Double price;

    @Column(name = "billing_cycle", nullable = false)
    private String billingCycle = "MONTHLY";

    @Column(name = "duration_days", nullable = false)
    private Integer durationDays = 30;

    @Column(length = 1000)
    private String features;

    @Column(name = "device_limit", nullable = false)
    private Integer deviceLimit = 1;

    @Column(nullable = false)
    private Boolean active = true;

    @Column(nullable = false)
    private Boolean recommended = false;

    public SubscriptionPlan() {
    }

    public SubscriptionPlan(
            String name,
            String description,
            Double price,
            String billingCycle,
            Integer durationDays,
            String features,
            Integer deviceLimit,
            Boolean active,
            Boolean recommended) {
        this.name = name;
        this.description = description;
        this.price = price;
        this.billingCycle = billingCycle;
        this.durationDays = durationDays;
        this.features = features;
        this.deviceLimit = deviceLimit;
        this.active = active;
        this.recommended = recommended;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public String getBillingCycle() {
        return billingCycle;
    }

    public void setBillingCycle(String billingCycle) {
        this.billingCycle = billingCycle;
    }

    public Integer getDurationDays() {
        return durationDays;
    }

    public void setDurationDays(Integer durationDays) {
        this.durationDays = durationDays;
    }

    public String getFeatures() {
        return features;
    }

    public void setFeatures(String features) {
        this.features = features;
    }

    public Integer getDeviceLimit() {
        return deviceLimit;
    }

    public void setDeviceLimit(Integer deviceLimit) {
        this.deviceLimit = deviceLimit;
    }

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }

    public Boolean getRecommended() {
        return recommended;
    }

    public void setRecommended(Boolean recommended) {
        this.recommended = recommended;
    }
}
