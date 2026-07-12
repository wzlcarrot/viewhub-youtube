package com.viewhub.youtube.gateway.handler;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.viewhub.youtube.common.entity.vo.ResponseVO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.web.reactive.error.ErrorWebExceptionHandler;
import org.springframework.core.annotation.Order;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

@Slf4j
@Order(-1)
@Component
public class JsonErrorWebExceptionHandler implements ErrorWebExceptionHandler {

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public Mono<Void> handle(ServerWebExchange exchange, Throwable ex) {
        HttpStatus status;
        if (ex instanceof ResponseStatusException rse) {
            status = HttpStatus.valueOf(rse.getStatusCode().value());
        } else {
            status = HttpStatus.INTERNAL_SERVER_ERROR;
        }

        String path = exchange.getRequest().getURI().getPath();
        String message;

        if (status == HttpStatus.NOT_FOUND) {
            message = "接口不存在";
            log.warn("404 - 路径不存在: {}", path);
        } else if (status == HttpStatus.INTERNAL_SERVER_ERROR) {
            message = "服务器内部错误";
            log.error("500 - 路径: {}", path, ex);
        } else {
            message = ex.getMessage() != null ? ex.getMessage() : "请求处理失败";
            log.warn("{} - 路径: {}, 原因: {}", status.value(), path, ex.getMessage());
        }

        ServerHttpResponse response = exchange.getResponse();
        response.setStatusCode(status);
        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);

        ResponseVO<Object> body = ResponseVO.fail(status.value(), message);

        try {
            byte[] bytes = objectMapper.writeValueAsBytes(body);
            DataBuffer buffer = response.bufferFactory().allocateBuffer(bytes.length);
            buffer.write(bytes);
            return response.writeWith(Mono.just(buffer));
        } catch (Exception e) {
            log.error("序列化错误响应失败", e);
            return response.setComplete();
        }
    }
}