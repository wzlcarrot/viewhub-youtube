package com.viewhub.youtube.common.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum ResponseCode {

    CODE_200(200, "success"),
    CODE_400(400, "请求参数错误"),
    CODE_401(401, "未登录或登录已过期"),
    CODE_404(404, "请求资源不存在"),
    CODE_429(429, "请求过于频繁"),
    CODE_500(500, "服务器内部错误"),
    CODE_600(600, "业务异常"),
    CODE_601(601, "数据已存在");

    private final Integer code;
    private final String message;
}