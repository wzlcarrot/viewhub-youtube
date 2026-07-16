package com.viewhub.youtube.account.entity.po;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 系统设置表（与 V1__users_and_settings.sql sys_settings 表严格一致）。
 *
 *   setting_key      VARCHAR(64)  PK
 *   setting_value    TEXT         NOT NULL
 *   description      VARCHAR(255)
 *   updated_at       TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
 */
@Data
@TableName("sys_settings")
public class SysSettings {

    @TableId
    private String settingKey;
    private String settingValue;
    private String description;
    private LocalDateTime updatedAt;
}
