package com.viewhub.youtube.account.entity.po;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("users")
public class Users {
    @TableId
    private String userId;
    private String nickname;
    private String email;
    private String passwordHash;
    private String avatar;
    private String introduction;
    private Integer sex;
    private String birthday;
    private Integer theme;
    private Integer fansCount;
    private Integer focusCount;
    private Integer coinCount;
    private Integer status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}