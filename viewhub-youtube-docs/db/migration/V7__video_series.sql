-- ========================================
-- Flyway Migration: V7__video_series.sql
-- Database: PostgreSQL 16
-- Description: 视频系列表（合集/播放列表功能）
-- ========================================

-- ===== 视频系列表 =====
CREATE TABLE video_series (
    series_id        VARCHAR(32)    PRIMARY KEY,
    user_id          VARCHAR(32)    NOT NULL REFERENCES users(user_id),
    series_name      VARCHAR(255)   NOT NULL,
    series_intro     TEXT,
    sort             INT            DEFAULT 0,
    video_count      INTEGER        DEFAULT 0,
    created_at       TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE  video_series                    IS '视频系列表（作者创建的播放列表/合集）';
COMMENT ON COLUMN video_series.series_id          IS '系列ID';
COMMENT ON COLUMN video_series.user_id            IS '创建者用户ID';
COMMENT ON COLUMN video_series.series_name        IS '系列名称';
COMMENT ON COLUMN video_series.series_intro       IS '系列简介';
COMMENT ON COLUMN video_series.sort               IS '排序（升序）';
COMMENT ON COLUMN video_series.video_count        IS '包含视频数（反范式）';
COMMENT ON COLUMN video_series.created_at         IS '创建时间';
COMMENT ON COLUMN video_series.updated_at         IS '更新时间';

-- 索引：查询用户的系列列表
CREATE INDEX idx_video_series_user
    ON video_series(user_id, sort ASC);

-- ===== 视频系列关系表（多对多）=====
CREATE TABLE video_series_rel (
    rel_id           BIGSERIAL      PRIMARY KEY,
    series_id        VARCHAR(32)    NOT NULL REFERENCES video_series(series_id) ON DELETE CASCADE,
    video_id         VARCHAR(32)    NOT NULL REFERENCES videos(video_id),
    sort             INT            DEFAULT 0,
    created_at       TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE  video_series_rel                   IS '视频系列关系表（系列与视频的多对多关系）';
COMMENT ON COLUMN video_series_rel.rel_id            IS '关系ID';
COMMENT ON COLUMN video_series_rel.series_id         IS '系列ID';
COMMENT ON COLUMN video_series_rel.video_id          IS '视频ID';
COMMENT ON COLUMN video_series_rel.sort              IS '视频排序（升序）';
COMMENT ON COLUMN video_series_rel.created_at        IS '添加时间';

-- 唯一约束：同一个视频不能重复添加到同一个系列
CREATE UNIQUE INDEX idx_video_series_rel_unique
    ON video_series_rel(series_id, video_id);

-- 索引：按排序查询系列中的视频
CREATE INDEX idx_video_series_rel_sort
    ON video_series_rel(series_id, sort ASC);
