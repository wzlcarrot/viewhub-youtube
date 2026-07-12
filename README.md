# ViewHub YouTube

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
