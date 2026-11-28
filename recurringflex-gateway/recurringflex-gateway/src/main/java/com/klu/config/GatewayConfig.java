package com.klu.config;

import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class GatewayConfig {

    @Bean
    public RouteLocator routes(RouteLocatorBuilder builder) {
        return builder.routes()
                .route("user-service", route ->
                        route
                                .path("/api/auth/**", "/auth/**", "/api/users/**")
                                .uri("lb://USER-SERVICE")
                )
                .route("subscription-service", route ->
                        route
                                .path("/api/plans/**", "/api/subscriptions/**")
                                .uri("lb://SUBSCRIPTION-SERVICE")
                )
                .route("payment-service", route ->
                        route
                                .path("/api/payments/**")
                                .uri("lb://PAYMENT-SERVICE")
                )
                .build();
    }
}
