# ViewHub YouTube 风格前端

> 基于 viewhub Java 后端接口，前端完全重做为 YouTube 风格

## 项目说明

这是一个独立的前端项目，**复用 viewhub 后端的所有 API 接口**，但前端视觉风格完全改造成 YouTube 2024 暗色版本。

- ✅ 后端接口：完全对标 `viewhub-front-web/src/utils/Api.ts`
- ✅ 数据结构：完全对标 `viewhub-front-web/src/types/api.ts`
- ✅ 前端样式：YouTube 2024 暗色版本（红 + 黑色 + Roboto 字体）
- ✅ 框架：纯 HTML + CSS + JS（无打包，开箱即用）

## 与 viewhub 后端的接口对应关系

所有 API 调用都封装在 `api/client.js` 中，与 viewhub 后端接口一一对应：

| 前端调用函数 | viewhub 后端 Controller | 接口路径 |
|------------|----------------------|---------|
| `loadRecommendVideo()` | VideoController | `GET /video/loadRecommendVideo` |
| `searchVideo(keyword)` | VideoController | `GET /video/search` |
| `getVideoInfo(videoId)` | VideoController | `GET /video/getVideoInfo` |
| `getVideoRecommend(keyword, videoId)` | VideoController | `GET /video/getVideoRecommend` |
| `loadHotVideoList(pageNo)` | VideoController | `GET /video/loadHotVideoList` |
| `loadComment(videoId, pageNo)` | VideoCommentController | `GET /comment/loadComment` |
| `postComment(data)` | VideoCommentController | `POST /comment/postComment` |
| `loadDanmu(videoId, fileId)` | VideoDanmuController | `GET /danmu/loadDanmu` |
| `postDanmu(data)` | VideoDanmuController | `POST /danmu/postDanmu` |
| `doUserAction(data)` | UserActionController | `POST /userAction/doAction` |
| `login(email, password)` | AccountController | `POST /account/login` |
| `logout()` | AccountController | `POST /account/logout` |
| `autoLogin()` | AccountController | `GET /account/autoLogin` |
| `loadAllCategory()` | CategoryController | `GET /category/loadAllCategory` |
| `getSysSetting()` | SysSettingController | `GET /sysSetting/getSetting` |
| `loadHistory()` | VideoPlayHistoryController | `GET /history/loadHistory` |
| `cleanHistory()` | VideoPlayHistoryController | `POST /history/cleanHistory` |
| `loadMessage(type)` | UserMessageController | `GET /message/loadMessage` |
| `getNoReadCount()` | UserMessageController | `GET /message/getNoReadCount` |
| `getUserHomeInfo(userId)` | UHomeController | `GET /uhome/getUserInfo` |
| `focusUser(userId)` | UHomeController | `POST /uhome/focus` |
| `cancelFocus(userId)` | UHomeController | `POST /uhome/cancelFocus` |
| `getUserCountInfo()` | AccountController | `GET /account/getUserCountInfo` |
| `loadUserCollection(userId)` | UHomeController | `GET /uhome/loadUserCollection` |

**完整接口清单**：`api/client.js` 顶部 `Api` 对象，**包含 60+ 接口**，与 viewhub 100% 对齐。

## 快速开始

### 方式 1：直接打开
```
双击 index.html 在浏览器中打开
```

### 方式 2：本地 HTTP 服务（推荐）
```bash
cd C:\Users\wzlca\Desktop\viewhub-youtube-frontend
python -m http.server 8080
```

浏览器打开 `http://localhost:8080`

### 方式 3：与 viewhub 后端联调
1. 启动 viewhub 后端服务（默认 8080 端口）
2. 修改 `api/client.js` 中的 `baseURL` 为 `http://localhost:8080/api`
3. 启动前端服务在另一个端口（如 3000）
4. 前端调用会通过 `/api` 代理转发到 viewhub 后端

## 项目结构

```
viewhub-youtube-frontend/
├── index.html              # 入口 HTML
├── README.md               # 本文档
├── api/                    # API 调用层（对标 viewhub Api.ts + Request.ts）
│   ├── mock.js            # Mock 数据（接口结构与 viewhub 后端一致）
│   ├── client.js          # API 客户端封装 + 业务 API 函数
│   └── chat.js            # 私信 API（localStorage 模拟）
├── css/
│   ├── style.css          # 全局样式（顶栏、侧边栏、按钮、表单）
│   ├── pages.css          # 页面专属样式（视频详情、搜索、上传等）
│   └── chat.css           # 私信样式（会话列表、聊天气泡）
└── js/
    ├── main.js            # 应用入口（路由、自动登录、布局）
    └── pages.js           # 所有页面组件（13 个页面）
```

## 已实现页面

