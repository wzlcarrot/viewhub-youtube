package com.viewhub.youtube.account.entity.req;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class Register {

    @NotEmpty(message = "邮箱不能为空")
    @Email(message = "邮箱格式不正确")
    private String email;

    @NotEmpty(message = "密码不能为空")
    @Size(min = 6, max = 20, message = "密码长度需 6-20 位")
    private String password;

    @NotEmpty(message = "确认密码不能为空")
    private String confirmPassword;

    @NotEmpty(message = "邮箱验证码不能为空")
    @Pattern(regexp = "^\\d{6}$", message = "验证码必须为 6 位数字")
    private String emailCode;

    @NotEmpty(message = "昵称不能为空")
    @Size(min = 2, max = 32, message = "昵称长度需 2-32 个字符")
    private String nickname;
}
