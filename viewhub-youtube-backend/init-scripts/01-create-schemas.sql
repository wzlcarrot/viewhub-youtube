-- 创建各微服务的 Schema（实际表结构由 Flyway 在各服务启动时创建）
CREATE SCHEMA IF NOT EXISTS account_schema;
CREATE SCHEMA IF NOT EXISTS video_schema;
CREATE SCHEMA IF NOT EXISTS social_schema;
CREATE SCHEMA IF NOT EXISTS chat_schema;

-- 设置默认权限
ALTER DEFAULT PRIVILEGES IN SCHEMA account_schema GRANT ALL ON TABLES TO viewhub_youtube_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA video_schema GRANT ALL ON TABLES TO viewhub_youtube_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA social_schema GRANT ALL ON TABLES TO viewhub_youtube_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA chat_schema GRANT ALL ON TABLES TO viewhub_youtube_user;

-- 设置 search_path 顺序
ALTER DATABASE viewhub_youtube SET search_path TO account_schema, video_schema, social_schema, chat_schema, public;