| 页面 | 路由 | 功能 |
|------|------|------|
| 首页 | `#/` | 推荐视频 + 视频网格 |
| 视频详情 | `#/watch?v={id}` | 播放器 + 弹幕 + 简介 + 评论 + 推荐栏 |
| 搜索结果 | `#/results?keyword=` | 筛选侧栏 + 大卡片结果列表 |
| 频道主页 | `#/channel?uid=` | Banner + 头像 + Tab + 视频网格 |
| 创作者后台 | `#/studio` | 数据卡片 + 视频表现表 |
| 上传视频 | `#/upload` | 4 步骤表单（上传/信息/设置/预览） |
| 消息中心 | `#/messages` | 分类侧栏 + 消息列表 |
| 私信列表 | `#/messages/private` | 会话列表 + 对话窗口 |
| 单个对话 | `#/messages/conversation?sessionId=` | 实时聊天 + 发送消息 |
| 观看历史 | `#/history` | 按日期分组 + 清空按钮 |
| 订阅 | `#/subscriptions` | 订阅频道视频 |
| 媒体库 | `#/library` | 收藏 / 播放列表 |
| 登录 | `#/login` | 邮箱密码登录（mock 任意值通过） |

## 设计风格对比

### B 站风格（原 viewhub）
- 180px 顶部蓝色 banner
- 粉色 #fb7299 + 蓝色 #00AEEC
- 浅色背景 #ededed
- 头部 hover 放大 2 倍
- "硬币/投币/充电" 术语

### YouTube 风格（本项目）
- 56px 固定暗色顶栏
- 红色 #FF0000 + 暗灰
- 暗色背景 #0F0F0F
- 侧边栏导航 + 顶栏下拉菜单
- "订阅/点赞/分享" 术语
- "为你推荐" 算法驱动
- 顶部筛选 chips 切换视频分类

## 切换到真实 viewhub 后端

如果要把 mock 数据切换到真实后端：

### 步骤 1：修改 `api/client.js`
```js
class ApiClient {
    constructor() {
        // 改为真实后端地址
        this.baseURL = 'http://localhost:7071'; // viewhub-web 端口
        this.timeout = 10000;
    }
}
```

### 步骤 2：移除 Mock 数据调用
修改 `api/client.js` 中的 `request` 方法，改为真实 fetch：

```js
async request(config) {
    const { url, method = 'GET', params, ... } = config;
    const response = await fetch(this.baseURL + url, {
        method,
        credentials: 'include',  // 携带 HttpOnly Cookie
        headers: this.headers,
        body: method === 'POST' ? new URLSearchParams(params) : undefined,
    });
    const data = await response.json();
    return data;
}
```

### 步骤 3：解决跨域
viewhub 后端需要配置 CORS 允许前端域名访问。

## 与 viewhub 项目的对比

| 维度 | 原 viewhub 前端 | 本项目 |
|------|--------------|--------|
| 框架 | Vue 3 + Element Plus | 纯 HTML/CSS/JS |
| 构建 | Vite | 无需构建 |
| 状态管理 | Pinia | 简单 JS 对象 |
| 路由 | Vue Router | Hash 路由 |
| 视觉风格 | B 站风 | YouTube 风 |
| 后端 API | 复用 viewhub | 复用 viewhub |
| 包大小 | 大（含 Vue） | 小（< 100KB） |
| 上手难度 | 中等 | 简单 |

## 扩展建议

1. **集成播放器**：将 `<div class="video-player">` 替换为 ArtPlayer / Video.js
2. **WebSocket 弹幕**：连接 viewhub 后端的弹幕 WebSocket
3. **响应式适配**：继续优化移动端体验
4. **PWA 支持**：添加 manifest.json + service-worker
5. **SSR / Nuxt**：如果要做 SEO，可以迁移到 Nuxt 3
6. **私信 WebSocket 实时推送**：把 localStorage 替换为 WebSocket 实现实时聊天

---

## 已实现的高级功能

### 1. ArtPlayer 真实视频播放器

视频详情页已集成 **ArtPlayer.js**（CDN 引入），完整功能：

- ✅ 播放/暂停 / 进度条拖动
- ✅ 音量调节 / 全屏 / 画中画
- ✅ 倍速切换（0.5x ~ 2x）
- ✅ 画面旋转 / 镜像翻转
- ✅ 截图 / AirPlay / Chromecast
- ✅ 弹幕动画（动态生成的滑动弹幕）
- ✅ **End Screen 视频结束推荐卡片**（自动弹出）
- ✅ 主题色：YouTube 红 `#FF0000`

### 2. WebSocket 实时私信（模拟）

虽然前端没有真实 WebSocket 服务，但完整模拟了实时聊天的体验：

- ✅ **"对方正在输入..."** 动画（3 个跳动圆点）
- ✅ **智能自动回复**：根据用户消息关键词匹配不同风格的回复
- ✅ 延迟回复（800-2000ms 模拟真实打字时间）
- ✅ 自动滚动到底部

