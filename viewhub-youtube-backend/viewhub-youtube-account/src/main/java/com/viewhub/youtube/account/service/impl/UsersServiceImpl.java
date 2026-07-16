package com.viewhub.youtube.account.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.viewhub.youtube.account.component.AccountRedisComponent;
import com.viewhub.youtube.account.constant.AccountConstants;
import com.viewhub.youtube.account.entity.po.Users;
import com.viewhub.youtube.account.entity.req.Register;
import com.viewhub.youtube.account.exception.AccountErrorCode;
import com.viewhub.youtube.account.mapper.UsersMapper;
import com.viewhub.youtube.account.service.SysSettingsService;
import com.viewhub.youtube.account.service.UsersService;
import com.viewhub.youtube.common.enums.ResponseCode;
import com.viewhub.youtube.common.exception.BusinessException;
import com.viewhub.youtube.common.util.PasswordUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
public class UsersServiceImpl implements UsersService {

    private static final String SYS_KEY_REGISTER_COIN_COUNT = "registerCoinCount";

    private final UsersMapper usersMapper;
    private final AccountRedisComponent redisComponent;
    private final SysSettingsService sysSettingsService;

    public UsersServiceImpl(UsersMapper usersMapper,
                            AccountRedisComponent redisComponent,
                            SysSettingsService sysSettingsService) {
        this.usersMapper = usersMapper;
        this.redisComponent = redisComponent;
        this.sysSettingsService = sysSettingsService;
    }

    /**
     * 登录（API.md 5.1）。修复点：
     * 1) 密码比较改为 BCrypt.matches（V1 表 password_hash 存的是 BCrypt 哈希）
     * 2) 封禁判断改为 status==1（V1 表注释：0=正常 1=封禁）
     */
    @Override
    public Users login(String email, String password) {
        Users user = usersMapper.selectOne(
                new LambdaQueryWrapper<Users>().eq(Users::getEmail, email));
        if (user == null) return null;
        if (!PasswordUtil.matches(password, user.getPasswordHash())) return null;
        if (user.getStatus() != null && user.getStatus() == 1) return null;
        return user;
    }

    @Override
    public Users getById(String userId) {
        return usersMapper.selectById(userId);
    }

    /**
     * 注册（API.md 5.2）。完整流程：
     * 1. 两次密码一致
     * 2. 邮箱未注册（V1 users.email UNIQUE 约束）
     * 3. 60s 同邮箱注册限流（Redis）
     * 4. 邮箱验证码校验（API.md 1005/1006）
     * 5. 从 sys_settings.registerCoinCount 读注册送币数（V6 种子数据，兜底 5）
     * 6. 生成 user_id（u_ + UUID 16 位）、BCrypt 密码、写库
     */
    @Override
    public Users register(Register req) {
        // 1. 两次密码一致（API.md 未规定独立错误码，使用通用 400 + 自定义消息）
        if (!req.getPassword().equals(req.getConfirmPassword())) {
            throw new BusinessException(ResponseCode.CODE_400.getCode(), "两次密码不一致");
        }

        // 2. 邮箱查重
        Long count = usersMapper.selectCount(
                new LambdaQueryWrapper<Users>().eq(Users::getEmail, req.getEmail()));
        if (count != null && count > 0) {
            throw new BusinessException(AccountErrorCode.EMAIL_ALREADY_REGISTERED.getCode(),
                    AccountErrorCode.EMAIL_ALREADY_REGISTERED.getMessage());
        }

        // 3. 注册频率限制
        if (redisComponent.isRegisterBlocked(req.getEmail())) {
            throw new BusinessException(AccountErrorCode.CODE_EXPIRED.getCode(),
                    "操作过于频繁，请稍后再试");
        }

        // 4. 邮箱验证码
        String saved = redisComponent.getCheckCode(req.getEmail());
        if (saved == null) {
            throw new BusinessException(AccountErrorCode.CODE_EXPIRED.getCode(),
                    AccountErrorCode.CODE_EXPIRED.getMessage());
        }
        if (!saved.equals(req.getEmailCode())) {
            throw new BusinessException(AccountErrorCode.CODE_WRONG.getCode(),
                    AccountErrorCode.CODE_WRONG.getMessage());
        }
        redisComponent.deleteCheckCode(req.getEmail());

        // 5. 注册赠送硬币数（V6 种子数据 registerCoinCount = 5）
        int coinCount = readRegisterCoinCount();

        // 6. 写库
        LocalDateTime now = LocalDateTime.now();
        Users user = new Users();
        user.setUserId(AccountConstants.USER_ID_PREFIX
                + UUID.randomUUID().toString().replace("-", "")
                        .substring(0, AccountConstants.USER_ID_RANDOM_LEN));
        user.setEmail(req.getEmail());
        user.setNickname(req.getNickname());
        user.setPasswordHash(PasswordUtil.hash(req.getPassword()));
        user.setStatus(0);
        user.setTheme(1);
        user.setSex(0);
        user.setFansCount(0);
        user.setFocusCount(0);
        user.setCoinCount(coinCount);
        user.setCreatedAt(now);
        user.setUpdatedAt(now);
        usersMapper.insert(user);

        redisComponent.markRegisterAttempt(req.getEmail());
        log.info("[注册成功] userId={}, email={}", user.getUserId(), user.getEmail());

        user.setPasswordHash(null);
        return user;
    }

    @Override
    public Map<String, Integer> getUserCountInfo(String userId) {
        Users user = usersMapper.selectById(userId);
        if (user == null) {
            throw new BusinessException(AccountErrorCode.ACCOUNT_OR_PASSWORD_ERROR.getCode(),
                    "用户不存在");
        }
        Map<String, Integer> result = new HashMap<>();
        result.put("fansCount", nullSafe(user.getFansCount()));
        result.put("focusCount", nullSafe(user.getFocusCount()));
        result.put("currentCoinCount", nullSafe(user.getCoinCount()));
        return result;
    }

    private int readRegisterCoinCount() {
        String raw = sysSettingsService.getValue(SYS_KEY_REGISTER_COIN_COUNT);
        if (raw == null || raw.isBlank()) {
            return AccountConstants.DEFAULT_REGISTER_COIN_COUNT;
        }
        try {
            return Integer.parseInt(raw.trim());
        } catch (NumberFormatException e) {
            log.warn("[sys_settings] registerCoinCount 非整数：{}，使用兜底值 {}", raw,
                    AccountConstants.DEFAULT_REGISTER_COIN_COUNT);
            return AccountConstants.DEFAULT_REGISTER_COIN_COUNT;
        }
    }

    private static int nullSafe(Integer v) {
        return v == null ? 0 : v;
    }
}
