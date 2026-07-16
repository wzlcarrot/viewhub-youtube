# ViewHub 接口设计文档（API）

> **文档版本**：v2.0
> **创建日期**：2026-07
> **文档状态**：正式版
> **定位**：微服务架构，按服务归属归类接口

---

## 目录

### 通用

1. [通用规范](#1-通用规范)
2. [鉴权机制](#2-鉴权机制)
3. [错误码定义](#3-错误码定义)
4. [数据模型定义](#4-数据模型定义)

### 服务归属

5. [account-service 账户服务](#5-account-service-账户服务)
6. [video-service 视频服务](#6-video-service-视频服务)
7. [social-service 社交服务](#7-social-service-社交服务)
8. [search-service 搜索服务](#8-search-service-搜索服务)
9. [chat-service 私信服务](#9-chat-service-私信服务)
10. [admin 管理端接口](#10-admin-管理端接口)

### 其他

11. [调用示例](#11-调用示例)
12. [接口统计](#12-接口统计)

---

## 1. 通用规范

### 1.1 接口基础信息

| 项目   | 说明                                  |
| ---- | ----------------------------------- |
| 基础路径 | `/api`                              |
| 请求格式 | `application/x-www-form-urlencoded` |
| 响应格式 | `application/json`                  |
| 字符编码 | `UTF-8`                             |
| 超时时间 | 请求 10s / 响应 30s                     |
| 分页默认 | 每页 30 条                             |

### 1.2 统一响应格式

```json
{
  "code": 200,
  "data": { },
  "info": "success"
}
```

| 字段   | 类型     | 必填  | 说明                |
| ---- | ------ | --- | ----------------- |
| code | int    | 是   | 状态码（200=成功，其他=失败） |
| data | object | 是   | 业务数据              |
| info | string | 否   | 提示信息（失败时显示）       |

### 1.3 分页请求参数

| 参数       | 类型  | 必填  | 默认值 | 说明         |
| -------- | --- | --- | --- | ---------- |
| pageNo   | int | 否   | 1   | 页码（从 1 开始） |
| pageSize | int | 否   | 30  | 每页条数       |

### 1.4 分页响应格式

```json
{
  "code": 200,
  "data": {
    "list": [ ],
    "totalCount": 100,
    "pageNo": 1,
    "pageSize": 30,
    "pageTotal": 4
  },
  "info": "success"
}
```

| 字段         | 类型    | 说明   |
| ---------- | ----- | ---- |
| list       | array | 数据列表 |
| totalCount | int   | 总记录数 |
| pageNo     | int   | 当前页码 |
| pageSize   | int   | 每页条数 |
| pageTotal  | int   | 总页数  |

---

## 2. 鉴权机制

### 2.1 登录流程

```
┌──────────┐     ┌──────────┐     ┌──────────┐
│  前端    │────▶│  后端    │────▶│  数据库  │
│  登录表单 │     │  /login  │     │          │
└──────────┘     └──────────┘     └──────────┘
                    │
                    ▼
              ┌──────────┐
              │  Redis   │
              │  会话缓存 │
              └──────────┘
                    │
                    ▼
              ┌──────────┐
              │  返回    │
              │ Cookie   │
              └──────────┘
```

### 2.2 鉴权方式

**HttpOnly Cookie 机制**

1. 用户登录成功后，服务端生成 Session ID
2. 将 Session ID 写入 **HttpOnly Cookie**
3. 后续请求自动携带 Cookie，服务端验证 Session
4. Session 存储于 Redis，过期时间 24 小时

### 2.3 鉴权接口说明

| 接口                   | 是否需要登录 | 说明              |
| -------------------- | ------ | --------------- |
| `/account/login`     | 否      | 登录              |
| `/account/logout`    | 是      | 登出              |
| `/account/autoLogin` | 否      | 自动登录（校验 Cookie） |
| `/account/register`  | 否      | 注册              |
| 其他所有接口               | 是      | 需携带有效 Cookie    |

---

## 3. 错误码定义

### 3.1 通用错误码

| 错误码 | 含义    | 说明              |
| --- | ----- | --------------- |
| 200 | 成功    | 请求成功            |
| 400 | 参数错误  | 请求参数校验失败        |
| 401 | 未登录   | 登录态已过期          |
| 403 | 无权限   | 无权操作            |
| 404 | 资源不存在 | 请求的资源不存在        |
| 500 | 服务器错误 | 内部服务异常          |
| 901 | 登录态失效 | Cookie 无效，需重新登录 |

### 3.2 业务错误码

| 错误码  | 含义      | 说明            |
| ---- | ------- | ------------- |
| 1001 | 邮箱格式错误  | 邮箱格式不正确       |
| 1002 | 密码长度不足  | 密码需 6-20 位    |
| 1003 | 邮箱已被注册  | 该邮箱已绑定账号      |
| 1004 | 账号或密码错误 | 登录失败          |
| 1005 | 验证码错误   | 邮箱验证码不正确      |
| 1006 | 验证码已过期  | 验证码超过 5 分钟    |
| 2001 | 视频不存在   | 指定的视频 ID 不存在  |
| 2002 | 视频上传失败  | 文件上传异常        |
| 2003 | 视频审核中   | 视频正在审核，暂不可见   |
| 3001 | 评论过长    | 评论内容超过 5000 字 |
| 3002 | 评论频率限制  | 请勿频繁评论        |
| 4001 | 私信功能未开放 | 该功能暂未开放       |
| 5001 | 分类不存在   | 指定的分类不存在      |
| 6001 | 文件过大    | 上传文件超过 2GB    |
| 6002 | 文件格式不支持 | 不支持的视频格式      |

---

## 4. 数据模型定义

### 4.1 用户信息（UserInfo）

| 字段           | 类型     | 必填  | 说明               |
| ------------ | ------ | --- | ---------------- |
| userId       | string | 是   | 用户 ID            |
| email        | string | 是   | 邮箱               |
| nickName     | string | 是   | 昵称               |
| avatar       | string | 否   | 头像 URL           |
| introduction | string | 否   | 个人简介             |
| sex          | int    | 否   | 性别（0=未知，1=男，2=女） |
| birthday     | string | 否   | 生日（YYYY-MM-DD）   |
| fansCount    | int    | 否   | 粉丝数              |
| focusCount   | int    | 否   | 关注数              |
| coinCount    | int    | 否   | 硬币数              |
| theme        | int    | 否   | 主题（1=暗色，2=浅色）    |
| haveFocus    | bool   | 否   | 是否已关注当前用户        |
| createTime   | string | 否   | 注册时间             |

### 4.2 视频信息（VideoInfo）

| 字段                 | 类型     | 必填  | 说明                   |
| ------------------ | ------ | --- | -------------------- |
| videoId            | string | 是   | 视频 ID                |
| userId             | string | 是   | 上传者 ID               |
| nickName           | string | 否   | 上传者昵称                |
| avatar             | string | 否   | 上传者头像                |
| videoName          | string | 是   | 视频标题                 |
| videoCover         | string | 是   | 封面 URL               |
| pCategoryId        | int    | 是   | 一级分类 ID              |
| categoryId         | int    | 是   | 二级分类 ID              |
| categoryName       | string | 否   | 分类名称                 |
| tags               | string | 是   | 标签（逗号分隔）             |
| introduction       | string | 是   | 简介                   |
| duration           | int    | 是   | 时长（秒）                |
| playCount          | int    | 否   | 播放量                  |
| likeCount          | int    | 否   | 点赞数                  |
| danmuCount         | int    | 否   | 弹幕数                  |
| commentCount       | int    | 否   | 评论数                  |
| coinCount          | int    | 否   | 投币数                  |
| collectCount       | int    | 否   | 收藏数                  |
| status             | int    | 否   | 状态（0=转码中，1=转码失败，2=待审核，3=已发布，4=审核不通过，5=已隐藏）|
| recommendType      | int    | 否   | 推荐类型（0=不推荐，1=推荐）     |
| reviewReason       | string | 否   | 审核不通过原因（status=4 时）  |
| auditTime          | string | 否   | 审核时间                |
| auditorId          | string | 否   | 审核人（管理员 ID）          |
| createTime         | string | 否   | 发布时间                 |
| lastUpdateTime     | string | 否   | 最后更新时间               |
| likeCountActive    | bool   | 否   | 是否已点赞                |
| collectCountActive | bool   | 否   | 是否已收藏                |
| coinCountActive    | bool   | 否   | 是否已投币                |

**视频状态机**：

```
上传 → 转码中(0) → [成功] → 待审核(2) → [通过] → 已发布(3)
                          [失败] → 转码失败(1)
                                               → [驳回] → 审核不通过(4)
已发布(3) → [违规] → 已隐藏(5)
```

- **0 → 2**：转码任务完成后自动流转
- **2 → 3**：管理员审核通过
- **2 → 4**：管理员驳回，需填写 `reviewReason`
- **3 → 5**：管理员因违规隐藏
- **5 → 3**：管理员恢复显示
- **4 → 2**：作者修改后可重新提交审核

### 4.3 评论信息（CommentInfo）

| 字段            | 类型     | 必填  | 说明              |
| ------------- | ------ | --- | --------------- |
| commentId     | string | 是   | 评论 ID           |
| videoId       | string | 是   | 视频 ID           |
| userId        | string | 是   | 评论者 ID          |
| nickName      | string | 否   | 评论者昵称           |
| avatar        | string | 否   | 评论者头像           |
| pCommentId    | string | 是   | 父评论 ID（顶级评论为 0） |
| replyUserId   | string | 否   | 回复对象用户 ID       |
| replyNickName | string | 否   | 回复对象昵称          |
| content       | string | 是   | 评论内容            |
| imgPath       | string | 否   | 图片路径            |
| topType       | int    | 否   | 置顶（0=否，1=是）     |
| likeCount     | int    | 否   | 点赞数             |
| hateCount     | int    | 否   | 点踩数             |
| status        | int    | 否   | 状态（0=正常，1=删除）   |
| postTime      | string | 否   | 评论时间            |
| children      | array  | 否   | 子评论列表           |

### 4.4 弹幕信息（DanmuInfo）

| 字段       | 类型     | 必填  | 说明                 |
| -------- | ------ | --- | ------------------ |
| danmuId  | string | 是   | 弹幕 ID              |
| videoId  | string | 是   | 视频 ID              |
| partId   | string | 是   | 分P ID              |
| userId   | string | 是   | 发送者 ID             |
| nickName | string | 否   | 发送者昵称              |
| content  | string | 是   | 弹幕内容               |
| time     | int    | 是   | 出现时间（秒）            |
| color    | string | 否   | 颜色（#FFFFFF）        |
| position | int    | 否   | 位置（1=滚动，2=顶部，3=底部） |
| postTime | string | 否   | 发送时间               |

### 4.5 用户行为（UserAction）

| 字段         | 类型     | 必填  | 说明                      |
| ---------- | ------ | --- | ----------------------- |
| actionId   | int    | 是   | 行为 ID                   |
| userId     | string | 是   | 用户 ID                   |
| videoId    | string | 是   | 视频 ID                   |
| commentId  | string | 否   | 评论 ID（评论点赞时）            |
| actionType | int    | 是   | 类型（1=点赞，2=投币，3=收藏，4=分享） |
| createTime | string | 否   | 行为时间                    |

### 4.6 系统消息（UserMessage）

| 字段           | 类型     | 必填  | 说明                           |
| ------------ | ------ | --- | ---------------------------- |
| messageId    | string | 是   | 消息 ID                        |
| userId       | string | 是   | 接收用户 ID                      |
| messageType  | int    | 是   | 类型（1=系统，2=点赞，3=收藏，4=评论，5=关注） |
| videoId      | string | 否   | 相关视频 ID                      |
| sendUserId   | string | 否   | 发送用户 ID                      |
| sendNickName | string | 否   | 发送者昵称                        |
| content      | string | 是   | 消息内容                         |
| readed       | int    | 否   | 是否已读（0=未读，1=已读）              |
| createTime   | string | 否   | 发送时间                         |

### 4.7 系统设置（SysSetting）

| 字段           | 类型       | 必填  | 说明      |
| ------------ | -------- | --- | ------- |
| settingKey   | string   | 是   | 配置键（主键） |
| settingValue | text     | 是   | 配置值     |
| description  | string   | 否   | 配置描述    |
| updatedAt    | datetime | 否   | 更新时间    |

**预置配置项**：

| settingKey        | 说明         | 示例值     |
| ----------------- | ---------- | ------- |
| registerCoinCount | 注册赠送硬币数    | 5       |
| commentOpen       | 是否开启评论     | true    |
| danmuOpen         | 是否开启弹幕     | true    |
| videoAudit        | 视频是否需要审核   | true    |
| maxVideoSize      | 视频最大尺寸（MB） | 2048    |
| maxVideoDuration  | 视频最大时长（秒）  | 43200   |
| siteName          | 站点名称       | ViewHub |
| siteDescription   | 站点描述       | 视频分享平台  |

### 4.8 视频分P（VideoPart）

| 字段        | 类型     | 必填  | 说明                        |
| --------- | ------ | --- | ------------------------- |
| partId    | string | 是   | 分P ID（主键）                 |
| videoId   | string | 是   | 所属视频 ID                   |
| fileName  | string | 是   | 文件名                       |
| fileIndex | int    | 是   | 分P 序号（从 1 开始）             |
| duration  | int    | 是   | 时长（秒）                     |
| fileUrl   | string | 是   | 视频文件 URL                  |
| fileSize  | long   | 否   | 文件大小（字节）                  |
| status    | int    | 否   | 状态（0=上传中，1=转码中，2=完成，3=失败） |

### 4.9 分类（Category）

| 字段           | 类型       | 必填  | 说明             |
| ------------ | -------- | --- | -------------- |
| categoryId   | int      | 是   | 分类 ID（主键）      |
| parentId     | int      | 是   | 父分类 ID（0=一级分类） |
| categoryCode | string   | 是   | 分类代码（URL 用）    |
| categoryName | string   | 是   | 分类名            |
| icon         | string   | 否   | 图标 URL         |
| background   | string   | 否   | 背景图 URL        |
| sort         | int      | 否   | 排序（升序）         |
| status       | int      | 否   | 状态（0=禁用，1=启用）  |
| createdAt    | datetime | 否   | 创建时间           |

### 4.10 关注关系（Focus）

| 字段          | 类型       | 必填  | 说明        |
| ----------- | -------- | --- | --------- |
| focusId     | long     | 是   | 关系 ID（主键） |
| userId      | string   | 是   | 关注者 ID    |
| focusUserId | string   | 是   | 被关注者 ID   |
| createdAt   | datetime | 否   | 关注时间      |

**唯一约束**：(userId, focusUserId)

### 4.11 收藏（Collection）

| 字段                | 类型       | 必填  | 说明              |
| ----------------- | -------- | --- | --------------- |
| collectionId      | long     | 是   | 收藏 ID（主键）       |
| userId            | string   | 是   | 用户 ID           |
| videoId           | string   | 是   | 视频 ID           |
| collectionGroupId | int      | 否   | 收藏分组 ID（0=默认分组） |
| createdAt         | datetime | 否   | 收藏时间            |

**唯一约束**：(userId, videoId, collectionGroupId)

### 4.12 播放历史（PlayHistory）

| 字段          | 类型       | 必填  | 说明        |
| ----------- | -------- | --- | --------- |
| historyId   | long     | 是   | 历史 ID（主键） |
| userId      | string   | 是   | 用户 ID     |
| videoId     | string   | 是   | 视频 ID     |
| partId      | string   | 否   | 观看分P ID   |
| watchedTime | int      | 是   | 已观看时长（秒）  |
| progress    | float    | 否   | 观看进度（0-1） |
| watchedAt   | datetime | 是   | 观看时间      |

### 4.13 私信会话（ChatSession）

| 字段            | 类型       | 必填  | 说明           |
| ------------- | -------- | --- | ------------ |
| sessionId     | string   | 是   | 会话 ID（主键）    |
| userA         | string   | 是   | 参与者 A ID     |
| userB         | string   | 是   | 参与者 B ID     |
| lastMessage   | text     | 否   | 最新消息预览       |
| lastMessageAt | datetime | 否   | 最新消息时间       |
| unreadA       | int      | 否   | A 的未读数（默认 0） |
| unreadB       | int      | 否   | B 的未读数（默认 0） |
| createdAt     | datetime | 否   | 会话创建时间       |

**唯一约束**：(userA, userB)（需保证 userA < userB，避免重复会话）

### 4.14 私信消息（ChatMessage）

| 字段         | 类型       | 必填  | 说明                        |
| ---------- | -------- | --- | ------------------------- |
| messageId  | string   | 是   | 消息 ID（主键）                 |
| sessionId  | string   | 是   | 所属会话 ID                   |
| senderId   | string   | 是   | 发送者 ID                    |
| receiverId | string   | 是   | 接收者 ID                    |
| content    | text     | 是   | 消息内容                      |
| msgType    | int      | 否   | 消息类型（1=文字，2=图片，3=语音，4=文件） |
| readed     | int      | 否   | 是否已读（0=未读，1=已读）           |
| createdAt  | datetime | 是   | 发送时间                      |

---

### 4.15 视频系列信息（VideoSeriesInfo）

| 字段          | 类型     | 必填  | 说明        |
| ----------- | ------ | --- | --------- |
| seriesId    | string | 是   | 系列 ID（主键） |
| userId      | string | 是   | 创建者用户 ID  |
| seriesName  | string | 是   | 系列名称      |
| seriesIntro | string | 否   | 系列简介      |
| sort        | int    | 否   | 排序（升序）    |
| videoCount  | int    | 否   | 包含视频数     |
| createdAt   | string | 否   | 创建时间      |
| updatedAt   | string | 否   | 更新时间      |

### 4.16 视频系列关系（VideoSeriesRel）

| 字段        | 类型     | 必填  | 说明        |
| --------- | ------ | --- | --------- |
| relId     | long   | 是   | 关系 ID（主键） |
| seriesId  | string | 是   | 系列 ID     |
| videoId   | string | 是   | 视频 ID     |
| sort      | int    | 否   | 视频排序（升序）  |
| createdAt | string | 否   | 添加时间      |

---

## 5. account-service 账户服务

> **服务端口**：8081
> **职责**：用户登录、注册、Session 管理、密码重置、用户信息查询
> **数据库**：account_schema（users, sys_settings）

### 5.1 用户登录

**接口**：`POST /api/account/login`

**请求参数**：

| 参数       | 类型     | 必填  | 说明         |
| -------- | ------ | --- | ---------- |
| email    | string | 是   | 邮箱地址       |
| password | string | 是   | 密码（6-20 位） |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "userId": "u_001",
    "email": "demo@example.com",
    "nickName": "Demo 用户",
    "avatar": "https://...",
    "introduction": "个人简介",
    "sex": 1,
    "birthday": "2000-01-01",
    "fansCount": 156,
    "focusCount": 23,
    "coinCount": 100,
    "theme": 1,
    "haveFocus": false,
    "createTime": "2026-01-01T12:00:00"
  },
  "info": "登录成功"
}
```

> `data` 字段严格遵循 §4.1 UserInfo 数据模型（13 字段全量返回）。

**错误码**：1004（账号或密码错误）

### 5.2 用户注册

**接口**：`POST /api/account/register`

**请求参数**：

| 参数              | 类型     | 必填  | 说明         |
| --------------- | ------ | --- | ---------- |
| email           | string | 是   | 邮箱地址       |
| password        | string | 是   | 密码（6-20 位） |
| confirmPassword | string | 是   | 确认密码       |
| emailCode       | string | 是   | 邮箱验证码      |
| nickname        | string | 是   | 昵称（2-32 位） |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "userId": "u_006",
    "email": "new@example.com"
  },
  "info": "注册成功"
}
```

**错误码**：1001（邮箱格式错误）、1002（密码长度不足）、1003（邮箱已注册）、1005（验证码错误）、1006（验证码过期）

### 5.3 发送邮箱验证码

**接口**：`POST /api/account/sendEmailCode`

**请求参数**：

| 参数    | 类型     | 必填  | 说明   |
| ----- | ------ | --- | ---- |
| email | string | 是   | 邮箱地址 |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "验证码已发送"
}
```

**错误码**：1001（邮箱格式错误）

### 5.4 自动登录

**接口**：`GET /api/account/autoLogin`

**无需参数**

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "userId": "u_001",
    "email": "demo@example.com",
    "nickName": "Demo 用户",
    "avatar": "https://...",
    "introduction": "个人简介",
    "sex": 1,
    "birthday": "2000-01-01",
    "fansCount": 156,
    "focusCount": 23,
    "coinCount": 100,
    "theme": 1,
    "haveFocus": false,
    "createTime": "2026-01-01T12:00:00"
  },
  "info": "success"
}
```

> `data` 字段严格遵循 §4.1 UserInfo 数据模型（13 字段全量返回）。

**说明**：校验 HttpOnly Cookie 中的 Session，返回用户信息。未登录时返回 null。

### 5.5 退出登录

**接口**：`POST /api/account/logout`

**无需参数**

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "退出成功"
}
```

### 5.6 获取用户统计信息

**接口**：`GET /api/account/getUserCountInfo`

**无需参数**

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "fansCount": 156,
    "focusCount": 23,
    "currentCoinCount": 100
  },
  "info": "success"
}
```

---

### 5.7 校验邮箱验证码

**接口**：`POST /api/account/checkCode`

**请求参数**：

| 参数    | 类型     | 必填  | 说明        |
| ----- | ------ | --- | --------- |
| email | string | 是   | 邮箱地址      |
| code  | string | 是   | 验证码（6位数字） |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "验证码正确"
}
```

**错误码**：1005（验证码错误）、1006（验证码已过期）

---

## 6. video-service 视频服务

> **服务端口**：8082
> **职责**：视频上传、播放、搜索（基础）、分类管理、弹幕加载、视频审核（管理端）
> **数据库**：video_schema（videos, video_parts, categories, danmaku）
> **外部依赖**：OSS（视频文件）、RabbitMQ（弹幕异步持久化）、search-service（搜索索引同步）

### 6.1 分类接口

#### 6.1.1 获取全部分类

**接口**：`GET /api/category/loadAllCategory`

**无需参数**

**响应示例**：

```json
{
  "code": 200,
  "data": [
    {
      "categoryId": 1,
      "parentCategoryId": 0,
      "categoryCode": "music",
      "categoryName": "音乐",
      "icon": "🎵",
      "sort": 1,
      "children": [
        {
          "categoryId": 11,
          "parentCategoryId": 1,
          "categoryCode": "music_pop",
          "categoryName": "流行音乐",
          "icon": "",
          "sort": 1
        }
      ]
    }
  ],
  "info": "success"
}
```

---

### 6.2 系统设置（归属 account-service 但接口保留）

#### 6.2.1 获取全局设置

**接口**：`GET /api/sysSetting/getSetting`

**归属**：`account-service`（数据存储在 sys_settings 表）

**无需参数**

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "registerCoinCount": 5,
    "commentOpen": true,
    "danmuOpen": true,
    "videoAudit": true
  },
  "info": "success"
}
```

---

### 6.3 视频接口（用户端）

#### 6.3.1 加载推荐视频

**接口**：`GET /api/video/loadRecommendVideo`

**归属**：`video-service`（后续推荐算法成熟后迁移到 `search-service`）

**无需参数**

**响应示例**：

```json
{
  "code": 200,
  "data": [
    {
      "videoId": "v_001",
      "userId": "u_001",
      "nickName": "前端早茶",
      "videoName": "2024 年最值得学习的 5 个前端框架",
      "videoCover": "https://...",
      "pCategoryId": 9,
      "categoryId": 91,
      "tags": "React,Vue,前端框架",
      "duration": 754,
      "playCount": 234000,
      "likeCount": 12000,
      "danmuCount": 856,
      "commentCount": 234,
      "coinCount": 3400,
      "collectCount": 5600,
      "createTime": "2024-10-15"
    }
  ],
  "info": "success"
}
```

### 8.2 获取视频详情

**接口**：`GET /api/video/getVideoInfo`

**请求参数**：

| 参数      | 类型     | 必填  | 说明    |
| ------- | ------ | --- | ----- |
| videoId | string | 是   | 视频 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "videoInfo": {
      "videoId": "v_001",
      "userId": "u_001",
      "nickName": "前端早茶",
      "avatar": "https://...",
      "videoName": "2024 年最值得学习的 5 个前端框架",
      "videoCover": "https://...",
      "pCategoryId": 9,
      "categoryId": 91,
      "categoryName": "学习",
      "tags": "React,Vue,前端框架",
      "introduction": "本视频详细介绍了...",
      "duration": 754,
      "playCount": 234000,
      "likeCount": 12000,
      "danmuCount": 856,
      "commentCount": 234,
      "coinCount": 3400,
      "collectCount": 5600,
      "status": 1,
      "recommendType": 1,
      "createTime": "2024-10-15",
      "likeCountActive": false,
      "collectCountActive": false,
      "coinCountActive": false
    },
    "userActionList": []
  },
  "info": "success"
}
```

**错误码**：2001（视频不存在）

### 8.3 搜索视频

**接口**：`GET /api/video/search`

**请求参数**：

| 参数        | 类型     | 必填  | 说明                       |
| --------- | ------ | --- | ------------------------ |
| keyword   | string | 是   | 搜索关键词                    |
| pageNo    | int    | 否   | 页码（默认 1）                 |
| pageSize  | int    | 否   | 每页条数（默认 30）              |
| orderType | int    | 否   | 排序（0=综合，1=播放量，2=弹幕，3=收藏） |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "videoId": "v_001",
        "videoName": "2024 年最值得学习的 5 个前端框架",
        "videoCover": "https://...",
        "nickName": "前端早茶",
        "duration": 754,
        "playCount": 234000,
        "createTime": "2024-10-15"
      }
    ],
    "totalCount": 100,
    "pageNo": 1,
    "pageSize": 30,
    "pageTotal": 4
  },
  "info": "success"
}
```

**错误码**：400（参数错误）

### 8.4 获取相关推荐视频

**接口**：`GET /api/video/getVideoRecommend`

**请求参数**：

| 参数      | 类型     | 必填  | 说明      |
| ------- | ------ | --- | ------- |
| keyword | string | 是   | 视频标题关键词 |
| videoId | string | 是   | 当前视频 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": [
    {
      "videoId": "v_002",
      "videoName": "深度学习入门：从零搭建一个神经网络",
      "videoCover": "https://...",
      "nickName": "AI 实验室",
      "duration": 1722,
      "playCount": 1560000,
      "createTime": "2024-09-28"
    }
  ],
  "info": "success"
}
```

### 8.5 获取热门视频

**接口**：`GET /api/video/loadHotVideoList`

**请求参数**：

| 参数       | 类型  | 必填  | 说明          |
| -------- | --- | --- | ----------- |
| pageNo   | int | 否   | 页码（默认 1）    |
| pageSize | int | 否   | 每页条数（默认 30） |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "videoId": "v_001",
        "videoName": "2024 年最值得学习的 5 个前端框架",
        "playCount": 234000
      }
    ],
    "totalCount": 500,
    "pageNo": 1,
    "pageSize": 30,
    "pageTotal": 17
  },
  "info": "success"
}
```

### 8.6 获取热搜词

**接口**：`GET /api/video/getSearchKeywordTop`

**无需参数**

**响应示例**：

```json
{
  "code": 200,
  "data": ["前端框架", "Python 教程", "iPhone 16"],
  "info": "success"
}
```

### 8.7 获取视频分P列表

**接口**：`GET /api/video/loadVideoPList`

**请求参数**：

| 参数      | 类型     | 必填  | 说明    |
| ------- | ------ | --- | ----- |
| videoId | string | 是   | 视频 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": [
    {
      "partId": "p_001",
      "videoId": "v_001",
      "fileName": "第一章：React 简介",
      "fileIndex": 1,
      "duration": 300,
      "fileUrl": "https://..."
    }
  ],
  "info": "success"
}
```

### 8.8 获取分类视频列表

**接口**：`GET /api/video/loadVideo`

**请求参数**：

| 参数         | 类型  | 必填  | 说明          |
| ---------- | --- | --- | ----------- |
| categoryId | int | 是   | 二级分类 ID     |
| pageNo     | int | 否   | 页码（默认 1）    |
| pageSize   | int | 否   | 每页条数（默认 30） |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "videoId": "v_001",
        "videoName": "2024 年最值得学习的 5 个前端框架",
        "videoCover": "https://...",
        "nickName": "前端早茶",
        "playCount": 234000,
        "createTime": "2024-10-15"
      }
    ],
    "totalCount": 100,
    "pageNo": 1,
    "pageSize": 30,
    "pageTotal": 4
  },
  "info": "success"
}
```

---

## 7. social-service 社交服务

> **服务端口**：8083
> **职责**：评论、弹幕、用户行为（点赞/投币/收藏/分享）、播放历史、消息中心、创作者后台（投稿/统计/删除）、个人主页（用户信息/关注/粉丝/收藏/主题/视频系列）
> **数据库**：social_schema（comments, danmaku, user_actions, play_history, user_messages, focuses, collections, themes, video_series, video_series_rels）
> **外部依赖**：account-service（用户鉴权与基础信息）、video-service（视频元信息）、RabbitMQ（点赞/评论/关注消息异步通知）

> **说明**：本章节包含多个子模块（7.1 评论、7.2 用户行为、7.3 播放历史、7.4 消息中心、7.5 创作者后台、7.6 个人主页），它们在文档中按时间顺序排列在同一章节内。

### 7.1 评论接口

**归属**：`social-service`

#### 7.1.1 加载评论列表

**接口**：`GET /api/comment/loadComment`

**请求参数**：

| 参数       | 类型     | 必填  | 说明          |
| -------- | ------ | --- | ----------- |
| videoId  | string | 是   | 视频 ID       |
| pageNo   | int    | 否   | 页码（默认 1）    |
| pageSize | int    | 否   | 每页条数（默认 20） |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "commentId": "c_001",
        "videoId": "v_001",
        "userId": "u_002",
        "nickName": "AI 实验室",
        "avatar": "https://...",
        "pCommentId": "0",
        "replyUserId": null,
        "replyNickName": null,
        "content": "讲解得很清晰，特别是 Qwik 的 resumability 那部分",
        "likeCount": 234,
        "hateCount": 2,
        "postTime": "2 小时前",
        "children": [
          {
            "commentId": "c_001_1",
            "userId": "u_001",
            "nickName": "前端早茶",
            "content": "感谢支持！下期会讲更多 Qwik 的细节",
            "replyUserId": "u_002",
            "replyNickName": "AI 实验室",
            "likeCount": 56
          }
        ]
      }
    ],
    "totalCount": 100,
    "pageNo": 1,
    "pageSize": 20,
    "pageTotal": 5
  },
  "info": "success"
}
```

**错误码**：2001（视频不存在）

#### 7.1.2 发表评论

**接口**：`POST /api/comment/postComment`

**请求参数**：

| 参数          | 类型     | 必填  | 说明              |
| ----------- | ------ | --- | --------------- |
| videoId     | string | 是   | 视频 ID           |
| content     | string | 是   | 评论内容（1-5000 字）  |
| pCommentId  | string | 否   | 父评论 ID（顶级评论传 0） |
| replyUserId | string | 否   | 回复的用户 ID        |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "commentId": "c_004",
    "postId": "c_004"
  },
  "info": "评论成功"
}
```

