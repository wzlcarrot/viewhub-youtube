package com.viewhub.youtube.account.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.viewhub.youtube.account.entity.po.Users;
import com.viewhub.youtube.account.mapper.UsersMapper;
import org.springframework.stereotype.Service;

@Service
public class UsersService {

    private final UsersMapper usersMapper;

    public UsersService(UsersMapper usersMapper) {
        this.usersMapper = usersMapper;
    }

    public Users login(String email, String password) {
        LambdaQueryWrapper<Users> query = new LambdaQueryWrapper<>();
        query.eq(Users::getEmail, email);
        Users user = usersMapper.selectOne(query);

        if (user == null) return null;
        if (!password.equals(user.getPasswordHash())) return null;
        if (user.getStatus() != null && user.getStatus() == 0) return null;

        return user;
    }

    public Users getById(String userId) {
        return usersMapper.selectById(userId);
    }
}