package com.viewhub.youtube.account.service;

import com.viewhub.youtube.account.entity.req.Register;
import com.viewhub.youtube.account.entity.po.Users;

import java.util.Map;

public interface UsersService {

    /**
     * 登录（API.md 5.1）。
     * 校验 BCrypt 密码；封禁用户（status=1）拒绝；返回用户或 null。
     */
    Users login(String email, String password);

    /**
     * 按 userId 查询用户。
     */
    Users getById(String userId);

    /**
     * 用户注册（API.md 5.2）。
     * 校验邮箱未注册、两次密码一致、邮箱验证码正确；
     * 从 sys_settings.registerCoinCount 读取注册赠送硬币数；
     * 写库，返回新用户（passwordHash 已置空）。
     */
    Users register(Register req);

    /**
     * 获取当前登录用户的统计信息（API.md 5.6）。
     * 字段命名遵循 API.md：fansCount、focusCount、currentCoinCount。
     */
    Map<String, Integer> getUserCountInfo(String userId);
}
