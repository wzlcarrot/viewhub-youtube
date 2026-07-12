-- ========================================
-- Flyway Migration: V1__users_and_settings.sql
-- Schema: account_schema
-- Description: 用户基础表 + 系统配置表
-- ========================================

CREATE TABLE IF NOT EXISTS users (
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
COMMENT ON COLUMN users.user_id        IS '用户ID';
COMMENT ON COLUMN users.nickname       IS '昵称';
COMMENT ON COLUMN users.email          IS '邮箱（唯一）';
COMMENT ON COLUMN users.password_hash  IS '密码哈希';
COMMENT ON COLUMN users.status         IS '状态（0=正常 1=封禁）';

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at DESC);

CREATE TABLE IF NOT EXISTS sys_settings (
    setting_key      VARCHAR(64)    PRIMARY KEY,
    setting_value    TEXT           NOT NULL,
    description      VARCHAR(255),
    updated_at       TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE  sys_settings              IS '系统设置表（KV结构）';

INSERT INTO users (user_id, nickname, email, password_hash, status) VALUES
    ('u_001', 'Demo 用户', 'demo@example.com', '123456', 1)
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO sys_settings (setting_key, setting_value, description) VALUES
    ('registerCoinCount', '5', '注册赠送硬币数'),
    ('commentOpen', 'true', '是否开启评论'),
    ('danmuOpen', 'true', '是否开启弹幕'),
    ('videoAudit', 'true', '视频是否需要审核'),
    ('siteName', 'ViewHub', '站点名称')
ON CONFLICT (setting_key) DO NOTHING;