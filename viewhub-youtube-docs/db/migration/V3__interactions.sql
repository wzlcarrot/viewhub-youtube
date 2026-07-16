-- ========================================
-- Flyway Migration: V3__interactions.sql
-- Database: PostgreSQL 16
-- Description: 用户互动表（评论 + 弹幕 + 用户行为）
-- ========================================

-- ===== 评论表 =====
CREATE TABLE comments (
    comment_id       VARCHAR(32)    PRIMARY KEY,
    video_id         VARCHAR(32)    NOT NULL REFERENCES videos(video_id),
    user_id          VARCHAR(32)    NOT NULL REFERENCES users(user_id),
    p_comment_id     VARCHAR(32)    DEFAULT '0',
    reply_user_id    VARCHAR(32),
    content          TEXT           NOT NULL,
    img_path         VARCHAR(256),
    top_type         SMALLINT       DEFAULT 0,
    like_count       INTEGER        DEFAULT 0,
    hate_count       INTEGER        DEFAULT 0,
    status           SMALLINT       DEFAULT 0,
    created_at       TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE  comments                      IS '评论表（支持多级嵌套）';
COMMENT ON COLUMN comments.comment_id            IS '评论ID';
COMMENT ON COLUMN comments.video_id              IS '视频ID';
COMMENT ON COLUMN comments.user_id               IS '评论者ID';
COMMENT ON COLUMN comments.p_comment_id          IS '父评论ID（顶级评论为0）';
COMMENT ON COLUMN comments.reply_user_id         IS '回复对象用户ID';
COMMENT ON COLUMN comments.content               IS '评论内容';
COMMENT ON COLUMN comments.img_path              IS '图片路径';
COMMENT ON COLUMN comments.top_type              IS '置顶（0=否 1=是）';
COMMENT ON COLUMN comments.like_count            IS '点赞数';
COMMENT ON COLUMN comments.hate_count            IS '点踩数';
COMMENT ON COLUMN comments.status                IS '状态（0=正常 1=删除）';
COMMENT ON COLUMN comments.created_at            IS '评论时间';

-- ===== 弹幕表 =====
CREATE TABLE danmaku (
    danmu_id         VARCHAR(32)    PRIMARY KEY,
    video_id         VARCHAR(32)    NOT NULL REFERENCES videos(video_id),
    part_id          VARCHAR(32)    NOT NULL REFERENCES video_parts(part_id),
    user_id          VARCHAR(32)    NOT NULL REFERENCES users(user_id),
    content          VARCHAR(255)   NOT NULL,
    time             INT            NOT NULL DEFAULT 0,
    color            VARCHAR(16)    DEFAULT '#FFFFFF',
    position         SMALLINT       DEFAULT 1,
    created_at       TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE  danmaku                     IS '弹幕表';
COMMENT ON COLUMN danmaku.danmu_id             IS '弹幕ID';
COMMENT ON COLUMN danmaku.video_id             IS '视频ID';
COMMENT ON COLUMN danmaku.part_id              IS '分P ID';
COMMENT ON COLUMN danmaku.user_id              IS '发送者ID';
COMMENT ON COLUMN danmaku.content              IS '弹幕内容';
COMMENT ON COLUMN danmaku.time                 IS '出现时间（秒）';
COMMENT ON COLUMN danmaku.color                IS '颜色';
COMMENT ON COLUMN danmaku.position             IS '位置（1=滚动 2=顶部 3=底部）';
COMMENT ON COLUMN danmaku.created_at           IS '发送时间';

-- ===== 用户行为表 =====
CREATE TABLE user_actions (
    action_id        BIGSERIAL      PRIMARY KEY,
    user_id          VARCHAR(32)    NOT NULL REFERENCES users(user_id),
    video_id         VARCHAR(32)    NOT NULL REFERENCES videos(video_id),
    comment_id       VARCHAR(32),
    action_type      SMALLINT       NOT NULL DEFAULT 1,
    created_at       TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE  user_actions                    IS '用户行为表';
COMMENT ON COLUMN user_actions.action_id           IS '行为ID';
COMMENT ON COLUMN user_actions.user_id             IS '用户ID';
COMMENT ON COLUMN user_actions.video_id            IS '视频ID';
COMMENT ON COLUMN user_actions.comment_id          IS '评论ID（评论点赞时）';
COMMENT ON COLUMN user_actions.action_type         IS '类型（1=点赞 2=投币 3=收藏 4=分享）';
COMMENT ON COLUMN user_actions.created_at          IS '行为时间';

-- 唯一约束：一个用户对一个视频只能有一种行为
CREATE UNIQUE INDEX idx_user_actions_unique
    ON user_actions(user_id, video_id, action_type);
