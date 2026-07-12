package com.viewhub.youtube.gateway.config;

import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RouteConfig {

    @Bean
    public RouteLocator customRouteLocator(RouteLocatorBuilder builder) {
        return builder.routes()
                .route("account-service", r -> r
                        .path("/api/account/**", "/api/admin/account/**")
                        .uri("lb://viewhub-youtube-account"))

                .route("video-service", r -> r
                        .path("/api/video/**", "/api/file/**", "/api/category/**",
                              "/api/admin/video/**", "/api/admin/category/**")
                        .uri("lb://viewhub-youtube-video"))

                .route("social-service", r -> r
                        .path("/api/comment/**", "/api/userAction/**", "/api/uhome/**",
                              "/api/ucenter/**", "/api/history/**", "/api/message/**",
                              "/api/admin/comment/**", "/api/admin/user/**")
                        .uri("lb://viewhub-youtube-social"))

                .route("search-service", r -> r
                        .path("/api/search/**")
                        .uri("lb://viewhub-youtube-search"))

                .route("chat-service", r -> r
                        .path("/api/chat/**", "/ws/**")
                        .uri("lb://viewhub-youtube-chat"))

                .build();
    }
}