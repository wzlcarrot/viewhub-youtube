package com.viewhub.youtube.common.util;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public class CookieUtil {

    public static final String TOKEN_COOKIE = "viewhub_youtube_token";

    public static void writeToken(HttpServletResponse response, String token) {
        Cookie cookie = new Cookie(TOKEN_COOKIE, token == null ? "" : token);
        cookie.setHttpOnly(true);
        cookie.setPath("/");
        cookie.setMaxAge(token == null ? 0 : 24 * 60 * 60);
        response.addCookie(cookie);
    }

    public static String readToken(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) return null;
        for (Cookie c : cookies) {
            if (TOKEN_COOKIE.equals(c.getName())) {
                return c.getValue();
            }
        }
        return null;
    }
}