-- ========================================
-- Flyway Migration: V2__videos.sql
-- Database: PostgreSQL 16
-- Description: 视频核心表（分类 + 视频 + 视频分P）
-- ========================================

-- ===== 分类表 =====
CREATE TABLE categories (
    category_id        INT            PRIMARY KEY,
    parent_id          INT            NOT NULL DEFAULT 0,
    category_code      VARCHAR(64)    UNIQUE NOT NULL,
    category_name      VARCHAR(64)    NOT NULL,
    icon               VARCHAR(256),
    background         VARCHAR(256),
    sort               INT            DEFAULT 0,
    status             SMALLINT       DEFAULT 1,
    created_at         TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE  categories                    IS '分类表';
COMMENT ON COLUMN categories.category_id        IS '分类ID';
COMMENT ON COLUMN categories.parent_id          IS '父分类ID（0=一级分类）';
COMMENT ON COLUMN categories.category_code      IS '分类代码（URL用）';
COMMENT ON COLUMN categories.category_name      IS '分类名称';
COMMENT ON COLUMN categories.icon               IS '图标URL';
COMMENT ON COLUMN categories.background         IS '背景图URL';
COMMENT ON COLUMN categories.sort               IS '排序（升序）';
COMMENT ON COLUMN categories.status             IS '状态（0=禁用 1=启用）';
COMMENT ON COLUMN categories.created_at         IS '创建时间';

-- ===== 视频表 =====
CREATE TABLE videos (
    video_id         VARCHAR(32)    PRIMARY KEY,
    user_id          VARCHAR(32)    NOT NULL REFERENCES users(user_id),
    video_name       VARCHAR(255)   NOT NULL,
    video_cover      VARCHAR(256)   NOT NULL,
    p_category_id    INT            NOT NULL REFERENCES categories(category_id),
    category_id      INT            NOT NULL REFERENCES categories(category_id),
    tags             VARCHAR(512),
    introduction     TEXT,
    duration         INT            NOT NULL DEFAULT 0,
    play_count       INTEGER        DEFAULT 0,
    like_count       INTEGER        DEFAULT 0,
    danmu_count      INTEGER        DEFAULT 0,
    comment_count    INTEGER        DEFAULT 0,
    coin_count       INTEGER        DEFAULT 0,
    collect_count    INTEGER        DEFAULT 0,
    status           SMALLINT       DEFAULT 0,
    recommend_type   SMALLINT       DEFAULT 0,
    review_reason    VARCHAR(500),
    audit_time       TIMESTAMP,
    auditor_id       VARCHAR(32),
    created_at       TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE  videos                       IS '视频表';
COMMENT ON COLUMN videos.video_id              IS '视频ID（v_xxx格式）';
COMMENT ON COLUMN videos.user_id               IS '上传者ID';
COMMENT ON COLUMN videos.video_name            IS '视频标题';
COMMENT ON COLUMN videos.video_cover           IS '封面URL';
COMMENT ON COLUMN videos.p_category_id         IS '一级分类ID';
COMMENT ON COLUMN videos.category_id           IS '二级分类ID';
COMMENT ON COLUMN videos.tags                  IS '标签（逗号分隔）';
COMMENT ON COLUMN videos.introduction          IS '简介';
COMMENT ON COLUMN videos.duration              IS '时长（秒）';
COMMENT ON COLUMN videos.play_count            IS '播放量（反范式，由Redis统计同步）';
COMMENT ON COLUMN videos.like_count            IS '点赞数（反范式，由user_actions统计同步）';
COMMENT ON COLUMN videos.danmu_count           IS '弹幕数（反范式，由danmaku统计同步）';
COMMENT ON COLUMN videos.comment_count         IS '评论数（反范式，由comments统计同步）';
COMMENT ON COLUMN videos.coin_count            IS '投币数（反范式，由user_actions统计同步）';
COMMENT ON COLUMN videos.collect_count         IS '收藏数（反范式，由collections统计同步）';
COMMENT ON COLUMN videos.status                IS '状态（0=转码中 1=转码失败 2=待审核 3=已发布 4=审核不通过 5=已隐藏）';
COMMENT ON COLUMN videos.recommend_type        IS '推荐类型（0=不推荐 1=推荐）';
COMMENT ON COLUMN videos.review_reason         IS '审核不通过原因（status=4 时记录）';
COMMENT ON COLUMN videos.audit_time            IS '审核时间';
COMMENT ON COLUMN videos.auditor_id            IS '审核人（管理员 ID）';
COMMENT ON COLUMN videos.created_at            IS '发布时间';
COMMENT ON COLUMN videos.updated_at            IS '更新时间';

-- ===== 视频分P表 =====
CREATE TABLE video_parts (
    part_id          VARCHAR(32)    PRIMARY KEY,
    video_id         VARCHAR(32)    NOT NULL REFERENCES videos(video_id),
    file_name        VARCHAR(255)   NOT NULL,
    file_index       INT            NOT NULL DEFAULT 1,
    duration         INT            NOT NULL DEFAULT 0,
    file_url         VARCHAR(256)   NOT NULL,
    file_size        BIGINT         DEFAULT 0,
    status           SMALLINT       DEFAULT 0
);

COMMENT ON TABLE  video_parts                    IS '视频分P表';
COMMENT ON COLUMN video_parts.part_id            IS '分P ID';
COMMENT ON COLUMN video_parts.video_id           IS '所属视频ID';
COMMENT ON COLUMN video_parts.file_name          IS '文件名';
COMMENT ON COLUMN video_parts.file_index         IS '分P序号（从1开始）';
COMMENT ON COLUMN video_parts.duration           IS '时长（秒）';
COMMENT ON COLUMN video_parts.file_url           IS '视频文件URL';
COMMENT ON COLUMN video_parts.file_size          IS '文件大小（字节）';
COMMENT ON COLUMN video_parts.status             IS '状态（0=上传中 1=转码中 2=完成 3=失败）';
