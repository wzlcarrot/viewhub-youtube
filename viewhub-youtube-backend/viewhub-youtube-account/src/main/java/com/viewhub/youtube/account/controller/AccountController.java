package com.viewhub.youtube.account.controller;

import com.viewhub.youtube.account.config.RedisComponent;
import com.viewhub.youtube.account.entity.po.Users;
import com.viewhub.youtube.account.entity.vo.LoginRequest;
import com.viewhub.youtube.common.entity.vo.ResponseVO;
import com.viewhub.youtube.common.util.CookieUtil;
import com.viewhub.youtube.common.util.IpUtil;
import com.viewhub.youtube.account.service.UsersService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/account")
public class AccountController {

    private final UsersService usersService;
    private final RedisComponent redisComponent;

    public AccountController(UsersService usersService, RedisComponent redisComponent) {
        this.usersService = usersService;
        this.redisComponent = redisComponent;
    }

    @PostMapping("/login")
    public ResponseVO<?> login(@Valid @RequestBody LoginRequest request,
                               HttpServletRequest servletRequest,
                               HttpServletResponse response) {
        String ip = IpUtil.getClientIp(servletRequest);
        if (redisComponent.isLoginBlocked(ip)) {
            return ResponseVO.fail(429, "登录尝试过于频繁，请15分钟后再试");
        }

        Users user = usersService.login(request.getEmail(), request.getPassword());
        if (user == null) {
            redisComponent.incrementLoginAttempts(ip);
            return ResponseVO.fail(400, "账号或密码错误");
        }

        redisComponent.cleanLoginAttempts(ip);

        String token = UUID.randomUUID().toString().replace("-", "");
        redisComponent.saveUserToken(token, user.getUserId());

        CookieUtil.writeToken(response, token);

        return ResponseVO.success(toUserMap(user), "登录成功");
    }

    @GetMapping("/autoLogin")
    public ResponseVO<?> autoLogin(HttpServletRequest request) {
        String token = CookieUtil.readToken(request);
        if (token == null) {
            return ResponseVO.fail(401, "未登录");
        }

        String userId = redisComponent.getUserToken(token);
        if (userId == null) {
            return ResponseVO.fail(401, "登录已过期");
        }

        Users user = usersService.getById(userId);
        if (user == null) {
            return ResponseVO.fail(401, "用户不存在");
        }

        return ResponseVO.success(toUserMap(user));
    }

    @PostMapping("/logout")
    public ResponseVO<?> logout(HttpServletRequest request, HttpServletResponse response) {
        String token = CookieUtil.readToken(request);
        if (token != null) {
            redisComponent.deleteUserToken(token);
        }
        CookieUtil.writeToken(response, null);
        return ResponseVO.success(null, "退出成功");
    }

    @GetMapping("/getUserInfo")
    public ResponseVO<?> getUserInfo(@RequestParam("userId") String userId) {
        Users user = usersService.getById(userId);
        if (user == null) {
            return ResponseVO.fail(404, "用户不存在");
        }
        return ResponseVO.success(toUserMap(user));
    }

    private Map<String, Object> toUserMap(Users user) {
        Map<String, Object> map = new HashMap<>();
        map.put("userId", user.getUserId());
        map.put("nickName", user.getNickname());
        map.put("email", user.getEmail());
        map.put("avatar", user.getAvatar());
        return map;
    }
}