**错误码**：3001（评论过长）、3002（评论频率限制）

#### 7.1.3 删除评论

**接口**：`POST /api/comment/userDelComment`

**请求参数**：

| 参数        | 类型     | 必填  | 说明    |
| --------- | ------ | --- | ----- |
| commentId | string | 是   | 评论 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "删除成功"
}
```

#### 7.1.4 置顶评论

**接口**：`POST /api/comment/topComment`

**请求参数**：

| 参数        | 类型     | 必填  | 说明    |
| --------- | ------ | --- | ----- |
| commentId | string | 是   | 评论 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "置顶成功"
}
```

#### 7.1.5 取消置顶

**接口**：`POST /api/comment/cancelTopComment`

**请求参数**：

| 参数        | 类型     | 必填  | 说明    |
| --------- | ------ | --- | ----- |
| commentId | string | 是   | 评论 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "取消置顶成功"
}
```

---

### 6.4 弹幕接口

**归属**：`video-service`（数据存储在 danmaku 表，由 video-service 维护）

#### 6.4.1 加载弹幕列表

**接口**：`GET /api/danmu/loadDanmu`

**请求参数**：

| 参数      | 类型     | 必填  | 说明    |
| ------- | ------ | --- | ----- |
| videoId | string | 是   | 视频 ID |
| partId  | string | 是   | 分P ID |

**响应示例**：

```json
{
  "code": 200,
  "data": [
    {
      "danmuId": "d_001",
      "videoId": "v_001",
      "partId": "p_001",
      "userId": "u_002",
      "nickName": "AI 实验室",
      "content": "前方高能",
      "time": 1.5,
      "color": "#FFFFFF",
      "position": 1,
      "postTime": "2 小时前"
    }
  ],
  "info": "success"
}
```

#### 6.4.2 发送弹幕

**接口**：`POST /api/danmu/postDanmu`

**请求参数**：

| 参数      | 类型     | 必填  | 说明            |
| ------- | ------ | --- | ------------- |
| videoId | string | 是   | 视频 ID         |
| partId  | string | 是   | 分P ID         |
| content | string | 是   | 弹幕内容（1-200 字） |
| time    | int    | 是   | 出现时间（秒）       |
| color   | string | 否   | 颜色（默认白色）      |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "弹幕发送成功"
}
```

