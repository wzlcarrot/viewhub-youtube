package com.viewhub.youtube.account.controller;

import com.viewhub.youtube.account.component.AccountRedisComponent;
import com.viewhub.youtube.account.entity.po.Users;
import com.viewhub.youtube.account.entity.req.CheckEmailCode;
import com.viewhub.youtube.account.entity.req.Login;
import com.viewhub.youtube.account.entity.req.Register;
import com.viewhub.youtube.account.entity.req.SendEmailCode;
import com.viewhub.youtube.account.exception.AccountErrorCode;
import com.viewhub.youtube.account.service.UsersService;
import com.viewhub.youtube.common.controller.ABaseController;
import com.viewhub.youtube.common.entity.vo.ResponseVO;
import com.viewhub.youtube.common.enums.ResponseCode;
import com.viewhub.youtube.common.exception.BusinessException;
import com.viewhub.youtube.common.util.CookieUtil;
import com.viewhub.youtube.common.util.IpUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.security.SecureRandom;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("/api/account")
public class AccountController extends ABaseController {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final UsersService usersService;
    private final AccountRedisComponent redisComponent;

    public AccountController(UsersService usersService, AccountRedisComponent redisComponent) {
        this.usersService = usersService;
        this.redisComponent = redisComponent;
    }

    @PostMapping("/login")
    public ResponseVO login(@Valid @RequestBody Login request,
                            HttpServletRequest servletRequest,
                            HttpServletResponse response) {
        String ip = IpUtil.getClientIp(servletRequest);
        if (redisComponent.isLoginBlocked(ip)) {
            throw new BusinessException(ResponseCode.CODE_429.getCode(),
                    "登录尝试过于频繁，请15分钟后再试");
        }

        Users user = usersService.login(request.getEmail(), request.getPassword());
        if (user == null) {
            redisComponent.incrementLoginAttempts(ip);
            throw new BusinessException(AccountErrorCode.ACCOUNT_OR_PASSWORD_ERROR.getCode(),
                    AccountErrorCode.ACCOUNT_OR_PASSWORD_ERROR.getMessage());
        }

        redisComponent.cleanLoginAttempts(ip);

        String token = UUID.randomUUID().toString().replace("-", "");
        redisComponent.saveUserToken(token, user.getUserId());
        CookieUtil.writeToken(response, token);

        return getSuccessResponseVO(toUserMap(user));
    }

    @PostMapping("/register")
    public ResponseVO register(@Valid @RequestBody Register request) {
        Users user = usersService.register(request);
        Map<String, Object> data = new HashMap<>();
        data.put("userId", user.getUserId());
        data.put("email", user.getEmail());
        return getSuccessResponseVO(data);
    }

    @GetMapping("/autoLogin")
    public ResponseVO autoLogin(HttpServletRequest request) {
        String token = CookieUtil.readToken(request);
        if (token == null) {
            throw new BusinessException(ResponseCode.CODE_401.getCode(), "未登录");
        }

        String userId = redisComponent.getUserToken(token);
        if (userId == null) {
            throw new BusinessException(ResponseCode.CODE_401.getCode(), "登录已过期");
        }

        Users user = usersService.getById(userId);
        if (user == null) {
            throw new BusinessException(ResponseCode.CODE_401.getCode(), "用户不存在");
        }

        return getSuccessResponseVO(toUserMap(user));
    }

    @PostMapping("/logout")
    public ResponseVO logout(HttpServletRequest request, HttpServletResponse response) {
        String token = CookieUtil.readToken(request);
        if (token != null) {
            redisComponent.deleteUserToken(token);
        }
        CookieUtil.writeToken(response, null);
        return getSuccessResponseVO();
    }

    @GetMapping("/getUserInfo")
    public ResponseVO getUserInfo(@RequestParam("userId") String userId) {
        Users user = usersService.getById(userId);
        if (user == null) {
            throw new BusinessException(ResponseCode.CODE_404.getCode(), "用户不存在");
        }
        return getSuccessResponseVO(toUserMap(user));
    }

    @GetMapping("/getUserCountInfo")
    public ResponseVO getUserCountInfo(HttpServletRequest request) {
        String userId = currentUserId(request);
        return getSuccessResponseVO(usersService.getUserCountInfo(userId));
    }

    @PostMapping("/sendEmailCode")
    public ResponseVO sendEmailCode(@Valid @RequestBody SendEmailCode request) {
        String email = request.getEmail();
        String code = String.format("%06d", RANDOM.nextInt(1_000_000));
        redisComponent.saveCheckCode(email, code);
        log.info("[DEV 邮箱验证码] to={}, code={}", email, code);
        return getSuccessResponseVO();
    }

    @PostMapping("/checkCode")
    public ResponseVO checkCode(@Valid @RequestBody CheckEmailCode request) {
        String email = request.getEmail();
        String code = request.getCode();
        String saved = redisComponent.getCheckCode(email);
        if (saved == null) {
            throw new BusinessException(AccountErrorCode.CODE_EXPIRED.getCode(),
                    AccountErrorCode.CODE_EXPIRED.getMessage());
        }
        if (!saved.equals(code)) {
            throw new BusinessException(AccountErrorCode.CODE_WRONG.getCode(),
                    AccountErrorCode.CODE_WRONG.getMessage());
        }
        return getSuccessResponseVO();
    }

    /**
     * 从 Cookie 解析当前 userId。用于需要登录的端点（getUserCountInfo）。
     */
    private String currentUserId(HttpServletRequest request) {
        String token = CookieUtil.readToken(request);
        if (token == null) {
            throw new BusinessException(ResponseCode.CODE_401.getCode(), "未登录");
        }
        String userId = redisComponent.getUserToken(token);
        if (userId == null) {
            throw new BusinessException(ResponseCode.CODE_401.getCode(), "登录已过期");
        }
        return userId;
    }

    /**
     * 用户信息 DTO（API.md §4.1 UserInfo 数据模型）。
     * 字段命名严格遵循 API.md：userId / nickName / haveFocus / createTime。
     */
    private Map<String, Object> toUserMap(Users user) {
        Map<String, Object> map = new HashMap<>();
        map.put("userId", user.getUserId());
        map.put("email", user.getEmail());
        map.put("nickName", user.getNickname());
        map.put("avatar", user.getAvatar());
        map.put("introduction", user.getIntroduction());
        map.put("sex", user.getSex());
        map.put("birthday", user.getBirthday() == null ? null : user.getBirthday().toString());
        map.put("fansCount", user.getFansCount());
        map.put("focusCount", user.getFocusCount());
        map.put("coinCount", user.getCoinCount());
        map.put("theme", user.getTheme());
        map.put("haveFocus", false);
        map.put("createTime", user.getCreatedAt() == null ? null
                : user.getCreatedAt().format(DateTimeFormatter.ISO_DATE_TIME));
        return map;
    }
}
