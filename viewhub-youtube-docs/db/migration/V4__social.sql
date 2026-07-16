-- ========================================
-- Flyway Migration: V4__social.sql
-- Database: PostgreSQL 16
-- Description: 社交关系表（关注 + 收藏 + 播放历史）
-- ========================================

-- ===== 关注关系表 =====
CREATE TABLE focus (
    focus_id         BIGSERIAL      PRIMARY KEY,
    user_id          VARCHAR(32)    NOT NULL REFERENCES users(user_id),
    focus_user_id    VARCHAR(32)    NOT NULL REFERENCES users(user_id),
    created_at       TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE  focus                       IS '关注关系表';
COMMENT ON COLUMN focus.focus_id              IS '关系ID';
COMMENT ON COLUMN focus.user_id               IS '关注者ID';
COMMENT ON COLUMN focus.focus_user_id         IS '被关注者ID';
COMMENT ON COLUMN focus.created_at            IS '关注时间';

-- 唯一约束：一个人不能重复关注同一个人
CREATE UNIQUE INDEX idx_focus_unique
    ON focus(user_id, focus_user_id);

-- 索引：查询被关注者的粉丝
CREATE INDEX idx_focus_focus_user_id
    ON focus(focus_user_id);

-- ===== 收藏表 =====
CREATE TABLE collections (
    collection_id        BIGSERIAL      PRIMARY KEY,
    user_id              VARCHAR(32)    NOT NULL REFERENCES users(user_id),
    video_id             VARCHAR(32)    NOT NULL REFERENCES videos(video_id),
    collection_group_id  INT            DEFAULT 0,
    created_at           TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE  collections                          IS '收藏表';
COMMENT ON COLUMN collections.collection_id            IS '收藏ID';
COMMENT ON COLUMN collections.user_id                  IS '用户ID';
COMMENT ON COLUMN collections.video_id                 IS '视频ID';
COMMENT ON COLUMN collections.collection_group_id       IS '收藏分组ID（0=默认分组）';
COMMENT ON COLUMN collections.created_at               IS '收藏时间';

-- 唯一约束：一个用户对同一个视频只能收藏一次
CREATE UNIQUE INDEX idx_collections_unique
    ON collections(user_id, video_id, collection_group_id);

-- ===== 播放历史表 =====
CREATE TABLE play_history (
    history_id       BIGSERIAL      PRIMARY KEY,
    user_id          VARCHAR(32)    NOT NULL REFERENCES users(user_id),
    video_id         VARCHAR(32)    NOT NULL REFERENCES videos(video_id),
    part_id          VARCHAR(32),
    watched_time     INT            NOT NULL DEFAULT 0,
    progress         REAL           DEFAULT 0,
    watched_at       TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE  play_history                   IS '播放历史表';
COMMENT ON COLUMN play_history.history_id        IS '历史ID';
COMMENT ON COLUMN play_history.user_id           IS '用户ID';
COMMENT ON COLUMN play_history.video_id          IS '视频ID';
COMMENT ON COLUMN play_history.part_id           IS '观看分P ID';
COMMENT ON COLUMN play_history.watched_time       IS '已观看时长（秒）';
COMMENT ON COLUMN play_history.progress           IS '观看进度（0-1）';
COMMENT ON COLUMN play_history.watched_at         IS '观看时间';

-- 索引：用户历史记录按时间倒序
CREATE INDEX idx_play_history_user_watched
    ON play_history(user_id, watched_at DESC);