---

### 7.2 用户行为接口

**归属**：`social-service`

#### 7.2.1 执行用户行为

**接口**：`POST /api/userAction/doAction`

**请求参数**：

| 参数         | 类型     | 必填  | 说明                      |
| ---------- | ------ | --- | ----------------------- |
| videoId    | string | 是   | 视频 ID                   |
| actionType | int    | 是   | 类型（1=点赞，2=投币，3=收藏，4=分享） |
| commentId  | string | 否   | 评论 ID（评论点赞时传）           |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "actionType": 1,
    "videoId": "v_001",
    "likeCount": 12001
  },
  "info": "操作成功"
}
```

---

### 7.3 播放历史接口

**归属**：`social-service`

#### 7.3.1 加载观看历史

**接口**：`GET /api/history/loadHistory`

**无需参数**

**响应示例**：

```json
{
  "code": 200,
  "data": [
    {
      "historyId": "h_001",
      "videoId": "v_001",
      "videoName": "2024 年最值得学习的 5 个前端框架",
      "videoCover": "https://...",
      "watchedTime": 754,
      "watchedAt": "今天 14:30"
    }
  ],
  "info": "success"
}
```

#### 7.3.2 删除历史记录

**接口**：`POST /api/history/delHistory`

**请求参数**：

| 参数        | 类型     | 必填  | 说明    |
| --------- | ------ | --- | ----- |
| historyId | string | 是   | 历史 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "删除成功"
}
```

