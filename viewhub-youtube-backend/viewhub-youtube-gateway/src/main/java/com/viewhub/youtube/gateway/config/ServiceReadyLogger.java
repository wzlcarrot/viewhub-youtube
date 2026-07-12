package com.viewhub.youtube.gateway.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

import java.net.InetAddress;

@Slf4j
@Component
public class ServiceReadyLogger {

    private final Environment env;

    public ServiceReadyLogger(Environment env) {
        this.env = env;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void onReady() {
        String appName = env.getProperty("spring.application.name", "viewhub-youtube-gateway");
        String port = env.getProperty("server.port", "8080");
        String host = "localhost";
        try {
            host = InetAddress.getLocalHost().getHostAddress();
        } catch (Exception ignored) {
        }
        log.info("✅ 网关服务 {} 启动完成 | 端口: {} | 访问地址: http://{}:{}", appName, port, host, port);
    }
}