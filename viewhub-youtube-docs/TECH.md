# ViewHub 视频平台 - 技术方案文档（TECH）

> **文档版本**：v2.0
> **创建日期**：2026-07
> **文档状态**：正式版
> **定位**：基于微服务架构，可支撑 10 万日活用户

---

## 目录

1. [项目概述](#1-项目概述)
2. [技术选型](#2-技术选型)
3. [微服务架构](#3-微服务架构)
4. [服务拆分](#4-服务拆分)
5. [数据架构](#5-数据架构)
6. [基础设施](#6-基础设施)
7. [部署架构](#7-部署架构)
8. [安全设计](#8-安全设计)
9. [性能策略](#9-性能策略)
10. [可观测性](#10-可观测性)
11. [开发规范](#11-开发规范)
12. [成本估算](#12-成本估算)

---

## 1. 项目概述

### 1.1 一句话描述

> **ViewHub** 是一个面向全球用户的视频分享与创作平台，基于前后端分离的微服务架构，支持视频上传、播放、评论、弹幕、私信等核心功能。

### 1.2 架构定位

| 维度   | 定位                    |
| ---- | --------------------- |
| 应用架构 | 前后端分离 + 微服务 + API 网关 |
| 用户量级 | MVP 支撑 10 万日活，可水平扩展   |
| 团队规模 | MVP 2-3 人，支持 10 人团队协作 |
| 部署方式 | 容器化，Docker Compose / K8s |
| 交付周期 | 2-3 月内上线 MVP          |

### 1.3 架构原则

| 原则       | 说明                   |
| -------- | -------------------- |
| **简单优先** | MVP 用微服务架构，按业务域拆分   |
| **数据安全** | 用户密码、视频版权、私信内容加密存储   |
| **可观测性** | 所有服务有日志、指标、链路追踪、告警   |
| **成本可控** | MVP 阶段月成本控制在 500 元以内 |
| **故障容错** | 核心服务熔断降级，搜索/聊天可选降级  |

---

## 2. 技术选型

### 2.1 技术栈一览

| 层         | 技术                       | 版本      | 选型理由                                  |
| --------- | ------------------------ | ------- | ------------------------------------- |
| 前端框架      | Vue 3                    | 3.4+    | 国内主流、TypeScript 支持好、生态成熟              |
| UI 库      | Element Plus             | 2.8+    | 对标 Element UI、社区活跃                    |
| 播放器       | ArtPlayer                | 5.x     | 轻量、弹幕插件、HLS 支持                        |
| 状态管理      | Pinia                    | 2.x     | Vue 3 官方推荐、TypeScript 友好              |
| HTTP 客户端  | Axios                    | 1.x     | 拦截器、取消请求、上传进度                         |
| 后端框架      | **Spring Boot 3**        | 3.3+    | 企业级首选、Java 生态最成熟                      |
| ORM       | MyBatis-Plus             | 3.5+    | 国内主流、灵活、代码生成器                         |
| 数据库       | **PostgreSQL 16**        | 16      | JSONB、pgvector、全文搜索                     |
| 缓存        | **Redis 7**              | 7       | 性能高、支持复杂数据结构                          |
| 消息队列      | **RabbitMQ**             | 3.13+   | 可靠投递、死信队列、延迟消息                        |
| 服务注册/配置中心 | **Nacos 2**              | 2.2+    | 服务发现 + 配置中心一体化                         |
| API 网关    | **Spring Cloud Gateway** | 4.x     | 响应式网关、性能高、Spring 生态                   |
| 服务调用      | **OpenFeign**            | 4.x     | 声明式 HTTP 调用、集成 Ribbon 负载均衡             |
| 熔断降级      | **Resilience4j**         | 2.x     | 轻量、Spring Cloud 集成                    |
| 链路追踪      | Micrometer + Zipkin     | -       | 分布式追踪、延迟分析                            |
| 对象存储      | 阿里云 OSS                  | -       | 国内 CDN 覆盖好、成本低                        |
| 容器编排      | Docker + Docker Compose  | -       | 本地开发、生产环境统一                           |
| 监控        | **Prometheus + Grafana** | -       | 业界标准、开源免费                             |
| 日志        | ELK（Elasticsearch）       | 8.x     | 日志聚合、检索                               |

### 2.2 技术选型详解

#### 2.2.1 为什么用微服务？

| 对比项   | 单体           | 微服务          |
| ----- | ------------ | ------------ |
| 部署    | 单次部署全量       | 独立服务独立部署     |
| 扩展    | 整体扩缩容        | 按服务扩缩容       |
| 故障隔离  | 一挂全挂         | 故障范围可控       |
| 团队协作  | 改一处全量回归      | 按服务归属清晰      |
| 适用阶段  | MVP 早期       | MVP 后期 / 增长期 |
| 复杂度   | 低            | 高            |

**结论**：MVP 阶段后期（业务跑通后）采用微服务架构，按业务域拆分，Gateway 统一入口。

#### 2.2.2 为什么选 Spring Cloud Gateway？

| 对比项      | Spring Cloud Gateway | Zuul 1.x | Nginx + Lua |
| ------- | -------------------- | -------- | ----------- |
| 性能       | ⭐⭐⭐⭐⭐（基于 Netty）      | ⭐⭐⭐      | ⭐⭐⭐⭐⭐       |
| 动态路由     | ⭐⭐⭐⭐⭐                | ⭐⭐⭐      | ⭐⭐          |
| 集成生态     | ⭐⭐⭐⭐⭐                | ⭐⭐⭐⭐     | ⭐⭐          |
| 限流熔断     | ⭐⭐⭐⭐⭐                | ⭐⭐       | ⭐⭐⭐         |
| 学习成本     | ⭐⭐⭐⭐                  | ⭐⭐⭐⭐     | ⭐⭐          |

**结论**：Spring Cloud Gateway 是 Spring Cloud 官方推荐的网关组件，集成 Nacos 简单，性能优秀。

#### 2.2.3 为什么选 Nacos？

| 对比项    | Nacos       | Eureka   | Consul    | Zookeeper |
| ----- | ----------- | -------- | --------- | --------- |
| 一致性协议  | AP/CP 可切换   | AP       | CP        | CP        |
| 配置中心   | ✅ 内置        | ❌        | ✅ KV      | ❌         |
| 部署复杂度  | ⭐⭐⭐⭐        | ⭐⭐⭐⭐⭐   | ⭐⭐⭐      | ⭐⭐⭐      |
| 社区活跃度  | ⭐⭐⭐⭐⭐       | ⭐⭐⭐     | ⭐⭐⭐      | ⭐⭐       |
| 国内生态   | ⭐⭐⭐⭐⭐       | ⭐⭐⭐     | ⭐⭐       | ⭐⭐       |

**结论**：Nacos 同时提供服务发现和配置中心，国内生态最好，部署简单，Spring Cloud Alibaba 集成完善。

---

## 3. 微服务架构

### 3.1 整体架构图

```
┌─────────────────────────────────────────────────────────────┐
│                       客户端                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Web 端       │  │  移动端      │  │  Admin 后台  │      │
│  │  Vue 3 + TS  │  │  后续开发    │  │  Vue 3      │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
│         │ HTTP/HTTPS      │ HTTP/HTTPS      │ HTTP/HTTPS │
└─────────┼──────────────────┼──────────────────┼─────────────┘
          │                  │                  │
┌─────────▼──────────────────▼──────────────────▼─────────────┐
│              CDN / 负载均衡（Nginx）                           │
│      反向代理、SSL 终结、静态资源加速                              │
└─────────┬────────────────────────────────────────────────────┘
          │
┌─────────▼────────────────────────────────────────────────────┐
│              API 网关层（Spring Cloud Gateway）                │
│   ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│   │  路由     │  │  鉴权    │  │  限流    │  │  跨域   │    │
│   │  Routes  │  │  Auth    │  │  Limit   │  │  CORS   │    │
│   └──────────┘  └──────────┘  └──────────┘  └──────────┘    │
└─────────┬────────────────────────────────────────────────────┘
          │
          │  服务注册与发现（Nacos）
          │
┌─────────▼────────────────────────────────────────────────────┐
│                    微服务层（6 个服务）                          │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │  account     │  │  video       │  │  social      │        │
│  │  账户服务     │  │  视频服务     │  │  社交服务    │        │
│  │  :8081       │  │  :8082       │  │  :8083       │        │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │  search      │  │  chat        │  │  （管理端     │        │
│  │  搜索服务     │  │  私信服务     │  │   嵌入各服务）│        │
│  │  :8084       │  │  :8085       │  │              │        │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
└─────────┬────────────────────────────────────────────────────┘
          │
┌─────────▼────────────────────────────────────────────────────┐
│                    基础设施层                                   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │  Nacos   │  │  Redis   │  │  RabbitMQ│  │  ELK     │    │
│  │  注册+配置│  │  缓存     │  │  消息     │  │  日志     │    │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘    │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                  │
│  │  Postgres│  │  Zipkin  │  │  OSS     │                  │
│  │  16      │  │  链路追踪  │  │  对象存储  │                  │
│  └──────────┘  └──────────┘  └──────────┘                  │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 架构分层说明

| 层       | 职责         | 技术                            |
| ------- | ---------- | ----------------------------- |
| **客户端层** | 用户交互界面     | Vue 3、Element Plus、ArtPlayer |
| **接入层**  | 反向代理、SSL 终结 | Nginx                         |
| **网关层**  | 路由、鉴权、限流、跨域 | Spring Cloud Gateway          |
| **服务层**  | 业务逻辑实现     | Spring Boot 3 微服务             |
| **基础设施层** | 注册中心、消息、缓存 | Nacos、Redis、RabbitMQ、ELK    |
| **存储层**  | 数据持久化、文件存储 | PostgreSQL 16、阿里云 OSS        |

### 3.3 关键流程：用户请求链路

```
1. 用户登录
   浏览器 → Nginx → Gateway → account-service
                                    ↓
                                Redis (写 Session)

2. 用户观看视频
   浏览器 → Nginx → Gateway → video-service (查询视频信息)
                       ↓
                   social-service (查询评论)
                       ↓
                   search-service (查询相关推荐)

3. 管理员审核视频
   Admin → Nginx → Gateway (校验管理员 Token)
                  ↓
              video-service (审核接口)
                  ↓
              发送消息通知 → social-service (异步)
```

---

## 4. 服务拆分

### 4.1 服务总览

| 服务名             | 端口    | 职责                          | 数据表数 | 接口数 |
| --------------- | ----- | --------------------------- | ---- | --- |
| **gateway**     | 8080  | 路由、鉴权、限流、跨域                | 无    | -   |
| **account**     | 8081  | 账户登录、注册、Session、密码重置        | 2    | 7   |
| **video**       | 8082  | 视频上传、播放、搜索（基础）、分类、弹幕、管理端视频  | 4    | 30+ |
| **social**      | 8083  | 评论、点赞、关注、私信会话、历史、系统消息      | 6    | 30+ |
| **search**      | 8084  | 全文搜索、相关推荐、热门榜单             | 0（读库） | 3   |
| **chat**        | 8085  | 私信 WebSocket、消息推送、在线状态      | 2    | 6   |

**注意**：管理端接口**不单独成服务**，而是嵌入到对应的业务服务中（按业务归属）。

### 4.2 服务职责详情

#### 4.2.1 account-service（账户服务）

| 项目      | 内容                          |
| ------- | --------------------------- |
| 职责      | 用户登录、注册、邮箱验证、密码重置、Session 管理 |
| 核心接口    | `/api/account/login`、`/api/account/register`、`/api/account/autoLogin` |
| 数据表     | `users`、`sys_settings`        |
| 外部依赖    | Redis（Session 存储）            |
| 调用方     | 所有服务（通过 Feign 查询用户信息）        |

#### 4.2.2 video-service（视频服务）

| 项目      | 内容                                                |
| ------- | ------------------------------------------------- |
| 职责      | 视频上传、播放、搜索（基础）、分类管理、弹幕加载、**视频审核**、**视频推荐设置** |
| 核心接口    | `/api/video/**`、`/api/file/**`、`/api/category/**` |
| 数据表     | `videos`、`video_parts`、`categories`、`danmaku`   |
| 外部依赖    | OSS（视频文件）、RabbitMQ（弹幕异步持久化）                    |
| 调用方     | social-service（查询视频信息）、admin（嵌入的视频管理接口）          |

#### 4.2.3 social-service（社交服务）

| 项目      | 内容                                                                 |
| ------- | ------------------------------------------------------------------ |
| 职责      | 评论、点赞/投币/收藏、关注/粉丝、播放历史、系统消息、**用户行为管理（管理端）**                 |
| 核心接口    | `/api/comment/**`、`/api/userAction/**`、`/api/uhome/**`、`/api/message/**` |
| 数据表     | `comments`、`user_actions`、`focus`、`collections`、`play_history`、`user_messages` |
| 外部依赖    | Redis（用户行为计数缓存）、RabbitMQ（消息异步通知）                              |
| 调用方     | account-service（查询用户信息）、video-service（查询视频信息）                   |

#### 4.2.4 search-service（搜索服务）

| 项目      | 内容                            |
| ------- | ----------------------------- |
| 职责      | 全文搜索、相关推荐、热门榜单、热搜词          |
| 核心接口    | `/api/search/**`（聚合 search 子集） |
| 数据表     | 无（只读访问 PostgreSQL 索引）         |
| 外部依赖    | PostgreSQL（ParadeDB BM25 索引）  |
| 调用方     | 各业务服务（异步同步搜索索引）              |

**为什么独立**：搜索是 CPU 密集型，需要独立扩缩容，技术栈可能引入 Elasticsearch 或 pgvector。

#### 4.2.5 chat-service（私信服务）

| 项目      | 内容                          |
| ------- | --------------------------- |
| 职责      | 私信会话、私信消息、WebSocket 实时通信    |
| 核心接口    | `/api/chat/**`（REST + WS）   |
| 数据表     | `chat_sessions`、`chat_messages` |
| 外部依赖    | Redis（在线状态、消息缓存）、RabbitMQ（消息分发） |
| 调用方     | account-service（校验参与者身份）     |

**为什么独立**：WebSocket 长连接资源特征和普通 HTTP 不同，需要独立部署。

### 4.3 管理端设计

#### 4.3.1 设计原则

**管理端接口嵌入业务服务，不单独成服务**：

```
video-service/
├── controller/
│   ├── VideoController           ← /api/video/** （用户端）
│   ├── FileController            ← /api/file/** （用户上传）
│   ├── AdminVideoController      ← /api/admin/video/** （管理端）
│   ├── AdminDanmuController      ← /api/admin/danmu/**
│   └── AdminCategoryController   ← /api/admin/category/**
├── interceptor/
│   ├── UserAuthInterceptor       ← 校验用户登录态
│   └── AdminAuthInterceptor      ← 校验管理员权限
```

**理由**：
- 视频审核 = 修改 videos.status，属于视频生命周期管理
- 用户管理 = 修改 users.status，属于账户管理
- 评论/弹幕管理 = 修改 comments/danmaku 状态

#### 4.3.2 Gateway 路由配置

```yaml
spring:
  cloud:
    gateway:
      routes:
        # 账户服务（含管理端账户接口）
        - id: account-service
          uri: lb://account-service
          predicates:
            - Path=/api/account/**,/api/admin/account/**,/api/sysSetting/**
        
        # 视频服务（含管理端视频接口）
        - id: video-service
          uri: lb://video-service
          predicates:
            - Path=/api/video/**,/api/file/**,/api/category/**,/api/admin/video/**,/api/admin/category/**
        
        # 社交服务（含管理端社交接口）
        - id: social-service
          uri: lb://social-service
          predicates:
            - Path=/api/comment/**,/api/userAction/**,/api/uhome/**,/api/ucenter/**,/api/history/**,/api/message/**,/api/admin/comment/**,/api/admin/user/**
        
        # 搜索服务
        - id: search-service
          uri: lb://search-service
          predicates:
            - Path=/api/search/**
        
        # 私信服务
        - id: chat-service
          uri: lb://chat-service
          predicates:
            - Path=/api/chat/**
```

#### 4.3.3 管理员鉴权流程

```
1. 管理员登录
   Admin → Gateway → account-service (/api/account/adminLogin)
                       ↓
                   Redis (写 Admin Session, key 加 admin 前缀)

2. 管理员访问管理接口
   Admin → Gateway
           ↓
       校验 X-Admin-Token
           ↓
       注入 Header (X-Admin-User-Id, X-Admin-Role)
           ↓
       转发到对应业务服务
           ↓
       业务服务 AdminAuthInterceptor 校验 Header
```

### 4.4 服务间调用关系

```
gateway → account (鉴权)
gateway → video
gateway → social
gateway → search
gateway → chat

video → account (Feign: 查询用户信息)
social → account (Feign: 查询用户信息)
social → video (Feign: 查询视频信息)
chat → account (Feign: 校验参与者身份)

search → video (Feign: 索引同步)
search → social (Feign: 索引同步)
```

### 4.5 Maven 多模块结构

```
viewhub-youtube-backend/                  ← 父 POM
├── pom.xml                               ← 父 POM（dependencyManagement）
│
├── viewhub-youtube-gateway/              ← 网关服务
│   ├── pom.xml
│   └── src/main/java/com/viewhub/youtube/gateway/
│       ├── GatewayApplication.java
│       ├── filter/
│       │   ├── AuthFilter.java
│       │   └── RateLimitFilter.java
│       └── config/
│           ├── RouteConfig.java
│           └── CorsConfig.java
│
├── viewhub-youtube-account/              ← 账户服务
│   ├── pom.xml
│   └── src/main/java/com/viewhub/youtube/account/
│       ├── AccountApplication.java
│       ├── controller/
│       │   ├── AccountController.java
│       │   └── AdminAccountController.java
│       ├── service/
│       ├── mapper/
│       ├── entity/
│       └── feign/
│           └── AccountFeignClient.java   ← 提供给其他服务调用
│
├── viewhub-youtube-video/                ← 视频服务
│   ├── pom.xml
│   └── src/main/java/com/viewhub/youtube/video/
│       ├── VideoApplication.java
│       ├── controller/
│       ├── service/
│       ├── mapper/
│       ├── entity/
│       └── feign/
│           └── VideoFeignClient.java
│
├── viewhub-youtube-social/               ← 社交服务
│   ├── pom.xml
│   └── src/main/java/com/viewhub/youtube/social/
│       ├── SocialApplication.java
│       ├── controller/
│       │   ├── CommentController.java
│       │   ├── UserActionController.java
│       │   ├── UHomeController.java
│       │   ├── UCenterController.java
│       │   ├── HistoryController.java
│       │   ├── MessageController.java
│       │   └── AdminUserController.java
│       ├── service/
│       ├── mapper/
│       ├── entity/
│       └── feign/
│
├── viewhub-youtube-search/               ← 搜索服务
│   ├── pom.xml
│   └── src/main/java/com/viewhub/youtube/search/
│       ├── SearchApplication.java
│       ├── controller/
│       │   └── SearchController.java
│       ├── service/
│       └── feign/
│           ├── VideoFeignClient.java     ← 调用 video-service
│           └── SocialFeignClient.java    ← 调用 social-service
│
└── viewhub-youtube-chat/                 ← 私信服务
    ├── pom.xml
    └── src/main/java/com/viewhub/youtube/chat/
        ├── ChatApplication.java
        ├── controller/
        │   └── ChatController.java
        ├── websocket/
        │   └── ChatWebSocketHandler.java
        ├── service/
        ├── mapper/
        └── entity/
```

---

## 5. 数据架构

### 5.1 数据库策略

#### MVP 阶段：单库多 Schema

```
PostgreSQL 16 (单实例)
├── account_schema      ← account-service 拥有
│   ├── users
│   └── sys_settings
│
├── video_schema        ← video-service 拥有
│   ├── videos
│   ├── video_parts
│   ├── categories
│   └── danmaku
│
├── social_schema       ← social-service 拥有
│   ├── comments
│   ├── user_actions
│   ├── focus
│   ├── collections
│   ├── play_history
│   └── user_messages
│
└── chat_schema         ← chat-service 拥有
    ├── chat_sessions
    └── chat_messages
```

**理由**：
- 初期减少运维成本，单库部署简单
- 通过 Schema 隔离数据归属
- 后期按需拆库（每个服务一个独立数据库）

#### 增长期：独立数据库

```
- account_db      ← account-service
- video_db        ← video-service
- social_db       ← social-service
- chat_db         ← chat-service
- search_db       ← search-service（可选，独立索引库）
```

### 5.2 核心数据表（16 张）

| Schema        | 表名                  | 说明          | 数据归属       |
| ------------- | ------------------- | ----------- | ---------- |
| account       | users               | 用户          | account    |
| account       | sys_settings        | 系统配置        | account    |
| video         | categories          | 分类          | video      |
| video         | videos              | 视频          | video      |
| video         | video_parts         | 视频分P        | video      |
| video         | danmaku             | 弹幕          | video      |
| social        | comments            | 评论          | social     |
| social        | user_actions        | 用户行为        | social     |
| social        | focus               | 关注          | social     |
| social        | collections         | 收藏          | social     |
| social        | play_history        | 播放历史        | social     |
| social        | user_messages       | 系统消息        | social     |
| chat          | chat_sessions       | 私信会话        | chat       |
| chat          | chat_messages       | 私信消息        | chat       |
| social        | video_series        | 视频系列        | social     |
| social        | video_series_rel    | 视频系列关系      | social     |

### 5.3 Redis 缓存设计

| Key                       | 用途           | TTL      | 数据结构  |
| ------------------------- | ------------ | -------- | ----- |
| `session:{token}`         | 用户会话         | 24h      | String |
| `admin:session:{token}`   | 管理员会话        | 24h      | String |
| `email:code:{email}`      | 邮箱验证码        | 10min    | String |
| `login:attempts:{ip}`     | 登录限流         | 15min    | Counter |
| `video:{id}`              | 视频详情缓存       | 30min    | String |
| `user:{id}`               | 用户信息缓存       | 60min    | String |
| `hot:video`               | 热门视频 Top 100 | 5min     | ZSet   |
| `msg:unread:{uid}`        | 未读消息数        | 持久       | Int    |
| `search:hot`              | 热搜词 Top 10   | 10min    | List   |
| `chat:online:{uid}`       | 用户在线状态       | 30s 续期  | String |

### 5.4 数据库迁移（Flyway）

每个服务独立的 Flyway 迁移脚本：

```
viewhub-youtube-account/src/main/resources/db/migration/
├── V1__users_and_settings.sql
├── V2__add_admin_role.sql
└── V3__add_user_status.sql

viewhub-youtube-video/src/main/resources/db/migration/
├── V1__videos_and_categories.sql
├── V2__video_parts.sql
└── V3__danmaku.sql

viewhub-youtube-social/src/main/resources/db/migration/
├── V1__comments_and_actions.sql
├── V2__social_relations.sql
└── V3__messages.sql

viewhub-youtube-chat/src/main/resources/db/migration/
└── V1__chat_tables.sql
```

---

## 6. 基础设施

### 6.1 Nacos（服务注册 + 配置中心）

| 项目    | 配置                       |
| ----- | ------------------------ |
| 部署方式  | Docker Compose（单机）/ 集群     |
| 端口    | 8848（HTTP）、9848（gRPC）     |
| 数据持久化 | 内嵌 Derby（开发）/ MySQL（生产）  |
| 命名空间  | `dev`、`staging`、`prod`   |

#### 服务注册配置（application.yml）

```yaml
spring:
  application:
    name: account-service
  cloud:
    nacos:
      discovery:
        server-addr: ${NACOS_SERVER:localhost:8848}
        namespace: ${NACOS_NAMESPACE:dev}
      config:
        server-addr: ${NACOS_SERVER:localhost:8848}
        namespace: ${NACOS_NAMESPACE:dev}
        file-extension: yaml
```

#### 配置中心使用

```yaml
# Nacos 中存储的配置
# Data ID: account-service.yaml
# Group: DEFAULT_GROUP

server:
  port: 8081

spring:
  datasource:
    url: jdbc:postgresql://postgres:5432/viewhub_youtube?currentSchema=account_schema
    username: viewhub_app
    password: ${DB_PASSWORD}

# 业务配置
viewhub:
  session:
    expire-hours: 24
  login:
    max-attempts: 5
    block-minutes: 15
```

### 6.2 OpenFeign（服务间调用）

#### 声明式 Feign Client

```java
@FeignClient(name = "account-service", path = "/api/account")
public interface AccountFeignClient {
    @GetMapping("/getUserInfo")
    ResponseVO<UserDTO> getUserInfo(@RequestParam("userId") String userId);
}
```

#### 使用示例

```java
@Service
public class VideoService {
    @Autowired
    private AccountFeignClient accountFeignClient;

    public VideoDetailVO getVideoDetail(String videoId, String currentUserId) {
        // 查询视频
        Video video = videoMapper.selectById(videoId);
        
        // Feign 调用 account-service 获取上传者信息
        ResponseVO<UserDTO> userResp = accountFeignClient.getUserInfo(video.getUserId());
        UserDTO uploader = userResp.getData();
        
        // 拼装返回
        return VideoDetailVO.builder()
            .video(video)
            .uploader(uploader)
            .build();
    }
}
```

### 6.3 Sentinel / Resilience4j（熔断降级）

#### Feign 集成 Resilience4j

```java
@FeignClient(name = "account-service", fallbackFactory = AccountFeignFallbackFactory.class)
public interface AccountFeignClient {
    @GetMapping("/getUserInfo")
    @CircuitBreaker(name = "account-service", fallbackMethod = "getUserInfoFallback")
    ResponseVO<UserDTO> getUserInfo(@RequestParam("userId") String userId);
    
    default ResponseVO<UserDTO> getUserInfoFallback(String userId, Throwable t) {
        // 降级：返回默认用户信息
        log.warn("调用 account-service 失败, userId={}, err={}", userId, t.getMessage());
        return ResponseVO.success(UserDTO.defaultUser(userId));
    }
}
```

### 6.4 RabbitMQ（消息队列）

#### 消息设计

| Exchange              | Routing Key             | 消费方         | 用途              |
| --------------------- | ----------------------- | ----------- | --------------- |
| `viewhub.events`      | `video.audit.passed`    | social      | 视频审核通过，发送系统消息    |
| `viewhub.events`      | `video.audit.rejected`  | social      | 视频审核驳回，发送系统消息    |
| `viewhub.events`      | `comment.created`       | social      | 评论创建，发送系统消息     |
| `viewhub.events`      | `user.focused`          | social      | 用户被关注，发送系统消息    |
| `viewhub.events`      | `danmu.created`         | video       | 弹幕异步持久化         |
| `viewhub.events`      | `chat.message`          | chat        | 私信消息分发          |
| `viewhub.search.sync` | `video.upsert`          | search      | 视频索引同步          |
| `viewhub.search.sync` | `video.delete`          | search      | 视频索引删除          |

#### 生产者示例（video-service）

```java
@Component
public class VideoEventPublisher {
    @Autowired
    private RabbitTemplate rabbitTemplate;
    
    public void publishAuditPassed(Video video) {
        VideoAuditEvent event = new VideoAuditEvent(video.getVideoId(), video.getUserId(), "通过");
        rabbitTemplate.convertAndSend("viewhub.events", "video.audit.passed", event);
    }
}
```

#### 消费者示例（social-service）

```java
@Component
@RabbitListener(queues = "social.video.audit.passed")
public class VideoAuditPassedListener {
    @Autowired
    private UserMessageService userMessageService;
    
    @RabbitHandler
    public void handle(VideoAuditEvent event) {
        userMessageService.sendSystemMessage(
            event.getUserId(),
            "您的视频《" + event.getVideoName() + "》已通过审核"
        );
    }
}
```

---

## 7. 部署架构

### 7.1 Docker Compose 编排

#### 7.1.1 完整 docker-compose.yml

```yaml
version: '3.8'

services:
  # ========== 基础设施 ==========
  postgres:
    image: postgres:16
    container_name: viewhub-youtube-postgres
    environment:
      POSTGRES_DB: viewhub_youtube
      POSTGRES_USER: viewhub_app
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./init-scripts:/docker-entrypoint-initdb.d
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U viewhub_app"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7
    container_name: viewhub-youtube-redis
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  rabbitmq:
    image: rabbitmq:3-management
    container_name: viewhub-youtube-rabbitmq
    ports:
      - "5672:5672"
      - "15672:15672"
    environment:
      RABBITMQ_DEFAULT_USER: viewhub
      RABBITMQ_DEFAULT_PASS: ${RABBITMQ_PASSWORD}
    volumes:
      - rabbitmq_data:/var/lib/rabbitmq
    healthcheck:
      test: ["CMD", "rabbitmq-diagnostics", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  nacos:
    image: nacos/nacos-server:v2.2.3
    container_name: viewhub-youtube-nacos
    ports:
      - "8848:8848"
      - "9848:9848"
    environment:
      MODE: standalone
      JVM_XMS: 512m
      JVM_XMX: 512m
    volumes:
      - nacos_data:/home/nacos/data

  # ========== 微服务 ==========
  gateway:
    build: ./viewhub-youtube-gateway
    container_name: viewhub-youtube-gateway
    ports:
      - "8080:8080"
    environment:
      NACOS_SERVER: nacos:8848
      NACOS_NAMESPACE: dev
    depends_on:
      - nacos
      - postgres
      - redis
    restart: unless-stopped

  account:
    build: ./viewhub-youtube-account
    container_name: viewhub-youtube-account
    ports:
      - "8081:8081"
    environment:
      NACOS_SERVER: nacos:8848
      NACOS_NAMESPACE: dev
      DB_PASSWORD: ${DB_PASSWORD}
    depends_on:
      - postgres
      - redis
      - nacos
    restart: unless-stopped

  video:
    build: ./viewhub-youtube-video
    container_name: viewhub-youtube-video
    ports:
      - "8082:8082"
    environment:
      NACOS_SERVER: nacos:8848
      NACOS_NAMESPACE: dev
      DB_PASSWORD: ${DB_PASSWORD}
    depends_on:
      - postgres
      - redis
      - rabbitmq
      - nacos
    restart: unless-stopped

  social:
    build: ./viewhub-youtube-social
    container_name: viewhub-youtube-social
    ports:
      - "8083:8083"
    environment:
      NACOS_SERVER: nacos:8848
      NACOS_NAMESPACE: dev
      DB_PASSWORD: ${DB_PASSWORD}
    depends_on:
      - postgres
      - redis
      - rabbitmq
      - nacos
    restart: unless-stopped

  search:
    build: ./viewhub-youtube-search
    container_name: viewhub-youtube-search
    ports:
      - "8084:8084"
    environment:
      NACOS_SERVER: nacos:8848
      NACOS_NAMESPACE: dev
      DB_PASSWORD: ${DB_PASSWORD}
    depends_on:
      - postgres
      - nacos
    restart: unless-stopped

  chat:
    build: ./viewhub-youtube-chat
    container_name: viewhub-youtube-chat
    ports:
      - "8085:8085"
    environment:
      NACOS_SERVER: nacos:8848
      NACOS_NAMESPACE: dev
      DB_PASSWORD: ${DB_PASSWORD}
    depends_on:
      - postgres
      - redis
      - rabbitmq
      - nacos
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
  rabbitmq_data:
  nacos_data:
```

### 7.2 各服务 Dockerfile 示例

```dockerfile
# viewhub-youtube-account/Dockerfile


WORKDIR /app

COPY target/viewhub-youtube-account-*.jar app.jar

EXPOSE 8081

ENV JAVA_OPTS="-Xms256m -Xmx512m"

ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
```

### 7.3 部署架构图

```
┌─────────────────────────────────────────────────────────┐
│                   一台云服务器 (4核 8G)                    │
│                                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │            Nginx (反向代理 + 静态资源)               │  │
│  │            80/443 → 8080                          │  │
│  └────────────────────┬─────────────────────────────┘  │
│                       │                                 │
│  ┌────────────────────▼─────────────────────────────┐  │
│  │         Spring Cloud Gateway (网关)               │  │
│  │         :8080                                    │  │
│  └────┬───────┬───────┬───────┬───────┬─────────────┘  │
│       │       │       │       │       │                 │
│  ┌────▼─┐ ┌───▼─┐ ┌───▼─┐ ┌───▼─┐ ┌───▼─┐            │
│  │account│ │video│ │social│ │search│ │chat │           │
│  │ :8081 │ │:8082│ │:8083│ │:8084│ │:8085│           │
│  └────┬─┘ └───┬─┘ └───┬─┘ └───┬─┘ └───┬─┘            │
│       └───────┴───────┴───────┴───────┘                 │
│                       │                                 │
│  ┌────────────────────▼─────────────────────────────┐  │
│  │  PostgreSQL  │  Redis  │  RabbitMQ  │  Nacos     │  │
│  │   :5432     │  :6379  │   :5672    │  :8848     │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

---

## 8. 安全设计

### 8.1 安全威胁与对策

| 威胁      | 风险等级 | 对策                | 优先级 |
| ------- | ---- | ----------------- | --- |
| SQL 注入  | 🔴 高  | 参数化查询、ORM 框架固有防护    | P0  |
| XSS 攻击  | 🔴 高  | 输出转义、CSP 头、富文本白名单   | P0  |
| 密码泄露    | 🔴 高  | bcrypt 加盐哈希        | P0  |
| CSRF 攻击 | 🟡 中  | SameSite Cookie + Token | P0  |
| API 滥用  | 🟡 中  | Redis 限流（按 IP / 用户） | P0  |
| 微服务间未鉴权 | 🔴 高  | 内网隔离 + JWT 双向认证    | P0  |
| 跨服务数据泄露 | 🟡 中  | 字段级别权限控制 + 数据脱敏     | P1  |

### 8.2 鉴权设计

#### 8.2.1 用户登录流程

```
1. 用户 POST /api/account/login
2. Gateway AuthFilter 透传到 account-service
3. account-service 校验密码（bcrypt）
4. 生成 Session Token
5. 写入 Redis: session:{token} → userId (TTL 24h)
6. 返回 HttpOnly Cookie: VIEWHUB_SESSION={token}
7. 后续请求 Gateway 自动从 Cookie 读取 Token
8. Gateway 查询 Redis 验证并注入 X-User-Id Header
9. 转发到下游服务，下游服务通过 Header 获取用户身份
```

#### 8.2.2 服务间调用鉴权

```
微服务 → Feign 调用 → 目标服务
   ↓
通过 Nacos 注册的服务名（仅内网可达）
   ↓
目标服务不需要再校验（因为内网已隔离）
```

**安全前提**：
- 所有微服务部署在内网，不暴露公网端口
- 只有 Gateway 对外暴露 8080 端口
- 数据库、Redis 等基础设施也不暴露公网

### 8.3 数据安全

| 数据类别  | 保护措施                       |
| ----- | -------------------------- |
| 用户密码  | bcrypt 加盐（成本系数 10）+ 禁止明文存储 |
| 用户邮箱  | 数据库脱敏存储，日志脱敏               |
| 私信内容  | 传输中 TLS 加密，存储中明文（后续可应用层加密） |
| 视频文件  | OSS 签名 URL、Referer 白名单     |
| 微服务通信 | 内网隔离，不走公网                  |
| 日志    | 脱敏手机/邮箱，仅保留必要字段            |

### 8.4 API 限流策略

| 层级       | 实现方式             | 阈值                     |
| -------- | ---------------- | ---------------------- |
| Gateway  | Redis 分布式限流     | 全局 1000 req/s           |
| 用户级      | Redis Counter    | 按 userId 限 100 req/min  |
| IP 级     | Redis Counter    | 按 IP 限 500 req/min      |
| 登录接口     | Redis Counter    | 按 IP 限 10 次/分钟          |
| 验证码接口    | Redis Counter    | 按 IP 限 3 次/分钟           |

---

## 9. 性能策略

### 9.1 微服务特有的性能优化

#### 9.1.1 服务间调用优化

| 优化项    | 措施                              |
| ------ | ------------------------------- |
| Feign 调用的超时  | connectTimeout=2s, readTimeout=5s |
| 批量调用    | 多个用户信息合并查询，避免 N+1           |
| 异步调用    | 非关键路径走消息队列（如统计、日志）           |
| 缓存用户信息  | Redis 缓存 user info，减少跨服务调用     |

#### 9.1.2 N+1 查询问题

```java
// ❌ 错误：循环调用
for (Comment comment : comments) {
    UserDTO user = accountFeignClient.getUserInfo(comment.getUserId());  // N 次调用
}

// ✅ 正确：批量调用
List<String> userIds = comments.stream().map(Comment::getUserId).distinct().collect(Collectors.toList());
Map<String, UserDTO> userMap = accountFeignClient.batchGetUsers(userIds);  // 1 次调用
```

### 9.2 缓存策略

#### 多级缓存架构

```
L1: JVM 本地缓存 (Caffeine) - 热点配置
    ↓ miss
L2: Redis 分布式缓存 - 通用业务数据
    ↓ miss
L3: 数据库 (PostgreSQL)
```

#### 缓存更新策略

| 数据     | 策略       | 示例            |
| ------ | -------- | ------------- |
| 视频详情   | Cache-Aside | 更新时删除缓存     |
| 用户信息   | Cache-Aside | 更新时删除缓存     |
| 热门榜单   | Write-Behind | 异步写 DB     |
| 弹幕列表   | Cache-Aside | 高频读低频写     |
| 计数器    | INCR + 异步落库 | 点赞数、播放量    |

### 9.3 数据库性能

| 优化项       | 措施                                |
| --------- | --------------------------------- |
| 连接池       | HikariCP，最大连接 20                |
| 慢查询       | 启用慢查询日志，超过 1s 告警               |
| 索引        | 按查询模式设计复合索引（参考 API 文档）        |
| 分页        | 深度分页用 search-after，不用 OFFSET  |
| 批量操作      | INSERT/UPDATE 批量，减少往返           |

### 9.4 弹幕性能专项

```
弹幕加载（高频读）：
  Redis SortedSet: video:{id}:danmu 按时间排序
  TTL 24h，定期回写 DB

弹幕发送（低频写）：
  先写 Redis，异步落库（RabbitMQ）
  5 秒一次批量写 DB
```

---

## 10. 可观测性

### 10.1 日志规范

#### 10.1.1 日志格式（JSON）

```json
{
  "timestamp": "2026-07-15T14:30:00.123+08:00",
  "level": "INFO",
  "service": "video-service",
  "traceId": "a1b2c3d4e5f6",
  "spanId": "f6e5d4c3b2a1",
  "userId": "u_005",
  "thread": "http-nio-8082-exec-1",
  "class": "com.viewhub.youtube.video.controller.VideoController",
  "message": "getVideoInfo videoId=v_001 success 23ms",
  "duration": 23
}
```

#### 10.1.2 ELK 部署

```yaml
# docker-compose.yml 补充
elasticsearch:
  image: elasticsearch:8.11.0
  environment:
    - discovery.type=single-node
    - xpack.security.enabled=false
  ports:
    - "9200:9200"

kibana:
  image: kibana:8.11.0
  ports:
    - "5601:5601"

logstash:
  image: logstash:8.11.0
  ports:
    - "5044:5044"
```

### 10.2 监控指标（Prometheus + Grafana）

| 维度   | 指标               | 告警阈值        |
| ---- | ---------------- | ----------- |
| 应用   | API 响应时间 p99    | > 500ms     |
| 应用   | API 错误率         | > 1%        |
| 应用   | 健康检查失败          | 连续 3 次      |
| 应用   | Feign 调用失败率     | > 5%        |
| 数据库  | 连接数             | > 80% 最大连接数 |
| Redis | 内存使用率           | > 80%       |
| RMQ  | 堆积消息数           | > 10000     |
| 服务   | JVM 堆内存使用率      | > 85%       |

### 10.3 链路追踪（Zipkin）

每个微服务自动上报 trace 到 Zipkin，可以追踪一个请求经过的所有服务：

```
GET /api/video/getVideoInfo?videoId=v_001
  ├── Gateway (5ms)
  │   ├── AuthFilter (2ms)
  │   └── RouteFilter (1ms)
  └── video-service (45ms)
      ├── Feign → account-service (12ms)  [查询用户信息]
      ├── Feign → social-service (8ms)    [查询评论数]
      └── DB Query (20ms)
```

---

## 11. 开发规范

### 11.1 服务命名

| 类型       | 命名规范              | 示例                |
| -------- | ----------------- | ----------------- |
| 服务名      | kebab-case + -service | `account-service` |
| 数据库 Schema | snake_case        | `account_schema`    |
| Redis Key | snake_case:snake_case | `session:token`     |
| 消息队列     | dot.case          | `video.audit.passed` |
| Feign Client | PascalCase + FeignClient | `AccountFeignClient` |

### 11.2 接口规范

| 类型   | 路径前缀                          | 示例                              |
| ---- | ----------------------------- | ------------------------------- |
| 用户端  | `/api/{module}/**`            | `/api/video/loadRecommendVideo` |
| 管理端  | `/api/admin/{module}/**`      | `/api/admin/video/loadVideoList` |
| 搜索   | `/api/search/**`              | `/api/search/video`             |
| 私信   | `/api/chat/**`                | `/api/chat/sessions`            |

### 11.3 异常处理

#### 11.3.1 统一异常响应

```java
@Data
public class ResponseVO<T> {
    private Integer code;
    private T data;
    private String info;
    
    public static <T> ResponseVO<T> success(T data) {
        return new ResponseVO<>(200, data, "success");
    }
    
    public static <T> ResponseVO<T> error(Integer code, String info) {
        return new ResponseVO<>(code, null, info);
    }
}
```

#### 11.3.2 全局异常处理

```java
@RestControllerAdvice
public class GlobalExceptionHandler {
    
    @ExceptionHandler(BusinessException.class)
    public ResponseVO<Void> handleBusiness(BusinessException e) {
        log.warn("业务异常: code={}, msg={}", e.getCode(), e.getMessage());
        return ResponseVO.error(e.getCode(), e.getMessage());
    }
    
    @ExceptionHandler(FeignException.class)
    public ResponseVO<Void> handleFeign(FeignException e) {
        log.error("服务调用异常", e);
        return ResponseVO.error(500, "服务调用失败");
    }
    
    @ExceptionHandler(Exception.class)
    public ResponseVO<Void> handleException(Exception e) {
        log.error("系统异常", e);
        return ResponseVO.error(500, "系统异常");
    }
}
```

### 11.4 Git 分支策略

```
main        ← 生产分支，只接受 merge
  ↑
release/    ← 预发布分支
  ↑
staging/    ← 测试分支
  ↑
dev/        ← 开发分支
  ↑
feature/*   ← 功能分支（如 feature/account-register）
fix/*       ← 修复分支
```

### 11.5 提交规范

```
格式：<type>(<scope>): <subject>

type: feat | fix | refactor | docs | test | chore | perf
scope: 服务名或模块名（account | video | gateway | ...）

示例：
feat(account): 添加用户注册接口
fix(video): 修复视频上传超时问题
docs(tech): 更新技术方案文档
```

---

## 12. 成本估算

### 12.1 MVP 阶段月成本（单机部署）

| 项目         | 规格             | 月费用           | 说明                |
| ---------- | -------------- | ------------- | ----------------- |
| 云服务器       | 4 核 8G 40GB    | 200 元         | 阿里云 ECS          |
| PostgreSQL | 同服务器部署         | 0 元          | 自建               |
| Redis      | 同服务器部署         | 0 元          | 自建               |
| RabbitMQ   | 同服务器部署         | 0 元          | 自建               |
| Nacos      | 同服务器部署         | 0 元          | 单机模式             |
| OSS        | 50GB           | 10 元          | 按量付费             |
| CDN        | 10GB           | 10 元          | 按量付费             |
| 域名         | 1 个            | 5 元          | .com / .cn        |
| **合计**     |                | **约 225 元/月** |                   |

### 12.2 增长期月成本（10 万日活，多机部署）

| 项目             | 规格         | 月费用            |
| -------------- | ---------- | -------------- |
| 应用服务器 × 3      | 4 核 8G     | 600 元          |
| PostgreSQL RDS | 4 核 8G     | 300 元          |
| Redis          | 2G 内存      | 50 元          |
| RabbitMQ       | 云托管        | 100 元          |
| Nacos 集群       | 3 节点       | 200 元          |
| OSS            | 1TB        | 80 元          |
| CDN            | 100GB      | 80 元          |
| ELK 日志         | 云托管        | 100 元          |
| Zipkin         | 云托管        | 50 元          |
| 短信             | 1000 条     | 40 元          |
| 域名             | 2 个        | 10 元          |
| **合计**         |            | **约 1610 元/月** |

### 12.3 成本优化策略

| 阶段  | 优化措施                                   |
| --- | -------------------------------------- |
| MVP | 所有服务跑一台服务器，Nacos 单机模式                  |
| 增长期 | 引入 CDN 缓存，降低服务器带宽成本                    |
| 成熟期 | OSS 低频存储归档历史视频；自建 Redis Cluster 替代云服务 |

---

## 附录

### A. 技术名词解释

| 术语              | 解释                         |
| --------------- | -------------------------- |
| **微服务**          | 将单体应用拆分为多个独立部署的小服务         |
| **API 网关**       | 系统的统一入口，负责路由、鉴权、限流          |
| **服务注册/发现**      | 服务动态注册自己的地址，其他服务通过服务名找到它    |
| **配置中心**         | 集中管理所有服务的配置，支持动态刷新          |
| **Feign**        | Spring Cloud 的声明式 HTTP 调用组件  |
| **熔断降级**         | 下游服务故障时，自动断开调用并返回默认值        |
| **链路追踪**         | 追踪一个请求在分布式系统中的完整路径          |
| **Schema 隔离**    | PostgreSQL 中同一实例不同 Schema 隔离  |

### B. 参考资料

- Spring Cloud Alibaba 官方文档：https://spring-cloud-alibaba-group.github.io/
- Spring Cloud Gateway 官方文档：https://spring.io/projects/spring-cloud-gateway
- Nacos 官方文档：https://nacos.io/
- Bilibili 技术博客：https://mp.weixin.qq.com/

### C. 文档版本

| 版本   | 日期      | 作者          | 修改内容                  |
| ---- | ------- | ----------- | --------------------- |
| v1.0 | 2025-01 | ViewHub 技术组 | 初始版本（单体架构）            |
| v2.0 | 2026-07 | ViewHub 技术组 | 重构为微服务架构，新增网关、Nacos 等 |

---

**文档结束** | **ViewHub 技术组** | **2026-07**