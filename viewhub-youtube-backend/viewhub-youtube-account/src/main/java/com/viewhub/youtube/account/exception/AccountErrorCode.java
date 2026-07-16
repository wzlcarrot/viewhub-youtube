package com.viewhub.youtube.account.exception;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 账户服务业务错误码（与 API.md §3.2 业务错误码 1001-1006 完全对齐）。
 */
@Getter
@AllArgsConstructor
public enum AccountErrorCode {

    EMAIL_FORMAT_ERROR(1001, "邮箱格式错误"),
    PASSWORD_LENGTH_ERROR(1002, "密码长度不足（需 6-20 位）"),
    EMAIL_ALREADY_REGISTERED(1003, "邮箱已被注册"),
    ACCOUNT_OR_PASSWORD_ERROR(1004, "账号或密码错误"),
    CODE_WRONG(1005, "邮箱验证码错误"),
    CODE_EXPIRED(1006, "邮箱验证码已过期");

    private final Integer code;
    private final String message;
}
