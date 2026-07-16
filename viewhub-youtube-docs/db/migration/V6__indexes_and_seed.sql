-- ========================================
-- Flyway Migration: V6__indexes_and_seed.sql
-- Database: PostgreSQL 16
-- Description: 索引创建 + 种子数据（分类 + 系统设置）
-- ========================================

-- ========================================
-- PART 1: 索引
-- ========================================

-- ----- users 表索引 -----
CREATE INDEX idx_users_email          ON users(email);
CREATE INDEX idx_users_created_at     ON users(created_at DESC);
CREATE INDEX idx_users_status         ON users(status);

-- ----- videos 表索引 -----
CREATE INDEX idx_videos_user_id       ON videos(user_id);
CREATE INDEX idx_videos_category      ON videos(category_id, created_at DESC);
CREATE INDEX idx_videos_p_category    ON videos(p_category_id, created_at DESC);
CREATE INDEX idx_videos_status        ON videos(status);
CREATE INDEX idx_videos_play_count    ON videos(play_count DESC);
CREATE INDEX idx_videos_created_at    ON videos(created_at DESC);
CREATE INDEX idx_videos_recommend      ON videos(recommend_type, created_at DESC);

-- ----- video_parts 表索引 -----
CREATE INDEX idx_video_parts_video    ON video_parts(video_id, file_index ASC);

-- ----- comments 表索引 -----
CREATE INDEX idx_comments_video       ON comments(video_id, created_at DESC);
CREATE INDEX idx_comments_parent      ON comments(p_comment_id);
CREATE INDEX idx_comments_user        ON comments(user_id);

-- ----- danmaku 表索引 -----
CREATE INDEX idx_danmaku_video        ON danmaku(video_id, part_id, time ASC);

-- ----- user_actions 表索引 -----
CREATE INDEX idx_user_actions_video   ON user_actions(video_id, action_type);
CREATE INDEX idx_user_actions_user    ON user_actions(user_id);

-- ----- focus 表索引 -----
CREATE INDEX idx_focus_user_id        ON focus(user_id);

-- ----- collections 表索引 -----
CREATE INDEX idx_collections_user     ON collections(user_id);
CREATE INDEX idx_collections_video    ON collections(video_id);

-- ----- play_history 表索引 -----
CREATE INDEX idx_play_history_user    ON play_history(user_id);

-- ----- chat_sessions 表索引 -----
CREATE INDEX idx_chat_sessions_latest ON chat_sessions(last_message_at DESC);

-- ----- user_messages 表索引 -----
CREATE INDEX idx_user_messages_type   ON user_messages(user_id, message_type);
CREATE INDEX idx_user_messages_send   ON user_messages(send_user_id);


-- ========================================
-- PART 2: 种子数据 - 系统分类
-- ========================================

INSERT INTO categories (category_id, parent_id, category_code, category_name, icon, sort) VALUES
    (1,  0, 'music',         '音乐',     '🎵', 1),
    (2,  0, 'game',          '游戏',     '🎮', 2),
    (3,  0, 'knowledge',     '知识',     '📚', 3),
    (4,  0, 'life',          '生活',     '🌱', 4),
    (5,  0, 'food',          '美食',     '🍔', 5),
    (6,  0, 'tech',          '科技',     '💻', 6),
    (7,  0, 'sport',         '体育',     '⚽', 7),
    (8,  0, 'entertainment', '娱乐',     '🎬', 8),
    (9,  0, 'study',         '学习',     '✏️', 9),
    (10, 0, 'travel',        '旅游',     '✈️', 10),
    (11, 0, 'pet',           '宠物',     '🐱', 11)
ON CONFLICT (category_id) DO NOTHING;

COMMENT ON TABLE categories IS '分类表（包含11个预置系统分类）';


-- ========================================
-- PART 3: 种子数据 - 系统设置
-- ========================================

INSERT INTO sys_settings (setting_key, setting_value, description) VALUES
    ('siteName',         'ViewHub',    '站点名称'),
    ('siteDescription',  '视频分享平台',  '站点描述'),
    ('registerCoinCount','5',          '注册赠送硬币数'),
    ('commentOpen',      'true',       '是否开启评论'),
    ('danmuOpen',        'true',       '是否开启弹幕'),
    ('videoAudit',       'true',       '视频是否需要审核'),
    ('maxVideoSize',     '2048',       '视频最大尺寸（MB）'),
    ('maxVideoDuration', '43200',      '视频最大时长（秒）')
ON CONFLICT (setting_key) DO NOTHING;
