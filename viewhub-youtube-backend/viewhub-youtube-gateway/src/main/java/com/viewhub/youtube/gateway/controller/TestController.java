package com.viewhub.youtube.gateway.controller;

import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/test")
public class TestController {

    @GetMapping("/hello")
    public Map<String, Object> hello() {
        Map<String, Object> result = new HashMap<>();
        result.put("message", "Hello from ViewHub! 服务运行正常");
        result.put("time", LocalDateTime.now().toString());
        result.put("version", "2.0.0");
        return result;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        Map<String, Object> result = new HashMap<>();
        result.put("status", "UP");
        result.put("service", "viewhub-youtube-gateway");
        result.put("time", LocalDateTime.now().toString());
        return result;
    }

    @GetMapping("/echo")
    public Map<String, Object> echo(@RequestParam(value = "msg", defaultValue = "ok") String msg) {
        Map<String, Object> result = new HashMap<>();
        result.put("echo", msg);
        result.put("time", LocalDateTime.now().toString());
        return result;
    }

    @PostMapping("/post")
    public Map<String, Object> post(@RequestBody(required = false) Map<String, Object> body) {
        Map<String, Object> result = new HashMap<>();
        result.put("received", body != null ? body : "empty");
        result.put("time", LocalDateTime.now().toString());
        return result;
    }
}