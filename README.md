# ViewHub YouTube

## 2026-07-16

### 配置外部化
- 新建 `.env`（10 个变量，git 忽略）+ `.env.example`（团队模板）
- 父 POM 改为 `<dependencyManagement>` 形式管理 mybatis-plus（子模块按需声明）
- 6 个微服务 Dockerfile 统一为 build args 模板（`ARG SERVICE_PORT`）

### Nacos 鉴权
- 升级到 v2.3.1（v2.2.3 fresh DB 有登录 bug）
- 开启 JWT 模式（`NACOS_AUTH_ENABLE` + `NACOS_AUTH_TOKEN` + identity key/value）
- 凭证走 env 注入（`NACOS_AUTH_USERNAME` / `PASSWORD` / `TOKEN`）

### 配置中心
- `bootstrap.yml` 拆分（父上下文加载 Nacos Config 客户端）
- `application.yml` 用 `${spring.datasource.base-url}` 拼出最终 JDBC URL
- `GlobalExceptionHandler` 加 `@ConditionalOnWebApplication(SERVLET)` 修复 WebFlux 下 NoClassDefFoundError

### docker-compose 编排
- 10 个 service（4 基础设施 + 6 微服务）
- 端口避开宿主机：5433 / 6381 / 5673 / 15673
- 启动顺序：`depends_on` + `condition: service_healthy`
- 所有 env 变量走 `${VAR:-默认值}` 形式
- RabbitMQ 凭证 env 化（`${RABBITMQ_DEFAULT_PASS:-${RABBITMQ_PASSWORD:-guest}}`）

### Git 安全
- 仓库根加 `.gitignore`（屏蔽 `.env` + `target/` + IDE 文件）
- 从 git index 移除 `.env` 和 7 个模块的 `target/`
- 保留本地文件（不动业务代码）

### 容器问题修复
- Nacos v2.2.3 fresh DB 登录 500 → 升 v2.3.1
- Dockerfile 路径 `/app.jar` 不存在 → 改为 `app.jar`（WORKDIR 是 /app）
- Redis 连不上（`localhost:6379`）→ 加 `SPRING_DATA_REDIS_HOST: redis` env

### 多 namespace
- `wzlcarrot-local` / `dev` 两个 namespace 都有 6 个服务的配置
- 切换：改 `.env` 的 `NACOS_NAMESPACE` + 重启服务

### Gateway 修复 + yml 简化
- gateway 新增 bootstrap.yml（env 驱动的 Nacos Config 配置）
- gateway 修复 Nacos 鉴权（缺 username/password 默认值 → 403）
- gateway 修复 redis DOWN → 加 `SPRING_DATA_REDIS_HOST/PORT` env
- 所有 yml 文件去掉硬编码默认值（`NACOS_AUTH_USERNAME:nacos`、`NACOS_NAMESPACE:wzlcarrot-local`、`NACOS_SERVER:localhost:8848`）
- 拆出 `docker-compose.infra.yml`（4 基础设施服务，本地开发单独用）

### 容器状态（验证可跑）
- viewhub-youtube-nacos      ← JWT 鉴权 OK
- viewhub-youtube-postgres   ← 4 schema
- viewhub-youtube-redis      ← Redis 7
- viewhub-youtube-rabbitmq   ← MQ
- viewhub-youtube-gateway    ← 网关，UP，9 组件全部 UP

### 启动方式
```bash
cd viewhub-youtube-backend
cp .env.example .env      # 首次
mvn clean package -DskipTests
docker compose up -d --build
```

### 本地开发（仅基础设施）
```bash
docker compose -f docker-compose.infra.yml up -d
mvn spring-boot:run -pl viewhub-youtube-account -am
```

## 2026-07-12 ~ 07-13

### 已完成

- **微服务架构**：单体 → 7 模块（common / gateway / account / video / social / search / chat）
- **Nacos 集成**：服务发现 + 配置中心，鉴权已开启（nacos/nacos）
- **命名空间**：`wzlcarrot-local`（本地开发）、`dev`（共享开发备用）
- **配置迁移**：数据库、Redis、Management 端点 → Nacos 统一管理
- **Gateway 网关**：路由转发 + 统一错误处理 + 鉴权过滤器
- **Account 服务**：登录 / 退出 / autoLogin（Redis+Token 鉴权）
- **公共模块**：ResponseVO、CookieUtil、IpUtil、PasswordUtil、RedisKeyConstant
- **端口转发**：WSL2 → Windows 可访问

### 启动

```bash
cd viewhub-youtube-backend && ./mvnw spring-boot:run -pl viewhub-youtube-account
```
