-- ========================================
-- Flyway Migration: V5__messages.sql
-- Database: PostgreSQL 16
-- Description: 消息系统表（私信会话 + 私信消息 + 系统消息）
-- ========================================

-- ===== 私信会话表 =====
CREATE TABLE chat_sessions (
    session_id       VARCHAR(32)    PRIMARY KEY,
    user_a           VARCHAR(32)    NOT NULL REFERENCES users(user_id),
    user_b           VARCHAR(32)    NOT NULL REFERENCES users(user_id),
    last_message     TEXT,
    last_message_at  TIMESTAMP,
    unread_a         INT            DEFAULT 0,
    unread_b         INT            DEFAULT 0,
    created_at       TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE  chat_sessions                   IS '私信会话表';
COMMENT ON COLUMN chat_sessions.session_id        IS '会话ID';
COMMENT ON COLUMN chat_sessions.user_a            IS '参与者A ID（user_a < user_b）';
COMMENT ON COLUMN chat_sessions.user_b            IS '参与者B ID';
COMMENT ON COLUMN chat_sessions.last_message      IS '最新消息预览';
COMMENT ON COLUMN chat_sessions.last_message_at   IS '最新消息时间';
COMMENT ON COLUMN chat_sessions.unread_a          IS 'A的未读数';
COMMENT ON COLUMN chat_sessions.unread_b          IS 'B的未读数';
COMMENT ON COLUMN chat_sessions.created_at        IS '会话创建时间';

-- 唯一约束：同一对用户只能有一个会话
-- 保证 user_a < user_b 以避免 (A,B) 和 (B,A) 重复
CREATE UNIQUE INDEX idx_chat_sessions_unique
    ON chat_sessions(user_a, user_b);

-- 索引：查询用户的所有会话
CREATE INDEX idx_chat_sessions_user_a
    ON chat_sessions(user_a);
CREATE INDEX idx_chat_sessions_user_b
    ON chat_sessions(user_b);

-- ===== 私信消息表 =====
CREATE TABLE chat_messages (
    message_id       VARCHAR(32)    PRIMARY KEY,
    session_id       VARCHAR(32)    NOT NULL REFERENCES chat_sessions(session_id),
    sender_id        VARCHAR(32)    NOT NULL REFERENCES users(user_id),
    receiver_id      VARCHAR(32)    NOT NULL REFERENCES users(user_id),
    content          TEXT           NOT NULL,
    msg_type         SMALLINT       DEFAULT 1,
    readed           SMALLINT       DEFAULT 0,
    created_at       TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE  chat_messages                     IS '私信消息表';
COMMENT ON COLUMN chat_messages.message_id          IS '消息ID';
COMMENT ON COLUMN chat_messages.session_id          IS '所属会话ID';
COMMENT ON COLUMN chat_messages.sender_id           IS '发送者ID';
COMMENT ON COLUMN chat_messages.receiver_id         IS '接收者ID';
COMMENT ON COLUMN chat_messages.content             IS '消息内容';
COMMENT ON COLUMN chat_messages.msg_type            IS '消息类型（1=文字 2=图片 3=语音 4=文件）';
COMMENT ON COLUMN chat_messages.readed              IS '是否已读（0=未读 1=已读）';
COMMENT ON COLUMN chat_messages.created_at          IS '发送时间';

-- 索引：查询会话的消息列表
CREATE INDEX idx_chat_messages_session
    ON chat_messages(session_id, created_at ASC);

-- ===== 系统消息表 =====
CREATE TABLE user_messages (
    message_id       VARCHAR(32)    PRIMARY KEY,
    user_id          VARCHAR(32)    NOT NULL REFERENCES users(user_id),
    message_type     SMALLINT       NOT NULL DEFAULT 1,
    video_id         VARCHAR(32),
    send_user_id     VARCHAR(32)    REFERENCES users(user_id),
    content          TEXT           NOT NULL,
    readed           SMALLINT       DEFAULT 0,
    created_at       TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE  user_messages                       IS '系统消息表';
COMMENT ON COLUMN user_messages.message_id            IS '消息ID';
COMMENT ON COLUMN user_messages.user_id               IS '接收用户ID';
COMMENT ON COLUMN user_messages.message_type          IS '类型（1=系统 2=点赞 3=收藏 4=评论 5=关注）';
COMMENT ON COLUMN user_messages.video_id              IS '相关视频ID';
COMMENT ON COLUMN user_messages.send_user_id          IS '发送用户ID';
COMMENT ON COLUMN user_messages.content               IS '消息内容';
COMMENT ON COLUMN user_messages.readed                IS '是否已读（0=未读 1=已读）';
COMMENT ON COLUMN user_messages.created_at            IS '发送时间';

-- 索引：查询用户消息按时间倒序
CREATE INDEX idx_user_messages_user
    ON user_messages(user_id, created_at DESC);

-- 索引：查询未读消息数
CREATE INDEX idx_user_messages_unread
    ON user_messages(user_id, readed)
    WHERE readed = 0;