#### 7.3.3 清空历史记录

**接口**：`POST /api/history/cleanHistory`

**无需参数**

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "清空成功"
}
```

---

### 7.4 消息中心接口

**归属**：`social-service`

#### 7.4.1 获取未读消息数

**接口**：`GET /api/message/getNoReadCount`

**无需参数**

**响应示例**：

```json
{
  "code": 200,
  "data": 5,
  "info": "success"
}
```

#### 7.4.2 获取未读消息分组

**接口**：`GET /api/message/getNoReadCountGroup`

**无需参数**

**响应示例**：

```json
{
  "code": 200,
  "data": [
    {
      "messageType": 1,
      "messageTypeName": "系统通知",
      "count": 2
    },
    {
      "messageType": 2,
      "messageTypeName": "点赞",
      "count": 1
    },
    {
      "messageType": 4,
      "messageTypeName": "评论",
      "count": 2
    }
  ],
  "info": "success"
}
```

#### 7.4.3 加载消息列表

**接口**：`GET /api/message/loadMessage`

**请求参数**：

| 参数          | 类型  | 必填  | 说明                                  |
| ----------- | --- | --- | ----------------------------------- |
| messageType | int | 是   | 消息类型（0=全部，1=系统，2=点赞，3=收藏，4=评论，5=关注） |
| pageNo      | int | 否   | 页码（默认 1）                            |
| pageSize    | int | 否   | 每页条数（默认 30）                         |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "messageId": "m_001",
        "messageType": 0,
        "sendUserId": "u_001",
        "sendNickName": "前端早茶",
        "content": "关注了你",
        "createTime": "5 分钟前",
        "readed": false
      }
    ],
    "totalCount": 5,
    "pageNo": 1,
    "pageSize": 30,
    "pageTotal": 1
  },
  "info": "success"
}
```

#### 7.4.4 删除消息

**接口**：`POST /api/message/delMessage`

**请求参数**：

| 参数        | 类型     | 必填  | 说明    |
| --------- | ------ | --- | ----- |
| messageId | string | 是   | 消息 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "删除成功"
}
```

#### 7.4.5 全部已读

**接口**：`POST /api/message/readAll`

**请求参数**：

| 参数          | 类型  | 必填  | 说明         |
| ----------- | --- | --- | ---------- |
| messageType | int | 是   | 消息类型（0=全部） |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "全部标记为已读"
}
```

---

