package com.viewhub.youtube.account.constant;

public class RedisKeyConstant {

    private static final String PREFIX = "viewhub_youtube:";

    public static final String TOKEN_USER = PREFIX + "token:user:";
    public static final String TOKEN_ADMIN = PREFIX + "token:admin:";
    public static final String CHECK_CODE = PREFIX + "checkCode:";
    public static final String LOGIN_ATTEMPTS = PREFIX + "login:attempts:";
    public static final String REGISTER_LIMIT = PREFIX + "register:limit:";

    public static final int LOGIN_MAX_ATTEMPTS = 5;
    public static final int ATTEMPTS_EXPIRE_MIN = 15;
    public static final int TOKEN_EXPIRE_HOURS = 24;
    public static final int CODE_EXPIRE_MIN = 5;
}