智能回复规则（`api/chat.js`）：
```js
{ keywords: ['你好'], replies: ['你好！很高兴收到你的消息 😊', ...] },
{ keywords: ['合作'], replies: ['可以聊聊，详细需求方便说一下吗？', ...] },
{ keywords: ['前端', 'react'], replies: ['前端框架我最近也在研究...', ...] },
// 共 6 组规则 + 默认回复池
```

### 3. 键盘快捷键

视频详情页支持 YouTube 风格的快捷键：

| 键 | 功能 |
|------|------|
| `K` / `Space` | 播放 / 暂停 |
| `J` | 后退 10 秒 |
| `L` | 前进 10 秒 |
| `M` | 静音 / 取消静音 |
| `F` | 进入 / 退出全屏 |
| `/` | 全局聚焦搜索框 |

页面底部有快捷键提示：
```
[K] 播放/暂停  [J] [L] ±10秒  [M] 静音  [F] 全屏
```

### 4. 响应式三档适配

| 断点 | 行为 |
|------|------|
| ≥ 1280px | 桌面端：完整侧边栏 + 三列布局 |
| 768-1280px | 平板：侧边栏收起为 mini 图标栏 |
| < 768px | 手机：侧边栏变抽屉（点击菜单按钮滑出） |

**手机端特性：**
- 视频详情页推荐栏移至下方
- 搜索页/消息页/创作者后台变单列布局
- 搜索结果缩略图占满宽度
- 上传步骤简化（只显示数字）

### 5. 完整的状态机

- **空状态**：私信、消息、搜索无结果都有友好的引导
- **加载状态**：旋转加载圈 + 加载文字
- **错误状态**：网络错误显示"重新加载"按钮
- **空头像占位**：连续消息不重复头像

### 6. 多级评论嵌套（参考 viewhub）

viewhub 的 `VideoCommentItem.vue` 用**组件自递归**实现任意层级评论，本项目用函数递归实现同样的效果：

```js
function renderCommentTree(c, depth = 0) {
    // 渲染当前评论
    const html = `<div class="comment-item">...</div>`;

    // 递归渲染子评论
    if (c.children && c.children.length > 0) {
        return html + c.children.map(child =>
            renderCommentTree(child, depth + 1)
        ).join('');
    }
    return html;
}
```

mock 数据已经构造了 4 级嵌套的评论树。

---

## 设计风格对比

## 新增功能：私信系统

> viewhub 后端**没有**私信功能，本项目独立实现了一套完整的私信系统。
> 数据存储在前端 `localStorage`，真实项目应替换为 WebSocket + 后端 IM 服务。

### 功能列表

- ✅ 会话列表（按时间倒序）
- ✅ 未读消息数标记
- ✅ 对话窗口（聊天气泡布局）
- ✅ 发送消息（自动滚动到底部）
- ✅ 标记已读
- ✅ 创建新会话
- ✅ 在用户主页"发私信"
- ✅ 在消息中心入口
- ✅ 顶栏快捷入口
- ✅ 响应式（移动端单栏）

### 数据模型

```javascript
// Session（会话）
{
  sessionId: 's_001',
  participants: ['u_005', 'u_002'],  // 参与用户
  lastMessage: '前端框架那期视频太赞了！',  // 最近消息预览
  unreadCount: 2,                          // 未读数
  updatedAt: 1699876543000                 // 最近更新时间
}

// Message（消息）
{
  messageId: 'm_001',
  sessionId: 's_001',
  senderId: 'u_002',                       // 发送者
  receiverId: 'u_005',                    // 接收者
  content: '你好，看到你关注了我',
  createdAt: 1699876543000,
  readed: true                             // 是否已读
}
```

### API 函数（`api/chat.js`）

```javascript
getChatSessions()              // 获取当前用户所有会话
getChatMessages(sessionId)     // 获取会话的所有消息
sendChatMessage(sessionId, content)  // 发送消息
createChatSession(otherUserId) // 创建/获取会话
markSessionRead(sessionId)     // 标记会话已读
getUnreadChatCount()           // 获取未读总数
```

### 切换到真实后端 IM 服务

真实项目应该用 WebSocket 实时通信，并把 `api/chat.js` 中的 localStorage 操作替换为：

```javascript
// 1. 建立 WebSocket 连接
const ws = new WebSocket('wss://your-domain.com/im');

// 2. 接收消息
ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    handleIncomingMessage(msg);
};

// 3. 发送消息
function sendChatMessage(sessionId, content) {
    ws.send(JSON.stringify({
        type: 'message',
        sessionId,
        content,
    }));
}
```

## 演示账号

- 任意邮箱 + 任意密码即可登录（mock 模式下）
- 推荐使用：`demo@viewhub.com` / `123456`

---

**项目地址**：`C:\Users\wzlca\Desktop\viewhub-youtube-frontend`
**对应后端**：`\\wsl.localhost\Ubuntu\home\tourist\viewhub_ts_latest\ViewHub\viewhub-end`