### 7.5 创作者后台接口

**归属**：`social-service`（投稿元数据、互动设置、统计信息等归属 social；视频文件分片上传归属 video-service，详见 6.5）

#### 7.5.1 投稿视频

**接口**：`POST /api/ucenter/postVideo`

**请求参数**：

| 参数             | 类型     | 必填  | 说明                  |
| -------------- | ------ | --- | ------------------- |
| videoName      | string | 是   | 视频标题（1-100 字）       |
| videoCover     | string | 是   | 封面 URL              |
| pCategoryId    | int    | 是   | 一级分类 ID             |
| categoryId     | int    | 是   | 二级分类 ID             |
| tags           | string | 是   | 标签（逗号分隔，最多 500 字）   |
| introduction   | string | 是   | 简介（最多 5000 字）       |
| postType       | int    | 是   | 类型（0=自制，1=转载）       |
| originInfo     | string | 否   | 转载来源                |
| interaction    | string | 否   | 互动设置（0=关闭弹幕，1=关闭评论） |
| uploadFileList | string | 是   | 分片文件列表（JSON 字符串）    |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "videoId": "v_009"
  },
  "info": "投稿成功"
}
```

#### 7.5.2 获取视频详情（编辑用）

**接口**：`GET /api/ucenter/getVideoByVideoId`

**请求参数**：

| 参数      | 类型     | 必填  | 说明    |
| ------- | ------ | --- | ----- |
| videoId | string | 是   | 视频 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "videoInfo": {
      "videoId": "v_001",
      "videoName": "2024 年最值得学习的 5 个前端框架",
      "videoCover": "https://...",
      "pCategoryId": 9,
      "categoryId": 91,
      "tags": "React,Vue,前端框架",
      "introduction": "本视频详细介绍了...",
      "postType": 0,
      "interaction": "0,1"
    },
    "videoInfoFileList": [
      {
        "partId": "p_001",
        "fileName": "第一章：React 简介",
        "fileIndex": 1,
        "duration": 300,
        "fileUrl": "https://..."
      }
    ]
  },
  "info": "success"
}
```

#### 7.5.3 加载用户视频列表

**接口**：`GET /api/ucenter/loadVideoList`

**请求参数**：

| 参数       | 类型  | 必填  | 说明          |
| -------- | --- | --- | ----------- |
| pageNo   | int | 否   | 页码（默认 1）    |
| pageSize | int | 否   | 每页条数（默认 30） |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "videoId": "v_001",
        "videoName": "2024 年最值得学习的 5 个前端框架",
        "videoCover": "https://...",
        "playCount": 234000,
        "commentCount": 234,
        "status": 1,
        "createTime": "2024-10-15"
      }
    ],
    "totalCount": 10,
    "pageNo": 1,
    "pageSize": 30,
    "pageTotal": 1
  },
  "info": "success"
}
```

#### 7.5.4 获取视频统计信息

**接口**：`GET /api/ucenter/getVideoCountInfo`

**无需参数**

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "videoCount": 10,
    "totalPlayCount": 1500000,
    "totalCommentCount": 5000,
    "totalLikeCount": 50000
  },
  "info": "success"
}
```

#### 7.5.5 获取实时统计数据

**接口**：`GET /api/ucenter/getActualTimeStatisticsInfo`

**无需参数**

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "todayPlayCount": 1234,
    "yesterdayPlayCount": 1000,
    "weekPlayCount": 8000,
    "monthPlayCount": 25000
  },
  "info": "success"
}
```

#### 7.5.6 获取周统计数据

**接口**：`GET /api/ucenter/getWeekStatisticsInfo`

**无需参数**

**响应示例**：

```json
{
  "code": 200,
  "data": [
    {
      "date": "2024-10-09",
      "playCount": 1200
    },
    {
      "date": "2024-10-10",
      "playCount": 1500
    }
  ],
  "info": "success"
}
```

#### 7.5.7 删除视频

**接口**：`POST /api/ucenter/deleteVideo`

**请求参数**：

| 参数      | 类型     | 必填  | 说明    |
| ------- | ------ | --- | ----- |
| videoId | string | 是   | 视频 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "删除成功"
}
```

---

#### 7.5.8 保存视频互动设置

**接口**：`POST /api/ucenter/saveVideoInteraction`

**请求参数**：

| 参数          | 类型     | 必填  | 说明                       |
| ----------- | ------ | --- | ------------------------ |
| videoId     | string | 是   | 视频 ID                    |
| interaction | string | 是   | 互动设置（逗号分隔：0=关闭弹幕，1=关闭评论） |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "保存成功"
}
```

---

### 7.6 个人主页接口

**归属**：`social-service`

#### 7.6.1 获取用户信息

**接口**：`GET /api/uhome/getUserInfo`

**请求参数**：

| 参数     | 类型     | 必填  | 说明    |
| ------ | ------ | --- | ----- |
| userId | string | 是   | 用户 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "userId": "u_001",
    "nickName": "前端早茶",
    "avatar": "https://...",
    "introduction": "专注前端技术分享",
    "sex": 1,
    "birthday": "1995-01-01",
    "fansCount": 123000,
    "focusCount": 28,
    "coinCount": 856,
    "theme": 1,
    "haveFocus": false
  },
  "info": "success"
}
```

#### 7.6.2 更新用户信息

**接口**：`POST /api/uhome/updateUserInfo`

**请求参数**：

| 参数           | 类型     | 必填  | 说明             |
| ------------ | ------ | --- | -------------- |
| nickName     | string | 是   | 昵称（1-20 字）     |
| introduction | string | 否   | 个人简介（最多 200 字） |
| sex          | int    | 否   | 性别             |
| birthday     | string | 否   | 生日             |
| avatar       | string | 否   | 头像 URL         |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "更新成功"
}
```

#### 7.6.3 加载用户视频列表

**接口**：`GET /api/uhome/loadVideoList`

**请求参数**：

| 参数       | 类型     | 必填  | 说明          |
| -------- | ------ | --- | ----------- |
| userId   | string | 是   | 用户 ID       |
| pageNo   | int    | 否   | 页码（默认 1）    |
| pageSize | int    | 否   | 每页条数（默认 30） |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "videoId": "v_001",
        "videoName": "2024 年最值得学习的 5 个前端框架",
        "videoCover": "https://...",
        "playCount": 234000,
        "createTime": "2024-10-15"
      }
    ],
    "totalCount": 10,
    "pageNo": 1,
    "pageSize": 30,
    "pageTotal": 1
  },
  "info": "success"
}
```

#### 7.6.4 关注用户

**接口**：`POST /api/uhome/focus`

**请求参数**：

| 参数          | 类型     | 必填  | 说明       |
| ----------- | ------ | --- | -------- |
| focusUserId | string | 是   | 被关注用户 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "关注成功"
}
```

#### 7.6.5 取消关注

**接口**：`POST /api/uhome/cancelFocus`

**请求参数**：

| 参数          | 类型     | 必填  | 说明         |
| ----------- | ------ | --- | ---------- |
| focusUserId | string | 是   | 被取消关注用户 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "取消关注成功"
}
```

#### 7.6.6 获取关注列表

**接口**：`GET /api/uhome/loadFocusList`

**请求参数**：

| 参数       | 类型     | 必填  | 说明          |
| -------- | ------ | --- | ----------- |
| userId   | string | 是   | 用户 ID       |
| pageNo   | int    | 否   | 页码（默认 1）    |
| pageSize | int    | 否   | 每页条数（默认 30） |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "userId": "u_002",
        "nickName": "AI 实验室",
        "avatar": "https://...",
        "followTime": "2024-09-01"
      }
    ],
    "totalCount": 28,
    "pageNo": 1,
    "pageSize": 30,
    "pageTotal": 1
  },
  "info": "success"
}
```

#### 7.6.7 获取粉丝列表

**接口**：`GET /api/uhome/loadFansList`

**请求参数**：

| 参数       | 类型     | 必填  | 说明          |
| -------- | ------ | --- | ----------- |
| userId   | string | 是   | 用户 ID       |
| pageNo   | int    | 否   | 页码（默认 1）    |
| pageSize | int    | 否   | 每页条数（默认 30） |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "userId": "u_002",
        "nickName": "AI 实验室",
        "avatar": "https://...",
        "followTime": "2024-09-01"
      }
    ],
    "totalCount": 123000,
    "pageNo": 1,
    "pageSize": 30,
    "pageTotal": 4100
  },
  "info": "success"
}
```

#### 7.6.8 获取用户收藏列表

**接口**：`GET /api/uhome/loadUserCollection`

**请求参数**：

| 参数       | 类型     | 必填  | 说明          |
| -------- | ------ | --- | ----------- |
| userId   | string | 是   | 用户 ID       |
| pageNo   | int    | 否   | 页码（默认 1）    |
| pageSize | int    | 否   | 每页条数（默认 30） |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "videoId": "v_001",
        "videoName": "2024 年最值得学习的 5 个前端框架",
        "videoCover": "https://...",
        "collectTime": "2024-10-16"
      }
    ],
    "totalCount": 15,
    "pageNo": 1,
    "pageSize": 30,
    "pageTotal": 1
  },
  "info": "success"
}
```

#### 7.6.9 保存主题

**接口**：`POST /api/uhome/saveTheme`

**请求参数**：

| 参数    | 类型  | 必填  | 说明            |
| ----- | --- | --- | ------------- |
| theme | int | 是   | 主题（1=暗色，2=浅色） |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "主题保存成功"
}
```

---

