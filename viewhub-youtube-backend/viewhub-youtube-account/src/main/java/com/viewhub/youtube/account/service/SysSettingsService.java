package com.viewhub.youtube.account.service;

public interface SysSettingsService {

    /**
     * 根据 setting_key 读取 setting_value。读取失败时返回 null。
     */
    String getValue(String key);
}
