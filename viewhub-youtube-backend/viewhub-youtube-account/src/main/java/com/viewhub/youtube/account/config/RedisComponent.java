package com.viewhub.youtube.account.config;

import com.viewhub.youtube.common.constant.RedisKeyConstant;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Component;

import java.util.Set;
import java.util.concurrent.TimeUnit;

@Component
public class RedisComponent {

    private final RedisTemplate<String, Object> redisTemplate;

    public RedisComponent(RedisTemplate<String, Object> redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    public void saveUserToken(String token, String userId) {
        redisTemplate.opsForValue().set(RedisKeyConstant.TOKEN_USER + token, userId, RedisKeyConstant.TOKEN_EXPIRE_HOURS, TimeUnit.HOURS);
    }

    public String getUserToken(String token) {
        Object val = redisTemplate.opsForValue().get(RedisKeyConstant.TOKEN_USER + token);
        return val == null ? null : val.toString();
    }

    public void deleteUserToken(String token) {
        redisTemplate.delete(RedisKeyConstant.TOKEN_USER + token);
    }

    public void saveCheckCode(String key, String code) {
        redisTemplate.opsForValue().set(RedisKeyConstant.CHECK_CODE + key, code, RedisKeyConstant.CODE_EXPIRE_MIN, TimeUnit.MINUTES);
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
            return Long.parseLong(val.toString()) >= RedisKeyConstant.LOGIN_MAX_ATTEMPTS;
        } catch (NumberFormatException e) {
            return false;
        }
    }

    public void incrementLoginAttempts(String ip) {
        String key = RedisKeyConstant.LOGIN_ATTEMPTS + ip;
        Long count = redisTemplate.opsForValue().increment(key);
        if (count != null && count == 1) {
            redisTemplate.expire(key, RedisKeyConstant.ATTEMPTS_EXPIRE_MIN, TimeUnit.MINUTES);
        }
    }

    public void cleanLoginAttempts(String ip) {
        redisTemplate.delete(RedisKeyConstant.LOGIN_ATTEMPTS + ip);
    }

    public void setString(String key, Object value, long timeout, TimeUnit unit) {
        redisTemplate.opsForValue().set(key, value, timeout, unit);
    }

    public Object getString(String key) {
        return redisTemplate.opsForValue().get(key);
    }

    public void delete(String key) {
        redisTemplate.delete(key);
    }

    public Set<String> keys(String pattern) {
        return redisTemplate.keys(pattern);
    }
}