#### 7.6.10 加载视频系列列表

**接口**：`GET /api/uhome/series/loadVideoSeries`

**请求参数**：

| 参数     | 类型     | 必填  | 说明    |
| ------ | ------ | --- | ----- |
| userId | string | 是   | 用户 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": [
    {
      "seriesId": "srs_001",
      "seriesName": "React 入门教程",
      "seriesIntro": "从零开始的 React 学习系列",
      "sort": 1,
      "videoCount": 5
    }
  ],
  "info": "success"
}
```

#### 7.6.11 获取系列所有视频

**接口**：`GET /api/uhome/series/loadAllVideo`

**请求参数**：

| 参数       | 类型     | 必填  | 说明    |
| -------- | ------ | --- | ----- |
| seriesId | string | 是   | 系列 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": [
    {
      "videoId": "v_001",
      "videoName": "React 简介",
      "videoCover": "https://...",
      "duration": 1200,
      "playCount": 50000
    }
  ],
  "info": "success"
}
```

#### 7.6.12 保存视频系列

**接口**：`POST /api/uhome/series/saveVideoSeries`

**请求参数**：

| 参数          | 类型     | 必填  | 说明               |
| ----------- | ------ | --- | ---------------- |
| seriesId    | string | 否   | 系列 ID（编辑时传，新建不传） |
| seriesName  | string | 是   | 系列名称             |
| seriesIntro | string | 否   | 系列简介             |
| userId      | string | 是   | 用户 ID            |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "seriesId": "srs_001"
  },
  "info": "保存成功"
}
```

#### 7.6.13 修改系列排序

**接口**：`POST /api/uhome/series/changeVideoSeriesSort`

**请求参数**：

| 参数       | 类型     | 必填  | 说明    |
| -------- | ------ | --- | ----- |
| seriesId | string | 是   | 系列 ID |
| sort     | int    | 是   | 新的排序值 |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "排序更新成功"
}
```

#### 7.6.14 获取系列详情

**接口**：`GET /api/uhome/series/getVideoSeriesDetail`

**请求参数**：

| 参数       | 类型     | 必填  | 说明    |
| -------- | ------ | --- | ----- |
| seriesId | string | 是   | 系列 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "seriesId": "srs_001",
    "seriesName": "React 入门教程",
    "seriesIntro": "从零开始的 React 学习系列",
    "sort": 1,
    "videoCount": 5
  },
  "info": "success"
}
```

#### 7.6.15 删除视频系列

**接口**：`POST /api/uhome/series/delVideoSeries`

**请求参数**：

| 参数       | 类型     | 必填  | 说明    |
| -------- | ------ | --- | ----- |
| seriesId | string | 是   | 系列 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "删除成功"
}
```

#### 7.6.16 往系列添加视频

**接口**：`POST /api/uhome/series/saveSeriesVideo`

**请求参数**：

| 参数       | 类型     | 必填  | 说明    |
| -------- | ------ | --- | ----- |
| seriesId | string | 是   | 系列 ID |
| videoId  | string | 是   | 视频 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "添加成功"
}
```

#### 7.6.17 从系列移除视频

**接口**：`POST /api/uhome/series/delSeriesVideo`

**请求参数**：

| 参数       | 类型     | 必填  | 说明    |
| -------- | ------ | --- | ----- |
| seriesId | string | 是   | 系列 ID |
| videoId  | string | 是   | 视频 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "移除成功"
}
```

#### 7.6.18 获取系列视频（含视频信息）

**接口**：`GET /api/uhome/series/loadVideoSeriesWithVideo`

**请求参数**：

| 参数       | 类型     | 必填  | 说明    |
| -------- | ------ | --- | ----- |
| seriesId | string | 是   | 系列 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "seriesId": "srs_001",
    "seriesName": "React 入门教程",
    "videoList": [
      {
        "videoId": "v_001",
        "videoName": "React 简介",
        "videoCover": "https://...",
        "duration": 1200,
        "playCount": 50000
      }
    ]
  },
  "info": "success"
}
```

---

### 6.5 视频上传接口

**归属**：`video-service`（视频文件分片上传、图片上传）

#### 6.5.1 预上传视频

**接口**：`POST /api/file/preUploadVideo`

**请求参数**：

| 参数       | 类型     | 必填  | 说明       |
| -------- | ------ | --- | -------- |
| fileName | string | 是   | 文件名      |
| fileSize | long   | 是   | 文件大小（字节） |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "uploadId": "upload_001",
    "chunkSize": 10485760,
    "uploadedChunks": []
  },
  "info": "预上传成功"
}
```

#### 6.5.2 上传视频分片

**接口**：`POST /api/file/uploadVideo`

**请求参数**：

| 参数         | 类型     | 必填  | 说明           |
| ---------- | ------ | --- | ------------ |
| uploadId   | string | 是   | 上传 ID        |
| chunkIndex | int    | 是   | 分片索引（从 0 开始） |
| chunk      | file   | 是   | 分片文件         |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "chunkIndex": 0,
    "uploaded": true
  },
  "info": "分片上传成功"
}
```

#### 6.5.3 获取已上传分片

**接口**：`GET /api/file/getUploadedChunks`

**请求参数**：

| 参数       | 类型     | 必填  | 说明    |
| -------- | ------ | --- | ----- |
| uploadId | string | 是   | 上传 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": [0, 1, 2],
  "info": "success"
}
```

#### 6.5.4 删除上传分片

**接口**：`POST /api/file/delUploadVideo`

**请求参数**：

| 参数       | 类型     | 必填  | 说明    |
| -------- | ------ | --- | ----- |
| uploadId | string | 是   | 上传 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "删除成功"
}
```

#### 6.5.5 上传图片

**接口**：`POST /api/file/uploadImage`

**请求参数**：

| 参数              | 类型   | 必填  | 说明      |
| --------------- | ---- | --- | ------- |
| file            | file | 是   | 图片文件    |
| createThumbnail | bool | 否   | 是否创建缩略图 |

**响应示例**：

```json
{
  "code": 200,
  "data": "https://...",
  "info": "上传成功"
}
```

---

## 8. search-service 搜索服务

> **服务端口**：8084
> **职责**：全文搜索、相关推荐、热门榜单、热搜词
> **数据库**：无独立数据库，通过 ParadeDB BM25 索引访问 PostgreSQL
> **外部依赖**：PostgreSQL（索引存储）、video-service（异步索引同步）、account-service（用户信息）

### 8.1 搜索视频

**接口**：`GET /api/search/video`

**请求参数**：

| 参数        | 类型     | 必填  | 说明                       |
| --------- | ------ | --- | ------------------------ |
| keyword   | string | 是   | 搜索关键词                    |
| pageNo    | int    | 否   | 页码（默认 1）                 |
| pageSize  | int    | 否   | 每页条数（默认 30）              |
| orderType | int    | 否   | 排序（0=综合，1=播放量，2=弹幕，3=收藏） |
| categoryId | int   | 否   | 二级分类 ID                  |
| userId    | string  | 否   | 上传者 ID                  |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "videoId": "v_001",
        "videoName": "2024 年最值得学习的 5 个前端框架",
        "videoCover": "https://...",
        "nickName": "前端早茶",
        "duration": 754,
        "playCount": 234000,
        "createTime": "2024-10-15"
      }
    ],
    "totalCount": 100,
    "pageNo": 1,
    "pageSize": 30,
    "pageTotal": 4
  },
  "info": "success"
}
```

**错误码**：400（参数错误）

### 8.2 获取热搜词

**接口**：`GET /api/search/hotKeywords`

**无需参数**

**响应示例**：

```json
{
  "code": 200,
  "data": ["前端框架", "Python 教程", "iPhone 16"],
  "info": "success"
}
```

### 8.3 获取相关推荐

**接口**：`GET /api/search/related`

**请求参数**：

| 参数      | 类型     | 必填  | 说明      |
| ------- | ------ | --- | ------- |
| keyword | string | 是   | 视频标题关键词 |
| videoId | string | 否   | 当前视频 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": [
    {
      "videoId": "v_002",
      "videoName": "深度学习入门：从零搭建一个神经网络",
      "videoCover": "https://...",
      "nickName": "AI 实验室",
      "duration": 1722,
      "playCount": 1560000,
      "createTime": "2024-09-28"
    }
  ],
  "info": "success"
}
```

### 8.4 热门榜单

**接口**：`GET /api/search/hot`

**请求参数**：

| 参数       | 类型  | 必填  | 说明          |
| -------- | --- | --- | ----------- |
| pageNo   | int | 否   | 页码（默认 1）    |
| pageSize | int | 否   | 每页条数（默认 30） |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "videoId": "v_001",
        "videoName": "2024 年最值得学习的 5 个前端框架",
        "playCount": 234000
      }
    ],
    "totalCount": 500,
    "pageNo": 1,
    "pageSize": 30,
    "pageTotal": 17
  },
  "info": "success"
}
```

### 8.5 索引同步（内部接口）

> **注意**：以下接口由 video-service 通过 RabbitMQ 异步触发，不是用户级 API。

| 接口                                  | 触发方式   | 用途        |
| ----------------------------------- | ------ | --------- |
| `POST /internal/search/video/upsert` | MQ 消费  | 新增/更新视频索引 |
| `POST /internal/search/video/delete` | MQ 消费  | 删除视频索引    |
| `POST /internal/search/rebuild`      | 管理后台    | 全量重建索引    |

---

## 9. chat-service 私信服务

