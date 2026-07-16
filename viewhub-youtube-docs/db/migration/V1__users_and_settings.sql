-- ========================================
-- Flyway Migration: V1__users_and_settings.sql
-- Database: PostgreSQL 16
-- Description: 用户基础表 + 系统配置表
-- ========================================

-- ===== 用户表 =====
CREATE TABLE users (
    user_id          VARCHAR(32)    PRIMARY KEY,
    nickname         VARCHAR(64)    NOT NULL,
    email            VARCHAR(128)   UNIQUE NOT NULL,
    password_hash    VARCHAR(256)   NOT NULL,
    avatar           VARCHAR(256),
    introduction     TEXT,
    sex              SMALLINT       DEFAULT 0,
    birthday         DATE,
    theme            SMALLINT       DEFAULT 1,
    fans_count       INTEGER        DEFAULT 0,
    focus_count      INTEGER        DEFAULT 0,
    coin_count       INTEGER        DEFAULT 0,
    status           SMALLINT       DEFAULT 0,
    created_at       TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE  users       IS '用户表';
COMMENT ON COLUMN users.user_id        IS '用户ID（u_xxx格式）';
COMMENT ON COLUMN users.nickname       IS '昵称';
COMMENT ON COLUMN users.email          IS '邮箱（唯一）';
COMMENT ON COLUMN users.password_hash  IS '密码哈希（bcrypt）';
COMMENT ON COLUMN users.avatar         IS '头像URL';
COMMENT ON COLUMN users.introduction   IS '个人简介';
COMMENT ON COLUMN users.sex            IS '性别（0=未知 1=男 2=女）';
COMMENT ON COLUMN users.birthday       IS '生日';
COMMENT ON COLUMN users.theme          IS '主题（1=暗色 2=浅色）';
COMMENT ON COLUMN users.fans_count     IS '粉丝数（反范式，由focus表统计同步）';
COMMENT ON COLUMN users.focus_count    IS '关注数（反范式，由focus表统计同步）';
COMMENT ON COLUMN users.coin_count     IS '硬币数';
COMMENT ON COLUMN users.status         IS '状态（0=正常 1=封禁）';
COMMENT ON COLUMN users.created_at     IS '注册时间';
COMMENT ON COLUMN users.updated_at     IS '更新时间';

-- ===== 系统设置表 =====
CREATE TABLE sys_settings (
    setting_key      VARCHAR(64)    PRIMARY KEY,
    setting_value    TEXT           NOT NULL,
    description      VARCHAR(255),
    updated_at       TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE  sys_settings              IS '系统设置表（KV结构）';
COMMENT ON COLUMN sys_settings.setting_key  IS '配置键';
COMMENT ON COLUMN sys_settings.setting_value IS '配置值';
COMMENT ON COLUMN sys_settings.description  IS '配置描述';
COMMENT ON COLUMN sys_settings.updated_at   IS '更新时间';
