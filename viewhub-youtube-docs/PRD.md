# ViewHub 前端原型 - 需求文档（PRD）

> **文档版本**：v2.0
> **创建日期**：2025-01
> **文档状态**：正式版
> **作者**：ViewHub 产品组

---

## 目录

1. [项目概述](#1-项目概述)
2. [项目背景与目标](#2-项目背景与目标)
3. [目标用户](#3-目标用户)
4. [功能清单](#4-功能清单)
5. [用户故事](#5-用户故事)
6. [业务流程](#6-业务流程)
7. [页面详细说明](#7-页面详细说明)
8. [新增功能说明](#8-新增功能说明-私信系统)
9. [数据模型建议](#9-数据模型建议开发参考)
10. [接口契约建议](#10-接口契约建议开发参考)
11. [非功能需求](#11-非功能需求)
12. [项目亮点](#12-项目亮点)
13. [未来规划](#13-未来规划)

---

## 1. 项目概述

### 1.1 产品定位

**ViewHub** 是一个视频分享与创作平台，提供视频上传、观看、互动、社交的完整体验。前端采用现代化的 YouTube 2024 暗色风格设计。

### 1.2 项目代号

- 项目名：**ViewHub**
- 前端代号：**viewhub-youtube-frontend**
- 后端代号：**viewhub_youtube-backend**（待实现）

### 1.3 一句话描述

> 一个面向全球用户的视频平台，采用 YouTube 风格设计，提供视频上传、观看、互动、私信等完整功能。

### 1.4 项目地址

- 前端原型：`C:\Users\wzlca\Desktop\viewhub-youtube-frontend\`
- 后端项目：待新建
- 项目文档：`C:\Users\wzlca\Desktop\viewhub_youtube-docs\`

---

## 2. 项目背景与目标

### 2.1 背景

#### 市场机会

视频内容平台是当前互联网最重要的内容形态之一。但现有的主流平台都存在各自的痛点：

| 平台            | 优势        | 痛点             |
| ------------- | --------- | -------------- |
| **YouTube**   | 国际通用、体验成熟 | 设计偏西方审美、私信功能弱  |
| **B 站**       | 中文社区氛围好   | UI 风格陈旧、品牌差异化弱 |
| **抖音/TikTok** | 算法推荐精准    | 信息流沉浸，深度内容难    |
| **Twitch**    | 直播强       | 内容窄（游戏为主）      |

#### ViewHub 的机会

1. **视觉**：融合国际审美与中文用户体验
2. **功能**：在 YouTube 基础上强化私信社交
3. **创作者**：提供完整的数据工具与变现通道
4. **社区**：建立健康的创作者-观众互动机制

### 2.2 项目目标

#### 🎯 业务目标

| 目标     | 衡量标准                      | 优先级 |
| ------ | ------------------------- | --- |
| MVP 上线 | 13 个核心页面全部可用              | P0  |
| 视觉风格   | YouTube 2024 暗色版 90%+ 还原度 | P0  |
| 差异化亮点  | 完整私信系统（差异化功能）             | P1  |
| 用户增长   | 上线 6 个月 MAU ≥ 10,000      | P2  |

#### 🛠 技术目标

| 目标    | 衡量标准             | 优先级 |
| ----- | ---------------- | --- |
| 前端原型  | 13 个页面全部可交互      | P0  |
| 响应式适配 | 桌面/平板/手机三档可用     | P0  |
| 加载体验  | 加载/空/错误状态全覆盖     | P1  |
| 交互细节  | 键盘快捷键、End Screen | P2  |
| 真实播放器 | ArtPlayer 集成     | P0  |

### 2.3 项目范围

#### ✅ In Scope（本次要做）

- 13 个核心页面的 YouTube 风格设计
- 完整的私信系统（用户对用户 IM）
- 响应式三档适配（桌面 / 平板 / 手机）
- 真实视频播放器集成（ArtPlayer）
- 视频 End Screen 推荐卡片
- 多级评论嵌套渲染
- 创作者后台数据看板
- 4 步骤上传流程

#### ❌ Out of Scope（本次不做）

- 真实后端服务（先用 mock 数据）
- 真实视频资源（用公开 sample）
- 真实 WebSocket（用 localStorage + setTimeout 模拟）
- 直播功能
- 支付 / 会员系统
- AI 内容审核
- 真实 WebSocket 服务（用 localStorage + setTimeout 模拟）
- 真实视频资源（用公开 sample video）
- 真实 IM 推送
- 直播功能
- 支付 / 会员系统
- 视频上传真实分片传输（mock 进度条）

---

## 3. 目标用户

### 3.1 用户画像

#### 👤 观众用户（核心用户，70%）

| 维度  | 描述                      |
| --- | ----------------------- |
| 年龄  | 18-35 岁                 |
| 特征  | 内容消费者，喜欢浏览和互动           |
| 场景  | 工作间隙、睡前、地铁上浏览视频         |
| 需求  | 简洁的浏览体验、清晰的视频信息、便捷的评论互动 |
| 痛点  | 复杂 UI 干扰、广告太多、推荐不准      |

#### 👤 创作者用户（活跃用户，25%）

| 维度  | 描述                      |
| --- | ----------------------- |
| 年龄  | 22-40 岁                 |
| 特征  | 内容创作者，关注数据反馈            |
| 场景  | 上传作品、查看数据、回复评论          |
| 需求  | 直观的数据看板、便捷的上传流程、粉丝互动工具  |
| 痛点  | 数据展示不清晰、上传步骤繁琐、缺乏粉丝沟通渠道 |

#### 👤 社交型用户（5%）

| 维度  | 描述                 |
| --- | ------------------ |
| 年龄  | 20-30 岁            |
| 特征  | 喜欢与他人互动，希望私下沟通     |
| 场景  | 发现感兴趣的创作者后，希望进一步交流 |
| 需求  | 私信功能、订阅通知、互动记录     |
| 痛点  | 评论容易被淹没，无法建立深度联系   |

### 3.2 用户使用场景

| 场景        | 用户行为                       | 涉及页面      |
| --------- | -------------------------- | --------- |
| **日常浏览**  | 打开首页 → 浏览推荐 → 观看视频 → 点赞/评论 | 首页、视频详情   |
| **搜索找视频** | 顶部搜索框输入关键词 → 浏览结果 → 筛选     | 搜索页       |
| **关注创作者** | 进入频道主页 → 浏览历史作品 → 订阅       | 频道主页      |
| **创作者运营** | 查看数据 → 上传新作品 → 回复评论        | 创作者后台、上传页 |
| **私下交流**  | 进入他人频道 → 发私信 → 实时对话        | 频道主页、私信   |
| **回顾历史**  | 查看观看历史 → 找到上次看的内容          | 历史记录      |
| **管理内容**  | 查看我的视频 → 删除/编辑             | 媒体库       |

---

## 4. 功能清单

### 4.1 页面功能矩阵

#### 用户端（11 个页面）

| #   | 页面   | 路由                        | 核心功能          | 优先级 | 状态   |
| --- | ---- | ------------------------- | ------------- | --- | ---- |
| 1   | 首页   | `#/`                      | 推荐视频 + 筛选分类   | P0  | ✅    |
| 2   | 视频详情 | `#/watch?v=`              | 播放器 + 评论 + 推荐 | P0  | ✅    |
| 3   | 搜索结果 | `#/results?keyword=`      | 筛选 + 搜索结果     | P0  | ✅    |
| 4   | 频道主页 | `#/channel?uid=`          | 频道信息 + 视频网格   | P0  | ✅    |
| 5   | 消息中心 | `#/messages`              | 系统通知列表        | P0  | ✅    |
| 6   | 私信列表 | `#/messages/private`      | 会话列表          | P1  | ✅ 新增 |
| 7   | 对话窗口 | `#/messages/conversation` | 实时聊天          | P1  | ✅ 新增 |
| 8   | 观看历史 | `#/history`               | 历史记录列表        | P1  | ✅    |
| 9   | 订阅   | `#/subscriptions`         | 订阅频道          | P1  | ✅    |
| 10  | 媒体库  | `#/library`               | 收藏 / 播放列表     | P1  | ✅    |
| 11  | 登录   | `#/login`                 | 邮箱密码登录        | P0  | ✅    |

#### 创作者端（2 个页面）

| #   | 页面    | 路由         | 核心功能        | 优先级 | 状态  |
| --- | ----- | ---------- | ----------- | --- | --- |
| 12  | 创作者后台 | `#/studio` | 数据看板 + 视频管理 | P0  | ✅   |
| 13  | 上传视频  | `#/upload` | 4 步骤上传流程    | P0  | ✅   |

### 4.2 功能模块详细说明

#### 4.2.1 视频播放（核心）

| 子功能        | 说明           | 实现细节              |
| ---------- | ------------ | ----------------- |
| 播放器        | 支持 HLS/MP4   | ArtPlayer.js 集成   |
| 弹幕         | 实时滑动         | 动态生成 + CSS 动画     |
| End Screen | 视频结束自动弹出     | 推荐 4 个相关视频 + 重播按钮 |
| 进度条        | 拖动跳转         | ArtPlayer 内置      |
| 倍速         | 0.5x ~ 2x    | ArtPlayer 内置      |
| 全屏         | Web 全屏 + 画中画 | ArtPlayer 内置      |
| 键盘快捷键      | K/J/L/M/F/   | 自定义实现             |
| 操作按钮       | 点赞/点踩/分享/稍后看 | 自定义 UI            |

#### 4.2.2 评论系统（核心）

| 子功能  | 说明      | 实现细节                       |
| ---- | ------- | -------------------------- |
| 评论列表 | 加载评论    | 调用 `/comment/loadComment`  |
| 多级回复 | 任意层级嵌套  | 递归渲染函数 `renderCommentTree` |
| 发评论  | 文本输入    | 调用 `/comment/postComment`  |
| 评论点赞 | 点赞数 +1  | 调用 `/userAction/doAction`  |
| 排序   | 最新 / 最热 | URL 参数切换                   |

#### 4.2.3 私信系统（新增亮点）

| 子功能  | 说明          | 实现细节            |
| ---- | ----------- | --------------- |
| 会话列表 | 显示所有对话      | localStorage 存储 |
| 对话窗口 | 实时聊天        | 滚动到底部 + 自动滚动    |
| 发送消息 | 文字消息        | localStorage 写入 |
| 输入提示 | "对方正在输入..." | 模拟 WebSocket    |
| 自动回复 | 智能匹配        | 6 组关键词规则        |
| 未读数  | 红点徽章        | 计算未读消息总数        |
| 创建会话 | 主动发起        | 检测重复会话          |
| 标记已读 | 进入会话时       | 清除未读数           |

#### 4.2.4 推荐系统

| 子功能        | 说明       | 数据来源                        |
| ---------- | -------- | --------------------------- |
| 首页推荐       | 千人千面     | `/video/loadRecommendVideo` |
| 视频推荐       | 视频详情页右侧栏 | `/video/getVideoRecommend`  |
| 热门视频       | 按播放量排序   | `/video/loadHotVideoList`   |
| 搜索结果       | 关键词匹配    | `/video/search`             |
| End Screen | 视频结束推荐   | 同视频推荐逻辑                     |

#### 4.2.5 创作者后台

| 子功能   | 说明      | 数据来源                     |
| ----- | ------- | ------------------------ |
| 数据看板  | 4 个核心指标 | 模拟数据                     |
| 视频表现表 | 最近视频数据  | 模拟数据                     |
| 内容管理  | 视频列表    | `/ucenter/loadVideoList` |
| 评论管理  | 评论列表    | mock 数据                  |
| 频道设置  | 频道信息编辑  | mock 数据                  |

#### 4.2.6 上传视频

| 子功能       | 说明       | 实现细节     |
| --------- | -------- | -------- |
| 步骤 1：上传文件 | 拖拽上传     | 进度条 mock |
| 步骤 2：基本信息 | 标题/简介/标签 | 表单 + 校验  |
| 步骤 3：高级设置 | 可见性/字幕   | 表单       |
| 步骤 4：预览发布 | 最终预览卡片   | 模拟提交     |

### 4.3 优先级说明

| 优先级    | 含义       |
| ------ | -------- |
| **P0** | 必须有，核心功能 |
| **P1** | 应该有，提升体验 |
| **P2** | 可以有，锦上添花 |

---

## 5. 用户故事

### 5.1 观众用户故事

#### US-001：浏览推荐视频

> 作为观众用户，
> 我希望打开首页就能看到感兴趣的视频，
> 以便快速找到想看的内容。

**验收标准**：

- 首页加载时间 < 1 秒
- 至少展示 8 个推荐视频
- 视频卡片显示：缩略图、时长、标题、频道、播放量
- 支持按分类筛选（音乐/游戏/知识等 11 个分类）

#### US-002：观看视频并互动

> 作为观众用户，
> 我希望流畅地观看视频并能点赞、评论，
> 以便表达对内容的喜爱。

**验收标准**：

- 视频加载时间 < 2 秒
- 播放器支持进度条拖动、倍速、全屏
- 点赞按钮可切换状态
- 评论按时间倒序展示
- 评论支持任意层级回复

#### US-003：搜索视频

> 作为观众用户，
> 我希望快速找到特定主题的视频，
> 以便精准获取信息。

**验收标准**：

- 顶部搜索框支持键盘 / 点击触发
- 搜索结果支持类型、日期、时长筛选
- 关键词高亮
- 搜索无结果时显示友好提示

#### US-004：关注创作者

> 作为观众用户，
> 我希望订阅喜欢的创作者，
> 以便第一时间看到他们的新作品。

**验收标准**：

- 频道主页有"订阅"按钮
- 订阅状态可切换（订阅/已订阅）
- 侧边栏"订阅"列表显示已订阅频道

#### US-005：与创作者私信

> 作为粉丝用户，
> 我希望私下联系感兴趣的创作者，
> 以便建立深度交流。

**验收标准**：

- 频道主页有"发私信"按钮
- 创建会话自动跳转到对话窗口
- 消息发送成功有反馈
- 对方自动回复有"正在输入"动画

### 5.2 创作者用户故事

#### US-006：查看数据

> 作为创作者用户，
> 我希望直观看到自己频道的数据表现，
> 以便了解内容运营情况。

**验收标准**：

- 创作者后台显示 4 个核心指标卡（观看/订阅/视频/收益）
- 显示最近视频表现表格
- 数据趋势有可视化图表

#### US-007：上传视频

> 作为创作者用户，
> 我希望便捷地发布视频作品，
> 以便快速分享内容。

**验收标准**：

- 4 步骤表单清晰
- 上传进度可视化
- 表单字段必填校验
- 封面缩略图可裁剪

#### US-008：管理评论

> 作为创作者用户，
> 我希望高效处理评论，
> 以便维护社区氛围。

**验收标准**：

- 评论列表清晰展示
- 支持置顶 / 删除操作
- 一键标记已读

### 5.3 通用用户故事

#### US-009：跨设备使用

> 作为用户，
> 我希望在手机、平板、电脑上都能使用，
> 以便随时随地访问。

**验收标准**：

- 桌面（≥1280px）：完整侧边栏 + 三列布局
- 平板（768-1280px）：mini 侧边栏
- 手机（<768px）：抽屉式侧边栏 + 单列布局

#### US-010：使用键盘快捷键

> 作为高效用户，
> 我希望通过键盘快捷键操作播放器，
> 以便提升使用效率。

**验收标准**：

- K / Space：播放暂停
- J / L：±10 秒
- M：静音
- F：全屏
- /：聚焦搜索

---

## 6. 业务流程

### 6.1 用户观看视频流程

```
┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐
│  打开   │   │  浏览   │   │  进入   │   │  观看   │   │  互动   │
│  首页   │──▶│  推荐   │──▶│  详情   │──▶│  视频   │──▶│  评论   │
│         │   │  视频   │   │  页     │   │         │   │  点赞   │
└─────────┘   └─────────┘   └─────────┘   └─────────┘   └─────────┘
                                                    │
                                                    ▼
                                            ┌─────────┐
                                            │  查看   │
                                            │  推荐   │
                                            │  视频   │
                                            └─────────┘
```

### 6.2 创作者上传视频流程

```
┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐
│  进入   │   │  上传   │   │  填写   │   │  高级   │   │  预览   │
│  上传   │──▶│  文件   │──▶│  基本   │──▶│  设置   │──▶│  发布   │
│  页     │   │         │   │  信息   │   │         │   │         │
└─────────┘   └─────────┘   └─────────┘   └─────────┘   └─────────┘
```

### 6.3 私信交流流程

```
┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐
│  进入   │   │  选择   │   │  发送   │   │  对方   │   │  显示   │
│  私信   │──▶│  会话   │──▶│  消息   │──▶│  自动   │──▶│  回复   │
│  列表   │   │         │   │         │   │  回复   │   │  消息   │
└─────────┘   └─────────┘   └─────────┘   └─────────┘   └─────────┘
```

### 6.4 用户首次访问流程

```
┌─────────┐   ┌─────────┐   ┌─────────┐
│  访问   │   │  浏览   │   │  登录   │
│  首页   │──▶│  内容   │──▶│  后可   │
│         │   │  (无需  │   │  评论   │
│         │   │   登录) │   │  私信   │
└─────────┘   └─────────┘   └─────────┘
```

---

## 7. 页面详细说明

### 7.1 首页（Home）

**URL**：`#/`

**布局**：

- 顶部筛选 chips（11 个分类）
- 视频网格（4 列响应式）
- 加载更多按钮

**核心组件**：

- `FilterChips`：分类切换
- `VideoCard`：视频卡片
- `Sidebar`：侧边导航

**数据接口**：

- `GET /video/loadRecommendVideo` - 加载推荐视频

### 7.2 视频详情页（Video Detail）

**URL**：`#/watch?v={videoId}`

**布局**：

- 左主区（70%）：播放器 + 视频信息 + 评论区
- 右推荐栏（30%）：相关视频

**核心组件**：

- `ArtPlayer`：视频播放器
- `EndScreen`：视频结束推荐卡片
- `CommentTree`：多级评论树
- `RecommendList`：推荐视频列表

**数据接口**：

- `GET /video/getVideoInfo` - 视频详情
- `GET /comment/loadComment` - 加载评论
- `GET /video/getVideoRecommend` - 相关推荐
- `POST /comment/postComment` - 发评论
- `POST /userAction/doAction` - 点赞/投币/收藏

**键盘快捷键**：K/J/L/M/F

### 7.3 频道主页（Channel）

**URL**：`#/channel?uid={userId}`

**布局**：

- 顶部 Banner（200px）
- 头像 + 昵称 + 订阅按钮
- 6 个 Tab（主页/视频/播放列表/社区/关于）
- 视频网格

**核心交互**：

- 订阅按钮（订阅/已订阅）
- 发私信按钮（新增）
- 分享按钮

### 7.4 创作者后台（Studio）

**URL**：`#/studio`

**布局**：

- 左侧菜单（仪表盘/内容/分析/评论/设置）
- 主区域：4 个数据卡片 + 视频表现表格

**数据指标**：

- 总观看次数
- 订阅变化
- 视频数
- 点赞数

### 7.5 上传视频页（Upload）

**URL**：`#/upload`

**4 步骤流程**：

1. **上传文件**：拖拽或选择文件（支持 MP4/MOV/AVI，最大 2GB）
2. **基本信息**：封面/标题/简介/标签/分类
3. **高级设置**：可见性/版权/字幕/评论开关
4. **预览发布**：最终预览卡片

### 7.6 消息中心（Messages）

**URL**：`#/messages`

**4 个分类**：

- 全部消息
- 系统通知
- 互动消息（点赞/评论/收藏）
- 活动（关注）

### 7.7 私信列表（Private Messages）— 新增

**URL**：`#/messages/private`

**布局**：

- 会话列表（360px）：头像、昵称、最后消息、未读数
- 对话窗口（自适应）：消息气泡、输入框

### 7.8 对话窗口（Conversation）— 新增

**URL**：`#/messages/conversation?sessionId={id}`

**功能**：

- 实时聊天（模拟 WebSocket）
- 发送消息（Enter 发送，Shift+Enter 换行）
- 对方正在输入动画
- 智能自动回复
- 自动滚动到底部
- 移动端返回按钮

---

## 8. 新增功能说明（私信系统）

### 8.1 为什么新增私信？

| 原因             | 说明                           |
| -------------- | ---------------------------- |
| **YouTube 缺失** | YouTube 私信功能很弱，需要订阅才能发       |
| **B 站缺失**      | B 站几乎没有私信，只能评论互动             |
| **差异化亮点**      | ViewHub 借此形成独立特色             |
| **无需后端改动**     | 完全用 localStorage 实现，前后端可独立开发 |

### 8.2 数据模型

#### Session（会话）

```javascript
{
  sessionId: 's_001',              // 会话唯一 ID
  participants: ['u_005', 'u_002'], // 参与用户
  lastMessage: '最新消息预览',      // 会话列表显示
  unreadCount: 2,                  // 未读数
  updatedAt: 1699876543000          // 最近更新时间
}
```

#### Message（消息）

```javascript
{
  messageId: 'm_001',             // 消息唯一 ID
  sessionId: 's_001',            // 所属会话
  senderId: 'u_002',              // 发送者
  receiverId: 'u_005',            // 接收者
  content: '你好，看到你关注了我',  // 消息内容
  createdAt: 1699876543000,      // 发送时间
  readed: true                    // 是否已读
}
```

### 8.3 API 函数

| 函数                                            | 用途         |
| --------------------------------------------- | ---------- |
| `getChatSessions()`                           | 获取当前用户所有会话 |
| `getChatMessages(sessionId)`                  | 获取会话的所有消息  |
| `sendChatMessage(sessionId, content)`         | 发送消息       |
| `createChatSession(otherUserId)`              | 创建或获取会话    |
| `markSessionRead(sessionId)`                  | 标记会话已读     |
| `getUnreadChatCount()`                        | 获取未读总数     |
| `simulateAutoReply(sessionId, msg, callback)` | 模拟对方自动回复   |

### 8.4 智能回复规则

```javascript
const AUTO_REPLY_RULES = [
    { keywords: ['你好', 'hi', 'hello'], replies: [...] },
    { keywords: ['合作', '商务'], replies: [...] },
    { keywords: ['谢谢', '感谢'], replies: [...] },
    { keywords: ['前端', 'react'], replies: [...] },
    // 共 6 组规则 + 默认回复池
];
```

### 8.5 升级到真实后端

将 `api/chat.js` 的 localStorage 操作替换为 WebSocket：

```javascript
const ws = new WebSocket('wss://your-domain.com/im');

ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    handleIncomingMessage(msg);
};

function sendChatMessage(sessionId, content) {
    ws.send(JSON.stringify({ type: 'message', sessionId, content }));
}
```

---

## 9. 数据模型建议（开发参考）

> 这是基于前端需求反推出的数据模型建议，后端开发者可作为实现参考。

### 9.1 核心实体关系

```
用户 (User)
├── 创建 (1:N) → 视频 (Video)
├── 发送 (1:N) → 评论 (Comment)
├── 参与 (M:N) → 会话 (ChatSession)
├── 发送 (1:N) → 消息 (ChatMessage)
├── 拥有 (1:N) → 弹幕 (Danmaku)
├── 执行 (1:N) → 用户行为 (UserAction)
├── 拥有 (1:N) → 播放历史 (PlayHistory)
├── 订阅 (M:N) → 用户 (User) [关注关系]
└── 收藏 (M:N) → 视频 (Video)

视频 (Video)
├── 属于 (N:1) → 分类 (Category)
├── 拥有 (1:N) → 评论 (Comment)
├── 拥有 (1:N) → 弹幕 (Danmaku)
├── 拥有 (1:N) → 视频分P (VideoPart)
└── 属于 (N:1) → 用户 (User) [创作者]
```

### 9.2 建议的表结构

#### users（用户表）

| 字段            | 类型              | 说明     |
| ------------- | --------------- | ------ |
| user_id       | varchar(32) PK  | 用户 ID  |
| nickname      | varchar(64)     | 昵称     |
| email         | varchar(128) UK | 邮箱     |
| password_hash | varchar(256)    | 密码哈希   |
| avatar        | varchar(256)    | 头像 URL |
| introduction  | text            | 个人简介   |
| sex           | tinyint         | 性别     |
| birthday      | date            | 生日     |
| theme         | tinyint         | 主题     |
| fans_count    | int             | 粉丝数    |
| focus_count   | int             | 关注数    |
| coin_count    | int             | 硬币数    |
| status        | tinyint         | 状态     |
| created_at    | datetime        | 注册时间   |
| updated_at    | datetime        | 更新时间   |

#### videos（视频表）

| 字段             | 类型             | 说明     |
| -------------- | -------------- | ------ |
| video_id       | varchar(32) PK | 视频 ID  |
| user_id        | varchar(32) FK | 上传者    |
| video_name     | varchar(255)   | 视频标题   |
| video_cover    | varchar(256)   | 封面 URL |
| p_category_id  | int FK         | 一级分类   |
| category_id    | int FK         | 二级分类   |
| tags           | varchar(512)   | 标签     |
| introduction   | text           | 简介     |
| duration       | int            | 时长（秒）  |
| play_count     | int            | 播放量    |
| like_count     | int            | 点赞数    |
| danmu_count    | int            | 弹幕数    |
| comment_count  | int            | 评论数    |
| coin_count     | int            | 投币数    |
| collect_count  | int            | 收藏数    |
| status         | tinyint        | 状态（0=转码中，1=转码失败，2=待审核，3=已发布，4=审核不通过，5=已隐藏）|
| recommend_type | tinyint        | 推荐类型   |
| review_reason  | varchar(500)   | 审核不通过原因（status=4 时记录）|
| audit_time     | datetime       | 审核时间       |
| auditor_id     | varchar(32) FK | 审核人（管理员 ID）|
| created_at     | datetime       | 发布时间   |
| updated_at     | datetime       | 更新时间   |

#### categories（分类表）

| 字段            | 类型             | 说明    |
| ------------- | -------------- | ----- |
| category_id   | int PK         | 分类 ID |
| parent_id     | int            | 父分类   |
| category_code | varchar(64) UK | 分类代码  |
| category_name | varchar(64)    | 分类名   |
| icon          | varchar(256)   | 图标    |
| sort          | int            | 排序    |

#### video_parts（视频分P）

| 字段         | 类型             | 说明       |
| ---------- | -------------- | -------- |
| part_id    | varchar(32) PK | 分P ID    |
| video_id   | varchar(32) FK | 所属视频     |
| file_name  | varchar(255)   | 文件名      |
| file_index | int            | 分P 序号    |
| duration   | int            | 时长（秒）    |
| file_url   | varchar(256)   | 视频文件 URL |

#### comments（评论表）

| 字段            | 类型             | 说明          |
| ------------- | -------------- | ----------- |
| comment_id    | varchar(32) PK | 评论 ID       |
| video_id      | varchar(32) FK | 视频 ID       |
| user_id       | varchar(32) FK | 评论者         |
| p_comment_id  | varchar(32) FK | 父评论（0 = 顶级） |
| reply_user_id | varchar(32) FK | 回复对象        |
| content       | text           | 评论内容        |
| img_path      | varchar(256)   | 图片          |
| top_type      | tinyint        | 置顶          |
| like_count    | int            | 点赞数         |
| hate_count    | int            | 点踩数         |
| status        | tinyint        | 状态          |
| created_at    | datetime       | 评论时间        |

#### danmaku（弹幕表）

| 字段       | 类型             | 说明           |
| -------- | -------------- | ------------ |
| danmu_id | varchar(32) PK | 弹幕 ID        |
| video_id | varchar(32) FK | 视频 ID        |
| part_id  | varchar(32) FK | 分P ID        |
| user_id  | varchar(32) FK | 发送者          |
| content  | varchar(255)   | 弹幕内容         |
| time     | int            | 出现时间（秒）      |
| color    | varchar(16)    | 颜色           |
| position | tinyint        | 位置（滚动/顶部/底部） |

#### user_actions（用户行为）

| 字段          | 类型                  | 说明                 |
| ----------- | ------------------- | ------------------ |
| action_id   | bigint PK           | 行为 ID              |
| user_id     | varchar(32) FK      | 用户                 |
| video_id    | varchar(32) FK      | 视频                 |
| comment_id  | varchar(32) FK NULL | 评论                 |
| action_type | tinyint             | 类型（1 点赞 2 投币 3 收藏） |
| created_at  | datetime            | 行为时间               |

#### focus（关注关系）

| 字段            | 类型             | 说明    |
| ------------- | -------------- | ----- |
| focus_id      | bigint PK      | 关系 ID |
| user_id       | varchar(32) FK | 关注者   |
| focus_user_id | varchar(32) FK | 被关注者  |
| created_at    | datetime       | 关注时间  |

#### collections（收藏）

| 字段                  | 类型             | 说明    |
| ------------------- | -------------- | ----- |
| collection_id       | bigint PK      | 收藏 ID |
| user_id             | varchar(32) FK | 用户    |
| video_id            | varchar(32) FK | 视频    |
| collection_group_id | int FK         | 收藏分组  |
| created_at          | datetime       | 收藏时间  |

#### play_history（播放历史）

| 字段           | 类型             | 说明    |
| ------------ | -------------- | ----- |
| history_id   | bigint PK      | 历史 ID |
| user_id      | varchar(32) FK | 用户    |
| video_id     | varchar(32) FK | 视频    |
| watched_time | int            | 已观看时长 |
| watched_at   | datetime       | 观看时间  |

#### chat_sessions（私信会话）

| 字段           | 类型             | 说明     |
| ------------ | -------------- | ------ |
| session_id   | varchar(32) PK | 会话 ID  |
| user_a       | varchar(32) FK | 参与者 A  |
| user_b       | varchar(32) FK | 参与者 B  |
| last_message | text           | 最新消息预览 |
| unread_a     | int            | A 的未读数 |
| unread_b     | int            | B 的未读数 |
| updated_at   | datetime       | 最近消息时间 |

#### chat_messages（私信消息）

| 字段          | 类型             | 说明            |
| ----------- | -------------- | ------------- |
| message_id  | varchar(32) PK | 消息 ID         |
| session_id  | varchar(32) FK | 会话 ID         |
| sender_id   | varchar(32) FK | 发送者           |
| receiver_id | varchar(32) FK | 接收者           |
| content     | text           | 消息内容          |
| msg_type    | tinyint        | 类型（1 文字 2 图片） |
| readed      | tinyint        | 是否已读          |
| created_at  | datetime       | 发送时间          |

#### user_messages（系统消息）

| 字段           | 类型                  | 说明                      |
| ------------ | ------------------- | ----------------------- |
| message_id   | varchar(32) PK      | 消息 ID                   |
| user_id      | varchar(32) FK      | 接收用户                    |
| message_type | tinyint             | 类型（1 系统 2 点赞 3 收藏 4 评论） |
| video_id     | varchar(32) FK NULL | 相关视频                    |
| send_user_id | varchar(32) FK NULL | 发送用户                    |
| content      | text                | 消息内容                    |
| readed       | tinyint             | 是否已读                    |
| created_at   | datetime            | 发送时间                    |

#### video_series（视频系列）

| 字段 | 类型 | 说明 |
|------|------|------|
| series_id | varchar(32) PK | 系列 ID |
| user_id | varchar(32) FK | 创建者用户 ID |
| series_name | varchar(255) | 系列名称 |
| series_intro | text | 系列简介 |
| sort | int | 排序（升序）|
| created_at | datetime | 创建时间 |
| updated_at | datetime | 更新时间 |

#### video_series_rel（视频系列关系）

| 字段 | 类型 | 说明 |
|------|------|------|
| rel_id | bigint PK | 关系 ID |
| series_id | varchar(32) FK | 系列 ID |
| video_id | varchar(32) FK | 视频 ID |
| sort | int | 视频排序（升序）|
| created_at | datetime | 添加时间 |

#### sys_settings（系统设置）

| 字段 | 类型 | 说明 |
|------|------|------|
| setting_key | varchar(64) PK | 配置键（主键）|
| setting_value | text | 配置值 |
| description | varchar(255) | 配置描述 |
| updated_at | datetime | 更新时间 |

**预置配置项**：

| setting_key | 说明 | 示例值 |
|------------|------|--------|
| registerCoinCount | 注册赠送硬币数 | 5 |
| commentOpen | 是否开启评论 | true |
| danmuOpen | 是否开启弹幕 | true |
| videoAudit | 视频是否需要审核 | true |
| maxVideoSize | 视频最大尺寸（MB）| 2048 |
| maxVideoDuration | 视频最大时长（秒）| 43200 |
| siteName | 站点名称 | ViewHub |
| siteDescription | 站点描述 | 视频分享平台 |

---

## 10. 接口契约建议（开发参考）

> 这是基于前端需求反推出的接口清单，后端开发者可作为实现参考。

### 10.1 通用响应格式

```json
{
  "code": 200,
  "data": { },
  "info": "success"
}
```

| 字段   | 类型     | 说明   |
| ---- | ------ | ---- |
| code | int    | 状态码  |
| data | object | 业务数据 |
| info | string | 提示信息 |

### 10.2 通用错误码

| 错误码 | 含义    |
| --- | ----- |
| 200 | 成功    |
| 400 | 参数错误  |
| 401 | 未登录   |
| 403 | 无权限   |
| 404 | 资源不存在 |
| 500 | 服务器错误 |
| 901 | 登录态失效 |

### 10.3 接口清单

#### 账号模块

| 接口    | 方法   | 路径                          | 说明         |
| ----- | ---- | --------------------------- | ---------- |
| 登录    | POST | `/account/login`            | 邮箱密码登录     |
| 登出    | POST | `/account/logout`           | 退出登录       |
| 自动登录  | GET  | `/account/autoLogin`        | Cookie 登录态 |
| 发送验证码 | POST | `/account/sendEmailCode`    | 邮箱验证码      |
| 用户统计  | GET  | `/account/getUserCountInfo` | 关注/粉丝/硬币数  |

#### 分类模块

| 接口   | 方法  | 路径                          | 说明   |
| ---- | --- | --------------------------- | ---- |
| 全部分类 | GET | `/category/loadAllCategory` | 树形分类 |

#### 系统设置

| 接口   | 方法  | 路径                       | 说明    |
| ---- | --- | ------------------------ | ----- |
| 全局设置 | GET | `/sysSetting/getSetting` | 注册送币等 |

#### 视频模块

| 接口   | 方法  | 路径                           | 说明    |
| ---- | --- | ---------------------------- | ----- |
| 推荐视频 | GET | `/video/loadRecommendVideo`  | 首页推荐  |
| 分类视频 | GET | `/video/loadVideo`           | 按分类   |
| 视频详情 | GET | `/video/getVideoInfo`        | 视频信息  |
| 视频分P | GET | `/video/loadVideoPList`      | 分P 列表 |
| 搜索   | GET | `/video/search`              | 关键词搜索 |
| 相关推荐 | GET | `/video/getVideoRecommend`   | 相关视频  |
| 热门榜单 | GET | `/video/loadHotVideoList`    | 全站热门  |
| 热搜词  | GET | `/video/getSearchKeywordTop` | 热搜关键词 |

#### 评论模块

| 接口   | 方法   | 路径                          | 说明      |
| ---- | ---- | --------------------------- | ------- |
| 加载评论 | GET  | `/comment/loadComment`      | 视频评论列表  |
| 发评论  | POST | `/comment/postComment`      | 发表评论    |
| 删除评论 | POST | `/comment/userDelComment`   | 删除自己的评论 |
| 置顶评论 | POST | `/comment/topComment`       | UP 主置顶  |
| 取消置顶 | POST | `/comment/cancelTopComment` | 取消置顶    |

#### 弹幕模块

| 接口   | 方法   | 路径                 | 说明   |
| ---- | ---- | ------------------ | ---- |
| 加载弹幕 | GET  | `/danmu/loadDanmu` | 视频弹幕 |
| 发弹幕  | POST | `/danmu/postDanmu` | 发送弹幕 |

#### 用户行为模块

| 接口   | 方法   | 路径                     | 说明       |
| ---- | ---- | ---------------------- | -------- |
| 行为操作 | POST | `/userAction/doAction` | 点赞/收藏/投币 |

#### 播放历史

| 接口   | 方法   | 路径                      | 说明   |
| ---- | ---- | ----------------------- | ---- |
| 加载历史 | GET  | `/history/loadHistory`  | 观看历史 |
| 删除历史 | POST | `/history/delHistory`   | 删除单条 |
| 清空历史 | POST | `/history/cleanHistory` | 清空全部 |

#### 消息中心

| 接口   | 方法   | 路径                             | 说明    |
| ---- | ---- | ------------------------------ | ----- |
| 未读数  | GET  | `/message/getNoReadCount`      | 总未读数  |
| 未读分组 | GET  | `/message/getNoReadCountGroup` | 按类型分组 |
| 加载消息 | GET  | `/message/loadMessage`         | 消息列表  |
| 删除消息 | POST | `/message/delMessage`          | 删除消息  |
| 全部已读 | POST | `/message/readAll`             | 标记已读  |

#### 创作者后台

| 接口   | 方法   | 路径                                     | 说明     |
| ---- | ---- | -------------------------------------- | ------ |
| 投稿视频 | POST | `/ucenter/postVideo`                   | 发布视频   |
| 编辑视频 | POST | `/ucenter/saveVideoInteraction`        | 修改视频信息 |
| 视频详情 | GET  | `/ucenter/getVideoByVideoId`           | 编辑时获取  |
| 视频列表 | GET  | `/ucenter/loadVideoList`               | 已发布视频  |
| 视频统计 | GET  | `/ucenter/getVideoCountInfo`           | 视频数统计  |
| 数据统计 | GET  | `/ucenter/getActualTimeStatisticsInfo` | 实时数据   |
| 周数据  | GET  | `/ucenter/getWeekStatisticsInfo`       | 周数据    |

#### 个人主页（频道）

| 接口   | 方法   | 路径                          | 说明      |
| ---- | ---- | --------------------------- | ------- |
| 用户信息 | GET  | `/uhome/getUserInfo`        | 频道信息    |
| 用户视频 | GET  | `/uhome/loadVideoList`      | TA 的视频  |
| 更新资料 | POST | `/uhome/updateUserInfo`     | 修改个人资料  |
| 关注   | POST | `/uhome/focus`              | 关注用户    |
| 取消关注 | POST | `/uhome/cancelFocus`        | 取消关注    |
| 关注列表 | GET  | `/uhome/loadFocusList`      | TA 关注的人 |
| 粉丝列表 | GET  | `/uhome/loadFansList`       | TA 的粉丝  |
| 收藏列表 | GET  | `/uhome/loadUserCollection` | TA 的收藏  |

#### 视频上传

| 接口   | 方法   | 路径                        | 说明      |
| ---- | ---- | ------------------------- | ------- |
| 预上传  | POST | `/file/preUploadVideo`    | 初始化分片上传 |
| 上传分片 | POST | `/file/uploadVideo`       | 上传分片    |
| 删除分片 | POST | `/file/delUploadVideo`    | 取消上传    |
| 已传分片 | GET  | `/file/getUploadedChunks` | 断点续传    |
| 上传图片 | POST | `/file/uploadImage`       | 封面图     |

### 10.4 接口设计原则

| 原则   | 说明                      |
| ---- | ----------------------- |
| 统一前缀 | 所有接口 `/api/xxx` 前缀      |
| 鉴权   | 除登录接口外，需携带用户 Token      |
| 响应格式 | 统一 `{code, data, info}` |
| 错误处理 | 业务错误用 4xx，系统错误用 5xx     |
| 幂等性  | 写操作尽量支持幂等               |
| 分页   | 列表接口统一分页参数              |

---

## 11. 非功能需求

### 9.1 性能需求

| 指标     | 要求      | 实际                  |
| ------ | ------- | ------------------- |
| 首屏加载时间 | < 2 秒   | ~1 秒（mock 数据）       |
| 页面切换   | < 500ms | 即时                  |
| 视频启动   | < 3 秒   | < 2 秒（ArtPlayer 缓存） |
| 搜索响应   | < 1 秒   | 即时（mock）            |
| 包大小    | < 200KB | ~140KB              |

### 9.2 兼容性需求

| 平台             | 支持版本    |
| -------------- | ------- |
| Chrome         | 90+     |
| Safari         | 14+     |
| Edge           | 90+     |
| Firefox        | 88+     |
| 移动 Safari      | iOS 14+ |
| Chrome Android | 90+     |

### 9.3 响应式断点

| 设备  | 宽度         | 行为            |
| --- | ---------- | ------------- |
| 手机  | < 768px    | 单列 + 抽屉式侧边栏   |
| 平板  | 768-1280px | mini 侧边栏 + 多列 |
| 桌面  | ≥ 1280px   | 完整侧边栏 + 多列    |

### 9.4 安全需求

| 项目     | 实现                            |
| ------ | ----------------------------- |
| XSS 防护 | 所有用户输入用 `escapeHtml()` 转义     |
| CSRF   | HttpOnly Cookie 机制            |
| 鉴权     | 调用 `/account/autoLogin` 检查登录态 |
| 内容审核   | 视频发布前 AI + 人工审核               |

### 9.5 可维护性

| 项目   | 实现                 |
| ---- | ------------------ |
| 代码组织 | api / css / js 分目录 |
| 命名规范 | 驼峰 + 中文注释          |
| 接口契约 | 按本 PRD 第 10 章执行    |
| 文档完整 | README + 本 PRD     |

### 9.6 国际化

当前仅支持简体中文，预留 i18n 接口：

```javascript
// 未来扩展
const i18n = {
    'zh-CN': { home: '首页', watch: '观看' },
    'en-US': { home: 'Home', watch: 'Watch' },
};
```

---

## 12. 项目亮点

### 12.1 技术亮点

1. **完整的 IM 系统**：私信 + 智能回复 + 输入提示
2. **真实的播放器体验**：ArtPlayer + End Screen + 键盘快捷键
3. **多级评论嵌套**：递归渲染函数，支持任意层级回复
4. **响应式三档**：完整的桌面/平板/手机适配
5. **状态机完整**：空/加载/错误状态全覆盖

### 12.2 设计亮点

1. **YouTube 风格还原度 90%+**：颜色、字体、布局、交互全面对齐
2. **与 B 站彻底脱钩**：从 180px banner 到 56px 顶栏，从粉色蓝色到红黑灰
3. **细节打磨**：视频卡片 hover 进度条、键盘快捷键提示、消息气泡时间分组

### 12.3 业务亮点

1. **私信系统**：YouTube / B 站都没有的差异化功能
2. **End Screen 推荐**：完整的视频结束体验
3. **多级评论**：比 YouTube 单层回复更灵活

### 12.4 工程亮点

1. **零依赖打包**：纯 HTML + CSS + JS，无需 webpack / vite
2. **轻量化**：< 200KB 全包
3. **即开即用**：双击 index.html 即可运行
4. **易部署**：可直接托管在任意静态服务

---

## 13. 未来规划

### 13.1 短期（1-2 周）

- [ ] 实现后端基础服务（用户 / 视频 / 评论）
- [ ] 前后端联调
- [ ] 完善单元测试
- [ ] 接入真实 WebSocket 私信
- [ ] 性能优化（虚拟滚动 / 懒加载）

### 13.2 中期（1-2 月）

- [ ] 直播功能入口
- [ ] 视频字幕系统
- [ ] 暗色 / 浅色主题切换
- [ ] 国际化支持
- [ ] PWA 离线访问

### 13.3 长期（3+ 月）

- [ ] 推荐算法升级（接入 pgvector 向量召回）
- [ ] 视频转码与多清晰度
- [ ] 实时弹幕 WebSocket
- [ ] 移动 App（React Native / Flutter）

---

## 附录

### A. 名词解释

| 术语             | 解释                                   |
| -------------- | ------------------------------------ |
| **PRD**        | Product Requirements Document，产品需求文档 |
| **End Screen** | 视频播放结束时的推荐卡片                         |
| **千人千面**       | 不同用户看到不同的推荐内容                        |
| **MVVM**       | Model-View-ViewModel，前端架构模式          |
| **WebSocket**  | 全双工通信协议，用于实时消息                       |

### B. 参考资料

- 前端原型：`C:\Users\wzlca\Desktop\viewhub-youtube-frontend\`
- YouTube Design：https://www.youtube.com/
- ArtPlayer.js：https://artplayer.org/
- Element Plus：https://element-plus.org/
- 内部文档：见 `viewhub_youtube-docs/` 目录

### C. 文档变更历史

| 版本   | 日期      | 修改人         | 修改内容 |
| ---- | ------- | ----------- | ---- |
| v1.0 | 2025-01 | ViewHub 产品组 | 初始版本 |
| v2.0 | 2025-01 | ViewHub 产品组 | 从零开始视角重写（从零开始设计）；补充数据模型建议 + 接口契约建议；新增 sys_settings 表 |

---

**文档结束** | **ViewHub 产品组** | **2025-01**