> **服务端口**：8085
> **职责**：用户间私信（会话、消息、未读数）
> **数据库**：chat_schema（chat_sessions, chat_messages）
> **外部依赖**：account-service（用户鉴权与基础信息）、WebSocket（实时消息推送）
> 
> 私信功能为 ViewHub 独立实现，独立实现（不依赖原后端接口）。

### 9.1 获取会话列表

**接口**：`GET /api/chat/sessions`

**无需参数**

**响应示例**：

```json
{
  "code": 200,
  "data": [
    {
      "sessionId": "s_001",
      "participants": ["u_005", "u_001"],
      "lastMessage": "你好，看到你关注了我，想聊一下合作",
      "unreadCount": 2,
      "updatedAt": "2024-10-16 14:30:00"
    }
  ],
  "info": "success"
}
```

### 9.2 获取会话消息

**接口**：`GET /api/chat/messages`

**请求参数**：

| 参数        | 类型     | 必填  | 说明          |
| --------- | ------ | --- | ----------- |
| sessionId | string | 是   | 会话 ID       |
| pageNo    | int    | 否   | 页码（默认 1）    |
| pageSize  | int    | 否   | 每页条数（默认 50） |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "messageId": "m_001",
        "sessionId": "s_001",
        "senderId": "u_001",
        "receiverId": "u_005",
        "content": "你好，看到你关注了我，想聊一下合作",
        "createdAt": "2024-10-16 14:00:00",
        "readed": true
      }
    ],
    "totalCount": 4,
    "pageNo": 1,
    "pageSize": 50,
    "pageTotal": 1
  },
  "info": "success"
}
```

### 9.3 发送消息

**接口**：`POST /api/chat/sendMessage`

**请求参数**：

| 参数        | 类型     | 必填  | 说明             |
| --------- | ------ | --- | -------------- |
| sessionId | string | 是   | 会话 ID          |
| content   | string | 是   | 消息内容（1-2000 字） |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "messageId": "m_005"
  },
  "info": "发送成功"
}
```

### 9.4 创建会话

**接口**：`POST /api/chat/createSession`

**请求参数**：

| 参数          | 类型     | 必填  | 说明      |
| ----------- | ------ | --- | ------- |
| otherUserId | string | 是   | 对方用户 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "sessionId": "s_new_001"
  },
  "info": "创建成功"
}
```

### 9.5 标记已读

**接口**：`POST /api/chat/markRead`

**请求参数**：

| 参数        | 类型     | 必填  | 说明    |
| --------- | ------ | --- | ----- |
| sessionId | string | 是   | 会话 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "标记成功"
}
```

### 9.6 获取未读数

**接口**：`GET /api/chat/unreadCount`

**无需参数**

**响应示例**：

```json
{
  "code": 200,
  "data": 3,
  "info": "success"
}
```

---


## 10. admin 管理端接口

> 管理端接口面向平台管理员，用于视频审核、用户管理、系统设置等运营操作。
>
> **服务归属说明**：管理端按职责拆分为三个子模块，分别嵌入对应业务服务：
> - `10.1 视频审核` → 归属 `video-service`
> - `10.2 用户管理` → 归属 `account-service`
> - `10.3 内容管理` → 归属 `social-service`
>
> 公共仪表盘统计（19.1~19.3）属于 `video-service`，由其汇总后返回。

### 19.1 获取仪表盘数据

**接口**：`GET /api/admin/index`

**请求参数**：无

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "totalUsers": 152346,
    "totalVideos": 28731,
    "todayPlays": 856234,
    "pendingAudit": 12,
    "totalComments": 52341,
    "totalDanmaku": 201345,
    "newUsersToday": 328
  },
  "info": "success"
}
```

### 19.2 获取实时统计数据

**接口**：`GET /api/admin/getActualTimeStatisticsInfo`

**请求参数**：无

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "todayPlayCount": 1234,
    "yesterdayPlayCount": 1000,
    "weekPlayCount": 8000,
    "monthPlayCount": 25000
  },
  "info": "success"
}
```

### 19.3 获取周统计数据

**接口**：`GET /api/admin/getWeekStatisticsInfo`

**请求参数**：无

**响应示例**：

```json
{
  "code": 200,
  "data": [
    { "date": "2024-10-09", "playCount": 1200 },
    { "date": "2024-10-10", "playCount": 1500 },
    { "date": "2024-10-11", "playCount": 980 },
    { "date": "2024-10-12", "playCount": 1800 },
    { "date": "2024-10-13", "playCount": 2100 },
    { "date": "2024-10-14", "playCount": 1700 },
    { "date": "2024-10-15", "playCount": 2200 }
  ],
  "info": "success"
}
```

### 10.1 视频审核（归属 video-service）

> 本节包含视频审核、视频推荐、删除视频、批量审核、视频分P 管理，以及分类的增删改查。这些接口全部由 `video-service` 提供。

#### 19.4 加载视频列表

**接口**：`POST /api/admin/loadVideoList`

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| pageNo | int | 否 | 页码（默认 1） |
| pageSize | int | 否 | 每页条数（默认 30） |
| status | int | 否 | 视频状态筛选（0-5） |
| keyword | string | 否 | 搜索关键词（视频名/上传者） |
| pCategoryId | int | 否 | 一级分类筛选 |
| categoryId | int | 否 | 二级分类筛选 |
| userId | string | 否 | 按上传者筛选 |
| startTime | string | 否 | 开始时间（YYYY-MM-DD） |
| endTime | string | 否 | 结束时间（YYYY-MM-DD） |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "videoId": "v_001",
        "videoName": "2024 年前端框架对比",
        "videoCover": "https://...",
        "nickName": "前端早茶",
        "playCount": 234000,
        "status": 2,
        "statusName": "待审核",
        "reviewReason": null,
        "auditTime": null,
        "createTime": "2024-10-15"
      }
    ],
    "totalCount": 28,
    "pageNo": 1,
    "pageSize": 30,
    "pageTotal": 1
  },
  "info": "success"
}
```

### 19.5 视频审核

**接口**：`POST /api/admin/auditVideo`

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| videoId | string | 是 | 视频 ID |
| status | int | 是 | 审核结果（3=通过，4=驳回） |
| reason | string | 驳回时必填 | 驳回原因（status=4 时记录到 review_reason 字段） |

**审核逻辑**：
- 通过（status=3）：更新 videos.status=3、audit_time=now()、auditor_id=adminId
- 驳回（status=4）：更新 videos.status=4、review_reason=reason、audit_time=now()、auditor_id=adminId
- 审核后自动给作者发系统消息（消息类型：4=评论，可复用）

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "审核完成"
}
```

### 19.6 视频推荐设置

**接口**：`POST /api/admin/recommendVideo`

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| videoId | string | 是 | 视频 ID |

**逻辑**：默认将 videos.recommend_type 设为 1（如已是 1 则取消）

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "设置成功"
}
```

### 19.7 删除视频

**接口**：`POST /api/admin/deleteVideo`

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| videoId | string | 是 | 视频 ID |
| userId | string | 否 | 操作人 ID（null 表示管理员；非空表示作者删除自己的视频） |

**权限校验**：
- 管理员（userId 为 null）：可以删除任何视频
- 作者删除：userId 必须等于 videos.user_id

**级联删除**（硬删除）：
- 删除 videos 表记录
- 删除 video_parts 表记录
- 删除 comments 表记录（仅 video_id 关联）
- 删除 danmaku 表记录
- 删除 user_actions 表记录
- 减 videos 缓存计数（Redis）

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "删除成功"
}
```

### 19.7.1 批量审核视频

**接口**：`POST /api/admin/batchAuditVideo`

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| videoIds | string[] | 是 | 视频 ID 列表（最多 50 个） |
| status | int | 是 | 审核结果（3=通过，4=驳回） |
| reason | string | 驳回时必填 | 驳回原因 |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "successCount": 18,
    "failCount": 2
  },
  "info": "批量审核完成"
}
```

### 19.7.2 加载视频分P列表（管理端）

**接口**：`POST /api/admin/loadVideoPList`

**请求参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| videoId | string | 是 | 视频 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": [
    {
      "partId": "p_001",
      "fileName": "第一章：React 简介",
      "fileIndex": 1,
      "duration": 300,
      "fileUrl": "https://...",
      "status": 2
    }
  ],
  "info": "success"
}
```

### 10.2 用户管理（归属 account-service）

> 本节包含用户列表、用户状态修改、系统设置获取/保存、管理员登录/退出。这些接口由 `account-service` 提供（管理员账号体系与普通用户共用同一服务）。

#### 19.8 加载用户列表

**接口**：`POST /api/admin/loadUser`

**请求参数**：

| 参数       | 类型     | 必填  | 说明          |
| -------- | ------ | --- | ----------- |
| pageNo   | int    | 否   | 页码（默认 1）    |
| pageSize | int    | 否   | 每页条数（默认 30） |
| keyword  | string | 否   | 搜索关键词       |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "userId": "u_001",
        "nickName": "前端早茶",
        "email": "frontend@example.com",
        "fansCount": 123000,
        "status": 1,
        "createTime": "2024-01-15"
      }
    ],
    "totalCount": 5,
    "pageNo": 1,
    "pageSize": 30,
    "pageTotal": 1
  },
  "info": "success"
}
```

### 19.9 修改用户状态

**接口**：`POST /api/admin/changeUserStatus`

**请求参数**：

| 参数     | 类型     | 必填  | 说明            |
| ------ | ------ | --- | ------------- |
| userId | string | 是   | 用户 ID         |
| status | int    | 是   | 状态（0=禁用，1=启用） |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "状态已更新"
}
```

