package com.viewhub.youtube.gateway.filter;

import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.Set;

@Component
public class AuthFilter implements GlobalFilter, Ordered {

    private static final Set<String> WHITELIST = Set.of(
            "/api/account/login",
            "/api/account/register",
            "/api/account/sendEmailCode",
            "/api/account/checkCode",
            "/api/account/autoLogin",
            "/api/sysSetting/getSetting",
            "/api/category/loadAllCategory",
            "/api/video/loadRecommendVideo",
            "/api/video/search",
            "/api/video/getVideoRecommend",
            "/api/video/loadHotVideoList",
            "/api/video/getSearchKeywordTop",
            "/api/comment/loadComment",
            "/api/danmu/loadDanmu"
    );

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();
        String path = request.getURI().getPath();

        if (isWhitelist(path)) {
            return chain.filter(exchange);
        }

        String token = null;
        if (request.getCookies().containsKey("viewhub_youtube_token")) {
            token = request.getCookies().getFirst("viewhub_youtube_token").getValue();
        }

        if (token != null && !token.isEmpty()) {
            ServerHttpRequest mutatedRequest = request.mutate()
                    .header("X-User-Token", token)
                    .build();
            return chain.filter(exchange.mutate().request(mutatedRequest).build());
        }

        return chain.filter(exchange);
    }

    @Override
    public int getOrder() {
        return -50;
    }

    private boolean isWhitelist(String path) {
        for (String prefix : WHITELIST) {
            if (path.startsWith(prefix)) {
                return true;
            }
        }
        return false;
    }
}