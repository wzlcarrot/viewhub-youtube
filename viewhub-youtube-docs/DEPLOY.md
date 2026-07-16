# ViewHub 视频平台 - 部署文档（DEPLOY）

> **文档版本**：v2.0
> **创建日期**：2026-07
> **文档状态**：正式版

---

## 目录

1. [快速开始](#1-快速开始)
2. [环境要求](#2-环境要求)
3. [本地开发环境](#3-本地开发环境)
4. [Docker Compose 部署](#4-docker-compose-部署)
5. [生产环境部署](#5-生产环境部署)
6. [监控与日志](#6-监控与日志)
7. [故障排查](#7-故障排查)

---

## 1. 快速开始

### 1.1 一键启动本地环境

```bash
# 1. 克隆代码
git clone <repository-url>
cd viewhub-youtube

# 2. 启动基础设施（PostgreSQL + Redis + RabbitMQ + Nacos）
cd viewhub-youtube-backend
docker compose up -d postgres redis rabbitmq nacos

# 3. 等待基础设施启动完成（约 30 秒）
docker compose ps

# 4. 启动各微服务
mvn clean install -DskipTests
cd viewhub-youtube-gateway && mvn spring-boot:run &
cd viewhub-youtube-account && mvn spring-boot:run &
cd viewhub-youtube-video && mvn spring-boot:run &
cd viewhub-youtube-social && mvn spring-boot:run &
cd viewhub-youtube-search && mvn spring-boot:run &
cd viewhub-youtube-chat && mvn spring-boot:run &

# 5. 访问服务
# 网关: http://localhost:8080
# Nacos 控制台: http://localhost:8848/nacos (nacos/nacos)
# RabbitMQ 控制台: http://localhost:15672 (viewhub_youtube/<password>)
```

### 1.2 Docker Compose 一键启动全部

```bash
cd viewhub-youtube-backend
docker compose up -d

# 查看日志
docker compose logs -f gateway
```

---

## 2. 环境要求

### 2.1 基础环境

| 工具        | 版本      | 说明             |
| --------- | ------- | -------------- |
| JDK       | 17+     | 后端开发           |
| Maven     | 3.8+    | 项目构建           |
| Docker    | 24+     | 容器化            |
| Docker Compose | v2.0+ | 多容器编排          |
| Node.js   | 18+     | 前端开发（可选）       |
| Git       | 2.30+   | 代码管理           |

### 2.2 端口规划

| 端口        | 服务              | 说明         |
| --------- | --------------- | ---------- |
| 8080      | gateway         | API 网关（对外） |
| 8081      | account-service | 账户服务       |
| 8082      | video-service   | 视频服务       |
| 8083      | social-service  | 社交服务       |
| 8084      | search-service  | 搜索服务       |
| 8085      | chat-service    | 私信服务       |
| 5432      | PostgreSQL 16   | 数据库        |
| 6379      | Redis 7         | 缓存         |
| 5672      | RabbitMQ        | 消息队列 AMQP  |
| 15672     | RabbitMQ        | 管理界面       |
| 8848      | Nacos           | 服务注册/配置    |
| 9848      | Nacos           | gRPC        |
| 9090      | Prometheus      | 监控（生产）     |
| 3000      | Grafana         | 监控面板（生产）   |
| 9200      | Elasticsearch   | 日志（生产）     |
| 5601      | Kibana          | 日志查询（生产）   |
| 9411      | Zipkin          | 链路追踪（生产）   |

### 2.3 资源需求

#### MVP 阶段（单机部署）

| 资源   | 最低     | 推荐       |
| ---- | ------ | -------- |
| CPU  | 2 核    | 4 核      |
| 内存  | 4 GB   | 8 GB     |
| 磁盘  | 40 GB  | 80 GB    |
| 带宽  | 5 Mbps | 10 Mbps  |

#### 生产阶段（多机部署）

| 服务器          | 配置                    | 数量 |
| ------------ | --------------------- | -- |
| 应用服务器        | 4 核 8G                | 3  |
| 数据库服务器       | 4 核 8G 200GB SSD      | 1  |
| 缓存服务器        | 4 核 8G                | 1  |
| MQ 服务器       | 4 核 8G                | 1  |
| 监控服务器        | 4 核 8G                | 1  |

---

## 3. 本地开发环境

### 3.1 项目结构

```
viewhub-youtube-backend/
├── pom.xml                          ← 父 POM
├── docker-compose.yml               ← 基础设施编排
├── .env.example                     ← 环境变量示例
├── viewhub-youtube-gateway/         ← 网关服务
├── viewhub-youtube-account/         ← 账户服务
├── viewhub-youtube-video/           ← 视频服务
├── viewhub-youtube-social/          ← 社交服务
├── viewhub-youtube-search/          ← 搜索服务
└── viewhub-youtube-chat/            ← 私信服务
```

### 3.2 启动顺序

```
1. 基础设施层：PostgreSQL → Redis → RabbitMQ → Nacos
2. 业务服务层：account（被依赖最多）→ video/social/chat/search
3. 接入层：gateway（最后启动）
```

### 3.3 环境变量配置

创建 `.env` 文件：

```bash
# .env 文件（不要提交到 Git）
DB_PASSWORD=postgres123
RABBITMQ_PASSWORD=rabbit123
NACOS_PASSWORD=nacos
JWT_SECRET=your-jwt-secret-change-me
```

### 3.4 IDE 配置

#### IntelliJ IDEA

1. **导入 Maven 项目**：File → Open → 选择 `viewhub-youtube-backend/pom.xml`
2. **设置 JDK**：File → Project Structure → Project SDK → 17
3. **运行配置**：每个服务创建一个 Spring Boot 运行配置，指定主类
4. **常用运行配置**：
   - `gateway` - ViewHubGatewayApplication
   - `account` - ViewHubAccountApplication
   - `video` - ViewHubVideoApplication
   - `social` - ViewHubSocialApplication
   - `search` - ViewHubSearchApplication
   - `chat` - ViewHubChatApplication

#### VS Code

安装扩展：
- Extension Pack for Java
- Spring Boot Extension Pack
- Docker

### 3.5 数据库初始化

#### PostgreSQL Schema 创建

启动后，Flyway 会自动创建以下 Schema 和表结构：

```sql
-- 由 Flyway 自动执行
CREATE SCHEMA IF NOT EXISTS account_schema;
CREATE SCHEMA IF NOT EXISTS video_schema;
CREATE SCHEMA IF NOT EXISTS social_schema;
CREATE SCHEMA IF NOT EXISTS chat_schema;
```

#### 初始数据

- `account_schema.sys_settings`：系统配置项（注册赠送硬币数、是否开启审核等）
- `account_schema.users`：测试用户（可选）
- `video_schema.categories`：分类树（音乐、游戏、学习等）

---

## 4. Docker Compose 部署

### 4.1 完整 docker-compose.yml

```yaml
version: '3.8'

services:
  # ========== 基础设施 ==========
  postgres:
    image: postgres:16
    container_name: viewhub-youtube-postgres
    restart: unless-stopped
    environment:
      POSTGRES_DB: viewhub_youtube
      POSTGRES_USER: viewhub_youtube_user
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./init-scripts:/docker-entrypoint-initdb.d
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U viewhub_app -d viewhub_youtube"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - viewhub-youtube-net

  redis:
    image: redis:7-alpine
    container_name: viewhub-youtube-redis
    restart: unless-stopped
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    command: redis-server --appendonly yes --maxmemory 1gb --maxmemory-policy allkeys-lru
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - viewhub-youtube-net

  rabbitmq:
    image: rabbitmq:3-management
    container_name: viewhub-youtube-rabbitmq
    restart: unless-stopped
    ports:
      - "5672:5672"
      - "15672:15672"
    environment:
      RABBITMQ_DEFAULT_USER: viewhub_youtube
      RABBITMQ_DEFAULT_PASS: ${RABBITMQ_PASSWORD}
    volumes:
      - rabbitmq_data:/var/lib/rabbitmq
    healthcheck:
      test: ["CMD", "rabbitmq-diagnostics", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - viewhub-youtube-net

  nacos:
    image: nacos/nacos-server:v2.2.3
    container_name: viewhub-youtube-nacos
    restart: unless-stopped
    ports:
      - "8848:8848"
      - "9848:9848"
    environment:
      MODE: standalone
      JVM_XMS: 512m
      JVM_XMX: 512m
    volumes:
      - nacos_data:/home/nacos/data
      - nacos_logs:/home/nacos/logs
    networks:
      - viewhub-youtube-net

  # ========== 网关 ==========
  gateway:
    build:
      context: ./viewhub-youtube-gateway
      dockerfile: Dockerfile
    image: viewhub-youtube/gateway:2.0
    container_name: viewhub-youtube-gateway
    restart: unless-stopped
    ports:
      - "8080:8080"
    environment:
      NACOS_SERVER: nacos:8848
      NACOS_NAMESPACE: ${NACOS_NAMESPACE:-dev}
    depends_on:
      nacos:
        condition: service_started
    networks:
      - viewhub-youtube-net

  # ========== 微服务 ==========
  account:
    build:
      context: ./viewhub-youtube-account
      dockerfile: Dockerfile
    image: viewhub-youtube/account:2.0
    container_name: viewhub-youtube-account
    restart: unless-stopped
    ports:
      - "8081:8081"
    environment:
      NACOS_SERVER: nacos:8848
      NACOS_NAMESPACE: ${NACOS_NAMESPACE:-dev}
      DB_PASSWORD: ${DB_PASSWORD}
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
      nacos:
        condition: service_started
    networks:
      - viewhub-youtube-net

  video:
    build:
      context: ./viewhub-youtube-video
      dockerfile: Dockerfile
    image: viewhub-youtube/video:2.0
    container_name: viewhub-youtube-video
    restart: unless-stopped
    ports:
      - "8082:8082"
    environment:
      NACOS_SERVER: nacos:8848
      NACOS_NAMESPACE: ${NACOS_NAMESPACE:-dev}
      DB_PASSWORD: ${DB_PASSWORD}
      OSS_ACCESS_KEY: ${OSS_ACCESS_KEY}
      OSS_SECRET_KEY: ${OSS_SECRET_KEY}
      OSS_BUCKET: ${OSS_BUCKET}
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
      rabbitmq:
        condition: service_healthy
      nacos:
        condition: service_started
    networks:
      - viewhub-youtube-net

  social:
    build:
      context: ./viewhub-youtube-social
      dockerfile: Dockerfile
    image: viewhub-youtube/social:2.0
    container_name: viewhub-youtube-social
    restart: unless-stopped
    ports:
      - "8083:8083"
    environment:
      NACOS_SERVER: nacos:8848
      NACOS_NAMESPACE: ${NACOS_NAMESPACE:-dev}
      DB_PASSWORD: ${DB_PASSWORD}
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
      rabbitmq:
        condition: service_healthy
      nacos:
        condition: service_started
    networks:
      - viewhub-youtube-net

  search:
    build:
      context: ./viewhub-youtube-search
      dockerfile: Dockerfile
    image: viewhub-youtube/search:2.0
    container_name: viewhub-youtube-search
    restart: unless-stopped
    ports:
      - "8084:8084"
    environment:
      NACOS_SERVER: nacos:8848
      NACOS_NAMESPACE: ${NACOS_NAMESPACE:-dev}
      DB_PASSWORD: ${DB_PASSWORD}
    depends_on:
      postgres:
        condition: service_healthy
      nacos:
        condition: service_started
    networks:
      - viewhub-youtube-net

  chat:
    build:
      context: ./viewhub-youtube-chat
      dockerfile: Dockerfile
    image: viewhub-youtube/chat:2.0
    container_name: viewhub-youtube-chat
    restart: unless-stopped
    ports:
      - "8085:8085"
    environment:
      NACOS_SERVER: nacos:8848
      NACOS_NAMESPACE: ${NACOS_NAMESPACE:-dev}
      DB_PASSWORD: ${DB_PASSWORD}
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
      rabbitmq:
        condition: service_healthy
      nacos:
        condition: service_started
    networks:
      - viewhub-youtube-net

volumes:
  postgres_data:
  redis_data:
  rabbitmq_data:
  nacos_data:
  nacos_logs:

networks:
  viewhub-youtube-net:
    driver: bridge
```

### 4.2 Dockerfile 模板

每个微服务使用相同的 Dockerfile 模板：

```dockerfile
# 多阶段构建
FROM eclipse-temurin:17-jdk AS builder
WORKDIR /build
COPY pom.xml .
COPY src ./src
RUN ./mvnw clean package -DskipTests

FROM eclipse-temurin:17-jre
WORKDIR /app

# 时区设置
RUN ln -snf /usr/share/zoneinfo/Asia/Shanghai /etc/localtime && \
    echo "Asia/Shanghai" > /etc/timezone

COPY --from=builder /build/target/*.jar app.jar

EXPOSE 8080

ENV JAVA_OPTS="-Xms256m -Xmx512m -XX:+UseG1GC"

ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD wget -q --spider http://localhost:8080/actuator/health || exit 1
```

### 4.3 常用命令

```bash
# 启动所有服务
docker compose up -d

# 启动指定服务
docker compose up -d postgres redis nacos

# 查看服务状态
docker compose ps

# 查看日志
docker compose logs -f gateway
docker compose logs -f --tail=100 account

# 重启服务
docker compose restart gateway

# 停止所有服务
docker compose down

# 停止并清理数据卷（谨慎使用）
docker compose down -v

# 扩容某个服务（如 gateway 启动 3 个实例）
docker compose up -d --scale gateway=3
```

### 4.4 镜像构建

```bash
# 构建所有服务的镜像
mvn clean package -DskipTests
docker compose build

# 构建单个服务
docker build -t viewhub-youtube/account:2.0 ./viewhub-youtube-account

# 查看镜像
docker images | grep viewhub-youtube
```

---

## 5. 生产环境部署

### 5.1 阿里云 ECS 部署

#### 5.1.1 服务器清单

| 服务器          | 配置                  | 公网 IP     | 用途        |
| ------------ | ------------------- | --------- | --------- |
| ecs-app-01   | 4 核 8G 100GB SSD    | 1.2.3.4   | 应用服务（多容器） |
| ecs-app-02   | 4 核 8G 100GB SSD    | 1.2.3.5   | 应用服务（多容器） |
| ecs-db       | 4 核 16G 500GB SSD   | 内网        | PostgreSQL |
| ecs-cache    | 4 核 8G              | 内网        | Redis      |
| ecs-mq       | 4 核 8G              | 内网        | RabbitMQ   |

#### 5.1.2 安全组规则

```
入方向：
- 80/443  → 0.0.0.0/0   （Web 访问）
- 22      → 公司 IP      （SSH）
- 8080    → 仅 SLB       （网关）

出方向：全部允许
```

#### 5.1.3 部署流程

```bash
# 1. SSH 登录应用服务器
ssh root@1.2.3.4

# 2. 安装 Docker
curl -fsSL https://get.docker.com | bash
systemctl enable docker
systemctl start docker

# 3. 安装 Docker Compose
curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

# 4. 拉取代码
git clone <repository-url> /opt/viewhub-youtube
cd /opt/viewhub-youtube/viewhub-youtube-backend

# 5. 配置环境变量
cp .env.example .env
vim .env  # 修改密码等

# 6. 启动
docker compose up -d

# 7. 配置 Nginx 反向代理
# /etc/nginx/sites-available/viewhub-youtube.conf
```

#### 5.1.4 Nginx 配置

```nginx
upstream viewhub_youtube_gateway {
    server 127.0.0.1:8080;
    keepalive 32;
}

server {
    listen 80;
    server_name viewhub.example.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name viewhub.example.com;

    ssl_certificate /etc/nginx/ssl/viewhub-youtube.crt;
    ssl_certificate_key /etc/nginx/ssl/viewhub-youtube.key;

    # 静态资源
    location /static/ {
        alias /opt/viewhub-youtube/frontend/dist/;
        expires 30d;
        access_log off;
    }

    # API
    location /api/ {
        proxy_pass http://viewhub_youtube_gateway;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
    }

    # WebSocket
    location /ws/ {
        proxy_pass http://viewhub_youtube_gateway;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_read_timeout 86400;
    }
}
```

### 5.2 Kubernetes 部署（可选）

适用于日活 50 万+ 的规模。本文档不展开，可参考 Helm Chart。

---

## 6. 监控与日志

### 6.1 Prometheus + Grafana

#### 6.1.1 docker-compose 添加监控

```yaml
  prometheus:
    image: prom/prometheus:latest
    container_name: viewhub-youtube-prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./monitoring/prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus_data:/prometheus
    networks:
      - viewhub-youtube-net

  grafana:
    image: grafana/grafana:latest
    container_name: viewhub-youtube-grafana
    ports:
      - "3000:3000"
    environment:
      GF_SECURITY_ADMIN_PASSWORD: ${GRAFANA_PASSWORD}
    volumes:
      - grafana_data:/var/lib/grafana
    networks:
      - viewhub-youtube-net
```

#### 6.1.2 prometheus.yml

```yaml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'viewhub-youtube-gateway'
    static_configs:
      - targets: ['gateway:8080']
    metrics_path: /actuator/prometheus

  - job_name: 'viewhub-youtube-account'
    static_configs:
      - targets: ['account:8081']
    metrics_path: /actuator/prometheus

  - job_name: 'viewhub-youtube-video'
    static_configs:
      - targets: ['video:8082']
    metrics_path: /actuator/prometheus

  - job_name: 'viewhub-youtube-social'
    static_configs:
      - targets: ['social:8083']
    metrics_path: /actuator/prometheus

  - job_name: 'viewhub-youtube-search'
    static_configs:
      - targets: ['search:8084']
    metrics_path: /actuator/prometheus

  - job_name: 'viewhub-youtube-chat'
    static_configs:
      - targets: ['chat:8085']
    metrics_path: /actuator/prometheus
```

### 6.2 ELK 日志收集

```yaml
  elasticsearch:
    image: elasticsearch:8.11.0
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
    volumes:
      - es_data:/usr/share/elasticsearch/data
    networks:
      - viewhub-youtube-net

  kibana:
    image: kibana:8.11.0
    ports:
      - "5601:5601"
    depends_on:
      - elasticsearch
    networks:
      - viewhub-youtube-net
```

### 6.3 Zipkin 链路追踪

```yaml
  zipkin:
    image: openzipkin/zipkin:latest
    ports:
      - "9411:9411"
    networks:
      - viewhub-youtube-net
```

各服务配置：

```yaml
management:
  tracing:
    sampling:
      probability: 1.0
  zipkin:
    tracing:
      endpoint: http://zipkin:9411/api/v2/spans
```

---

## 7. 故障排查

### 7.1 常见问题

#### Q1：服务启动后无法注册到 Nacos

**排查步骤**：
1. 检查 Nacos 是否启动：`docker compose ps nacos`
2. 检查网络：`docker compose exec account ping nacos`
3. 查看 Nacos 控制台：http://localhost:8848/nacos
4. 检查服务日志：`docker compose logs account`

#### Q2：跨服务调用失败

**排查步骤**：
1. 检查服务列表：`curl http://nacos:8848/nacos/v1/ns/instance/list?serviceName=account-service`
2. 检查 Feign 日志：开启 `feign.client.config.default.loggerLevel=FULL`
3. 检查下游服务健康状态：`curl http://account:8081/actuator/health`

#### Q3：数据库连接失败

**排查步骤**：
1. 检查 PostgreSQL 状态：`docker compose exec postgres pg_isready`
2. 检查 Schema 是否存在：`docker compose exec postgres psql -U viewhub_app -d viewhub_youtube -c "\dn"`
3. 检查 Flyway 日志：`docker compose logs account | grep -i flyway`

### 7.2 健康检查端点

每个服务都暴露 `/actuator/health`：

```bash
# 检查单个服务
curl http://localhost:8081/actuator/health

# 返回示例
{
  "status": "UP",
  "components": {
    "db": { "status": "UP" },
    "redis": { "status": "UP" },
    "rabbit": { "status": "UP" },
    "nacosDiscovery": { "status": "UP" }
  }
}
```

### 7.3 日志查看

```bash
# 查看服务日志
docker compose logs -f account

# 查看最近 100 行
docker compose logs --tail=100 account

# 按时间过滤
docker compose logs --since 30m account

# 进入容器调试
docker compose exec account sh
```

---

## 附录 A：环境变量清单

| 变量名                | 默认值                       | 说明                |
| ------------------ | ------------------------- | ----------------- |
| `DB_PASSWORD`      | -                         | PostgreSQL 密码     |
| `RABBITMQ_PASSWORD`| -                         | RabbitMQ 密码       |
| `NACOS_NAMESPACE`  | dev                       | Nacos 命名空间         |
| `OSS_ACCESS_KEY`   | -                         | 阿里云 OSS AccessKey |
| `OSS_SECRET_KEY`   | -                         | 阿里云 OSS SecretKey |
| `OSS_BUCKET`       | viewhub-youtube-videos    | OSS Bucket 名称    |
| `JWT_SECRET`       | -                         | JWT 签名密钥          |
| `GRAFANA_PASSWORD` | admin                     | Grafana 管理员密码     |

---

## 附录 B：常用命令速查

```bash
# 构建
mvn clean package -DskipTests
docker compose build

# 启动
docker compose up -d

# 查看
docker compose ps
docker compose logs -f [service]

# 停止
docker compose stop [service]
docker compose down

# 清理
docker compose down -v
docker system prune -a

# 数据库
docker compose exec postgres psql -U viewhub_app -d viewhub_youtube
docker compose exec postgres pg_dump -U viewhub_app viewhub_youtube > backup.sql

# Redis
docker compose exec redis redis-cli
docker compose exec redis redis-cli FLUSHDB

# RabbitMQ
docker compose exec rabbitmq rabbitmqctl list_queues
```

---

**文档结束** | **ViewHub 技术组** | **2026-07**