package com.viewhub.youtube.common.controller;

import com.viewhub.youtube.common.entity.vo.ResponseVO;
import com.viewhub.youtube.common.enums.ResponseCode;
import com.viewhub.youtube.common.exception.BusinessException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.validation.BindException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.NoHandlerFoundException;

@Slf4j
@RestControllerAdvice
@ConditionalOnWebApplication(type = ConditionalOnWebApplication.Type.SERVLET)
public class GlobalExceptionHandler {

    @ExceptionHandler(BusinessException.class)
    public ResponseVO<?> handleBusiness(BusinessException e, HttpServletRequest request) {
        log.warn("业务异常 url={} msg={}", request.getRequestURL(), e.getMessage());
        Integer code = e.getCode() == null ? ResponseCode.CODE_600.getCode() : e.getCode();
        return ResponseVO.fail(code, e.getMessage());
    }

    @ExceptionHandler({BindException.class, MethodArgumentTypeMismatchException.class, ConstraintViolationException.class})
    public ResponseVO<?> handleParam(Exception e, HttpServletRequest request) {
        log.warn("参数错误 url={} msg={}", request.getRequestURL(), e.getMessage());
        return ResponseVO.fail(ResponseCode.CODE_400.getCode(), e.getMessage());
    }

    @ExceptionHandler(DuplicateKeyException.class)
    public ResponseVO<?> handleDuplicate(DuplicateKeyException e, HttpServletRequest request) {
        log.warn("主键冲突 url={}", request.getRequestURL());
        return ResponseVO.fail(ResponseCode.CODE_601.getCode(), ResponseCode.CODE_601.getMessage());
    }

    @ExceptionHandler(NoHandlerFoundException.class)
    public ResponseVO<?> handleNotFound(NoHandlerFoundException e, HttpServletRequest request) {
        log.warn("资源不存在 url={}", request.getRequestURL());
        return ResponseVO.fail(ResponseCode.CODE_404.getCode(), ResponseCode.CODE_404.getMessage());
    }

    @ExceptionHandler(Exception.class)
    public ResponseVO<?> handleUnknown(Exception e, HttpServletRequest request) {
        log.error("系统异常 url={}", request.getRequestURL(), e);
        return ResponseVO.fail(ResponseCode.CODE_500.getCode(), ResponseCode.CODE_500.getMessage());
    }
}