### 10.3 内容管理（归属 social-service）

> 本节包含评论、弹幕的加载与删除。这些接口由 `social-service` 提供。

#### 19.10 加载评论列表

**接口**：`POST /api/admin/loadComment`

**请求参数**：

| 参数       | 类型  | 必填  | 说明          |
| -------- | --- | --- | ----------- |
| pageNo   | int | 否   | 页码（默认 1）    |
| pageSize | int | 否   | 每页条数（默认 30） |
| status   | int | 否   | 状态筛选        |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "commentId": "c_001",
        "videoName": "前端框架对比",
        "nickName": "AI 实验室",
        "content": "讲解得很清晰...",
        "likeCount": 234,
        "status": 1,
        "createTime": "2 小时前"
      }
    ],
    "totalCount": 4,
    "pageNo": 1,
    "pageSize": 30,
    "pageTotal": 1
  },
  "info": "success"
}
```

### 19.11 删除评论

**接口**：`POST /api/admin/delComment`

**请求参数**：

| 参数        | 类型     | 必填  | 说明    |
| --------- | ------ | --- | ----- |
| commentId | string | 是   | 评论 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "删除成功"
}
```

### 19.12 加载弹幕列表

**接口**：`POST /api/admin/loadDanmu`

**请求参数**：

| 参数      | 类型     | 必填  | 说明        |
| ------- | ------ | --- | --------- |
| videoId | string | 否   | 视频 ID（可选） |
| pageNo  | int    | 否   | 页码（默认 1）  |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "danmuId": "d_001",
        "videoName": "前端框架对比",
        "nickName": "AI 实验室",
        "content": "前方高能",
        "time": 1.5,
        "status": 1
      }
    ],
    "totalCount": 3,
    "pageNo": 1,
    "pageSize": 30,
    "pageTotal": 1
  },
  "info": "success"
}
```

### 19.13 删除弹幕

**接口**：`POST /api/admin/delDanmu`

**请求参数**：

| 参数      | 类型     | 必填  | 说明    |
| ------- | ------ | --- | ----- |
| danmuId | string | 是   | 弹幕 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "删除成功"
}
```

### 19.14 获取分类列表

**接口**：`POST /api/admin/loadCategory`

**请求参数**：

| 参数       | 类型  | 必填  | 说明          |
| -------- | --- | --- | ----------- |
| pageNo   | int | 否   | 页码（默认 1）    |
| pageSize | int | 否   | 每页条数（默认 30） |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "categoryId": 1,
        "categoryName": "音乐",
        "categoryCode": "music",
        "sort": 1,
        "status": 1
      }
    ],
    "totalCount": 11,
    "pageNo": 1,
    "pageSize": 30,
    "pageTotal": 1
  },
  "info": "success"
}
```

### 19.15 保存分类

**接口**：`POST /api/admin/saveCategory`

**请求参数**：

| 参数           | 类型     | 必填  | 说明          |
| ------------ | ------ | --- | ----------- |
| categoryId   | int    | 否   | 分类 ID（编辑时传） |
| categoryName | string | 是   | 分类名称        |
| categoryCode | string | 是   | 分类代码        |
| sort         | int    | 否   | 排序          |
| parentId     | int    | 否   | 父分类 ID      |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "保存成功"
}
```

### 19.16 删除分类

**接口**：`POST /api/admin/delCategory`

**请求参数**：

| 参数         | 类型  | 必填  | 说明    |
| ---------- | --- | --- | ----- |
| categoryId | int | 是   | 分类 ID |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "删除成功"
}
```

### 19.17 修改分类排序

**接口**：`POST /api/admin/changeCategorySort`

**请求参数**：

| 参数         | 类型  | 必填  | 说明    |
| ---------- | --- | --- | ----- |
| categoryId | int | 是   | 分类 ID |
| sort       | int | 是   | 新的排序值 |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "排序已更新"
}
```

### 19.18 获取系统设置

**接口**：`GET /api/admin/getSetting`

**请求参数**：无

**响应示例**：

```json
{
  "code": 200,
  "data": [
    {
      "settingKey": "siteName",
      "settingValue": "ViewHub",
      "description": "站点名称"
    },
    {
      "settingKey": "videoAudit",
      "settingValue": "true",
      "description": "视频是否需要审核"
    }
  ],
  "info": "success"
}
```

### 19.19 保存系统设置

**接口**：`POST /api/admin/saveSetting`

**请求参数**：

| 参数           | 类型     | 必填  | 说明  |
| ------------ | ------ | --- | --- |
| settingKey   | string | 是   | 配置键 |
| settingValue | string | 是   | 配置值 |

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "保存成功"
}
```

### 19.20 管理员登录

**接口**：`POST /api/admin/login`

**请求参数**：

| 参数       | 类型     | 必填  | 说明    |
| -------- | ------ | --- | ----- |
| email    | string | 是   | 管理员邮箱 |
| password | string | 是   | 管理员密码 |

**响应示例**：

```json
{
  "code": 200,
  "data": {
    "adminId": "a_001",
    "nickName": "管理员",
    "token": "xxx"
  },
  "info": "登录成功"
}
```

### 19.21 管理员退出

**接口**：`POST /api/admin/logout`

**请求参数**：无

**响应示例**：

```json
{
  "code": 200,
  "data": null,
  "info": "退出成功"
}
```

---

## 11. 调用示例

### 11.1 cURL 示例

```bash
# 登录
curl -X POST http://localhost:8080/api/account/login \
  -d "email=demo@example.com&password=123456" \
  -c cookies.txt

# 获取推荐视频
curl -X GET http://localhost:8080/api/video/loadRecommendVideo \
  -b cookies.txt

# 发表评论
curl -X POST http://localhost:8080/api/comment/postComment \
  -b cookies.txt \
  -d "videoId=v_001&content=讲解得很清晰&pCommentId=0"
```

### 18.2 JavaScript 示例

```javascript
// 登录
const login = async (email, password) => {
  const formData = new FormData();
  formData.append('email', email);
  formData.append('password', password);

  const response = await fetch('/api/account/login', {
    method: 'POST',
    credentials: 'include', // 携带 Cookie
    body: formData,
  });

  const result = await response.json();
  return result;
};

// 获取推荐视频
const loadRecommendVideo = async () => {
  const response = await fetch('/api/video/loadRecommendVideo', {
    method: 'GET',
    credentials: 'include',
  });

  const result = await response.json();
  return result.data;
};

// 发表评论
const postComment = async (videoId, content) => {
  const formData = new FormData();
  formData.append('videoId', videoId);
  formData.append('content', content);
  formData.append('pCommentId', '0');

  const response = await fetch('/api/comment/postComment', {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });

  const result = await response.json();
  return result;
};
```

### 18.3 Java 示例

```java
// 使用 OkHttp 发起请求
OkHttpClient client = new OkHttpClient.Builder()
    .cookieJar(new JavaNetCookieJar(new CookieManager()))
    .build();

// 登录
RequestBody loginBody = new FormBody.Builder()
    .add("email", "demo@example.com")
    .add("password", "123456")
    .build();

Request loginRequest = new Request.Builder()
    .url("http://localhost:8080/api/account/login")
    .post(loginBody)
    .build();

Response loginResponse = client.newCall(loginRequest).execute();

// 获取推荐视频
Request videoRequest = new Request.Builder()
    .url("http://localhost:8080/api/video/loadRecommendVideo")
    .get()
    .build();

Response videoResponse = client.newCall(videoRequest).execute();
String json = videoResponse.body().string();
// 解析 JSON...
```

---


## 附录

### A. 接口统计

| 模块     | 接口数量   |
| ------ | ------ |
| 账号模块   | 7      |
| 分类模块   | 1      |
| 系统设置   | 1      |
| 视频模块   | 8      |
| 评论模块   | 5      |
| 弹幕模块   | 2      |
| 用户行为   | 1      |
| 播放历史   | 3      |
| 消息中心   | 5      |
| 创作者后台 | 8 |
| 个人主页 | 18 |
| 视频上传 | 5 |
| 私信模块 | 6 |
| 调用示例 | 3 |
| 管理端 | 23 |
| **合计** | **96** |

### B. 接口变更历史

| 版本   | 日期      | 变更内容                                                         |
| ---- | ------- | ------------------------------------------------------------ |
| v1.0 | 2025-01 | 初始版本，定义 59 个接口                                               |
| v1.1 | 2025-01 | 补充 11 个接口至 73 个：新增 checkCode、saveVideoInteraction、视频系列 9 个接口 |
| v2.0 | 2025-01 | 新增管理端模块 21 个接口，总接口数 94 个；新增管理端 admin 原型 |
| v2.1 | 2025-01 | 参考 ViewHub 原项目重构视频管理：5 状态流转、批量审核、分P详情、视频删除级联，接口 94 → 96；PRD videos 表加 review_reason/audit_time/auditor_id |

### C. 术语表

| 术语                  | 解释                              |
| ------------------- | ------------------------------- |
| **MVP**             | Minimum Viable Product，最小可行产品   |
| **RESTful**         | 一种 API 设计风格，使用 HTTP 动词代表操作      |
| **HttpOnly Cookie** | 一种安全的 Cookie 机制，JavaScript 无法读取 |
| **分页**              | 将大量数据分成多页展示                     |
| **WebSocket**       | 全双工通信协议，用于实时通信                  |

---

**文档结束** | **ViewHub 产品组** | **2025-01**