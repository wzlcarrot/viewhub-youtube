package com.viewhub.youtube.account.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.viewhub.youtube.account.entity.po.SysSettings;
import com.viewhub.youtube.account.mapper.SysSettingsMapper;
import com.viewhub.youtube.account.service.SysSettingsService;
import org.springframework.stereotype.Service;

@Service
public class SysSettingsServiceImpl implements SysSettingsService {

    private final SysSettingsMapper sysSettingsMapper;

    public SysSettingsServiceImpl(SysSettingsMapper sysSettingsMapper) {
        this.sysSettingsMapper = sysSettingsMapper;
    }

    @Override
    public String getValue(String key) {
        SysSettings row = sysSettingsMapper.selectOne(
                new LambdaQueryWrapper<SysSettings>().eq(SysSettings::getSettingKey, key));
        return row == null ? null : row.getSettingValue();
    }
}
