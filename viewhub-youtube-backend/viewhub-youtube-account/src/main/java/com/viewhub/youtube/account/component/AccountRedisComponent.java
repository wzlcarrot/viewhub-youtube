package com.viewhub.youtube.account.component;

import com.viewhub.youtube.account.constant.AccountConstants;
import com.viewhub.youtube.account.constant.RedisKeyConstant;
import com.viewhub.youtube.common.component.RedisComponent;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Component;

import java.util.concurrent.TimeUnit;

@Component
public class AccountRedisComponent extends RedisComponent {

    public AccountRedisComponent(RedisTemplate<String, Object> redisTemplate) {
        super(redisTemplate);
    }

    public void saveUserToken(String token, String userId) {
        redisTemplate.opsForValue().set(
                RedisKeyConstant.TOKEN_USER + token,
                userId,
                RedisKeyConstant.TOKEN_EXPIRE_HOURS,
                TimeUnit.HOURS);
    }

    public String getUserToken(String token) {
        Object val = redisTemplate.opsForValue().get(RedisKeyConstant.TOKEN_USER + token);
        return val == null ? null : val.toString();
    }

    public void deleteUserToken(String token) {
        redisTemplate.delete(RedisKeyConstant.TOKEN_USER + token);
    }

    public void saveCheckCode(String key, String code) {
        redisTemplate.opsForValue().set(
                RedisKeyConstant.CHECK_CODE + key,
                code,
                RedisKeyConstant.CODE_EXPIRE_MIN,
                TimeUnit.MINUTES);
    }

    public String getCheckCode(String key) {
        Object val = redisTemplate.opsForValue().get(RedisKeyConstant.CHECK_CODE + key);
        return val == null ? null : val.toString();
    }

    public void deleteCheckCode(String key) {
        redisTemplate.delete(RedisKeyConstant.CHECK_CODE + key);
    }

    public boolean isLoginBlocked(String ip) {
        Object val = redisTemplate.opsForValue().get(RedisKeyConstant.LOGIN_ATTEMPTS + ip);
        if (val == null) return false;
        try {
            return Long.parseLong(val.toString()) >= AccountConstants.LOGIN_MAX_ATTEMPTS;
        } catch (NumberFormatException e) {
            return false;
        }
    }

    public void incrementLoginAttempts(String ip) {
        String key = RedisKeyConstant.LOGIN_ATTEMPTS + ip;
        Long count = redisTemplate.opsForValue().increment(key);
        if (count != null && count == 1) {
            redisTemplate.expire(key, AccountConstants.LOGIN_BLOCK_MINUTES, TimeUnit.MINUTES);
        }
    }

    public void cleanLoginAttempts(String ip) {
        redisTemplate.delete(RedisKeyConstant.LOGIN_ATTEMPTS + ip);
    }

    public boolean isRegisterBlocked(String email) {
        return Boolean.TRUE.equals(
                redisTemplate.hasKey(RedisKeyConstant.REGISTER_LIMIT + email));
    }

    public void markRegisterAttempt(String email) {
        redisTemplate.opsForValue().set(
                RedisKeyConstant.REGISTER_LIMIT + email, "1",
                AccountConstants.REGISTER_LIMIT_SECONDS, TimeUnit.SECONDS);
    }
}
