/**
 * 应用入口（main.js）
 * 完全对标 viewhub App.vue 的设计：
 * - 自动登录
 * - 系统设置加载
 * - 分类加载
 * - 路由分发
 */

// ===== 应用状态（对标 Pinia store）=====
const AppState = {
    userInfo: null,
    sysSetting: {},
    categoryList: [],
    messageNoReadCount: 0,
    isLoggedIn: false,
    searchHistory: [],
};

// ===== 应用启动（对标 viewhub App.vue onBeforeMount）=====
async function bootstrap() {
    // 1. 加载本地用户信息
    const cachedUser = localStorage.getItem('userInfo');
    if (cachedUser) {
        try {
            const parsed = JSON.parse(cachedUser);
            // 兼容旧数据：currentUser → u_005
            if (parsed.userId === 'currentUser') {
                parsed.userId = 'u_005';
                localStorage.setItem('userInfo', JSON.stringify(parsed));
            }
            AppState.userInfo = parsed;
            AppState.isLoggedIn = true;
        } catch (e) {
            localStorage.removeItem('userInfo');
        }
    }

    // 2. 自动登录（对标 autoLogin）
    if (!AppState.isLoggedIn) {
        const user = await autoLogin();
        if (user) {
            AppState.userInfo = user;
            AppState.isLoggedIn = true;
        }
    }

    // 3. 加载系统设置
    const setting = await getSysSetting();
    if (setting) AppState.sysSetting = setting;

    // 4. 加载分类
    const categories = await loadAllCategory();
    if (categories) AppState.categoryList = categories;

    // 5. 加载未读消息数
    if (AppState.isLoggedIn) {
        const count = await getNoReadCount();
        AppState.messageNoReadCount = count;
    }

    // 6. 加载搜索历史
    const history = localStorage.getItem('searchHistory');
    if (history) {
        try {
            AppState.searchHistory = JSON.parse(history);
        } catch (e) {
            AppState.searchHistory = [];
        }
    }

    // 7. 启动路由
    Router.start();

    // 8. 渲染公共 UI
    renderLayout();
}

// ===== 路由（对标 viewhub router/index.ts）=====
const Router = {
    routes: {
        '/': { name: '首页', page: 'home' },
        '/watch': { name: '视频详情', page: 'video-detail' },
        '/results': { name: '搜索结果', page: 'search' },
        '/channel': { name: '频道', page: 'channel' },
        '/studio': { name: '创作者后台', page: 'studio' },
        '/upload': { name: '上传视频', page: 'upload' },
        '/messages': { name: '消息', page: 'messages' },
        '/history': { name: '观看历史', page: 'history' },
        '/subscriptions': { name: '订阅', page: 'subscriptions' },
        '/library': { name: '媒体库', page: 'library' },
        '/messages/private': { name: '私信', page: 'chat-list' },
        '/messages/conversation': { name: '对话', page: 'chat-conversation' },
        '/login': { name: '登录', page: 'login' },
    },

    currentPath: '/',

    start() {
        window.addEventListener('hashchange', () => this.handleRoute());
        this.handleRoute();
    },

    handleRoute() {
        const hash = location.hash.slice(1) || '/';
        const [path, queryString] = hash.split('?');
        const query = {};
        if (queryString) {
            queryString.split('&').forEach(kv => {
                const [k, v] = kv.split('=');
                query[k] = decodeURIComponent(v || '');
            });
        }

        this.currentPath = path;
        const route = this.routes[path] || this.routes['/'];
        Pages[route.page](query);
        updateActiveSidebar(path);
        window.scrollTo(0, 0);
    },

    navigate(path, query = {}) {
        let hash = path;
        const qs = Object.entries(query)
            .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
            .join('&');
        if (qs) hash += '?' + qs;
        location.hash = '#' + hash;
    },
};

// ===== 更新侧边栏激活状态 =====
function updateActiveSidebar(path) {
    document.querySelectorAll('.sidebar-item[data-route]').forEach(el => {
        const route = el.getAttribute('data-route');
        el.classList.toggle('active', route === path);
    });
}

// ===== 全局 UI 组件 =====
function renderLayout() {
    const root = document.getElementById('app');
    root.innerHTML = `
        <!-- Loading 遮罩 -->
        <div id="loadingOverlay" class="loading-overlay">
            <div class="loading-spinner"></div>
        </div>

        <!-- 顶栏 -->
        <header class="topbar" id="topbar">
            <div class="topbar-left">
                <button class="icon-btn" onclick="toggleSidebar()" title="菜单">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>
                    </svg>
                </button>
                <a href="#/" class="logo">
                    <div class="logo-icon">▶</div>
                    <span>ViewHub</span>
                </a>
            </div>
            <div class="topbar-center">
                <div class="search-container">
                    <div class="search-input-wrapper">
                        <input type="text" id="searchInput" placeholder="搜索"
                               onkeypress="if(event.key==='Enter') doSearch()" />
                    </div>
                    <button class="search-btn" onclick="doSearch()" title="搜索">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
                        </svg>
                    </button>
                </div>
                <button class="voice-btn" title="语音搜索">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/>
                    </svg>
                </button>
            </div>
            <div class="topbar-right">
                <a href="#/upload" class="upload-btn upload-btn-primary">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z"/>
                    </svg>
                    <span>创建</span>
                </a>
                <a href="#/messages" class="icon-btn" title="消息">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>
                    </svg>
                    ${AppState.messageNoReadCount > 0 ? `<span style="position:absolute;top:6px;right:6px;background:var(--brand-red);color:white;font-size:10px;padding:1px 5px;border-radius:10px;font-weight:600;">${AppState.messageNoReadCount}</span>` : ''}
                </a>
                <a href="#/messages/private" class="icon-btn" title="私信">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z"/>
                    </svg>
                    ${(() => {
                        const unread = getUnreadChatCount();
                        return unread > 0 ? `<span style="position:absolute;top:6px;right:6px;background:var(--brand-red);color:white;font-size:10px;padding:1px 5px;border-radius:10px;font-weight:600;">${unread}</span>` : '';
                    })()}
                </a>
                ${AppState.isLoggedIn ? `
                <div class="avatar" onclick="toggleUserMenu(event)" title="${AppState.userInfo.nickName}">
                    ${AppState.userInfo.nickName[0]}
                </div>
                <div class="user-menu" id="userMenu">
                    <a href="#/channel?uid=${AppState.userInfo.userId}" class="user-menu-header" style="text-decoration: none; color: inherit;">
                        <div class="avatar avatar-md">${AppState.userInfo.nickName[0]}</div>
                        <div class="user-menu-info">
                            <div class="user-menu-name">${AppState.userInfo.nickName}</div>
                            <div class="user-menu-email">@${AppState.userInfo.userId}</div>
                        </div>
                    </a>
                    <div class="user-menu-divider"></div>
                    <a href="#/studio" class="user-menu-item">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M3 3h18v2H3V3zm0 16h18v2H3v-2zM3 8h18v2H3V8zm0 4h18v2H3v-2z"/></svg>
                        <span>创作者后台</span>
                    </a>
                    <a href="#/library" class="user-menu-item">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z"/></svg>
                        <span>媒体库</span>
                    </a>
                    <a href="#/history" class="user-menu-item">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M3 12a9 9 0 109-9 9 9 0 00-9 9z M12 7v5l3 3"/></svg>
                        <span>观看记录</span>
                    </a>
                    <div class="user-menu-divider"></div>
                    <div class="user-menu-item" onclick="doLogout()" style="color: var(--text-secondary);">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/></svg>
                        <span>退出登录</span>
                    </div>
                </div>
                ` : `
                <a href="#/login" class="btn btn-outline" style="height:36px;">登录</a>
                `}
            </div>
        </header>

        <!-- 侧边栏 -->
        <aside class="sidebar" id="sidebar">
            <div class="sidebar-section">
                <a href="#/" class="sidebar-item" data-route="/">
                    <div class="sidebar-icon">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
                        </svg>
                    </div>
                    <span class="sidebar-label">首页</span>
                </a>
                <a href="#/subscriptions" class="sidebar-item" data-route="/subscriptions">
                    <div class="sidebar-icon">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M4 4h16v3H4zm0 7h16v3H4zm0 7h16v3H4z"/>
                        </svg>
                    </div>
                    <span class="sidebar-label">订阅</span>
                </a>
                <a href="#/library" class="sidebar-item" data-route="/library">
                    <div class="sidebar-icon">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M12 4v16m8-8H4"/>
                        </svg>
                    </div>
                    <span class="sidebar-label">媒体库</span>
                </a>
            </div>

            <div class="sidebar-divider"></div>

            <div class="sidebar-section">
                <div class="sidebar-title">我的 ></div>
                <a href="#/history" class="sidebar-item" data-route="/history">
                    <div class="sidebar-icon">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M3 12a9 9 0 109-9 9 9 0 00-9 9z M12 7v5l3 3"/>
                        </svg>
                    </div>
                    <span class="sidebar-label">历史记录</span>
                </a>
                <a href="#/results?keyword=watchlater" class="sidebar-item" data-route="/watchlater">
                    <div class="sidebar-icon">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M12 8v4l3 3M12 22a10 10 0 110-20 10 10 0 010 20z"/>
                        </svg>
                    </div>
                    <span class="sidebar-label">稍后观看</span>
                </a>
                <a href="#/results?keyword=liked" class="sidebar-item" data-route="/liked">
                    <div class="sidebar-icon">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M14 9V5a3 3 0 00-3-3l-4 9v11h11.28a2 2 0 002-1.7l1.38-9A2 2 0 0019.7 9H14z M7 22H4a2 2 0 01-2-2v-7a2 2 0 012-2h3"/>
                        </svg>
                    </div>
                    <span class="sidebar-label">赞过的视频</span>
                </a>
            </div>

            <div class="sidebar-divider"></div>

            <div class="sidebar-section">
                <div class="sidebar-title">订阅</div>
                <a href="#/channel?uid=u_001" class="sidebar-item">
                    <div class="sidebar-icon">
                        <div class="avatar avatar-sm" style="background: linear-gradient(135deg, #667eea, #764ba2);">前</div>
                    </div>
                    <span class="sidebar-label">前端早茶</span>
                </a>
                <a href="#/channel?uid=u_002" class="sidebar-item">
                    <div class="sidebar-icon">
                        <div class="avatar avatar-sm" style="background: linear-gradient(135deg, #f093fb, #f5576c);">AI</div>
                    </div>
                    <span class="sidebar-label">AI 实验室</span>
                </a>
                <a href="#/channel?uid=u_003" class="sidebar-item">
                    <div class="sidebar-icon">
                        <div class="avatar avatar-sm" style="background: linear-gradient(135deg, #4facfe, #00f2fe);">美</div>
                    </div>
                    <span class="sidebar-label">美食家小王</span>
                </a>
            </div>
        </aside>

        <!-- 主内容 -->
        <main class="main" id="mainContent">
            <!-- 路由页面渲染到这里 -->
        </main>
    `;

    // 点击外部关闭用户菜单
    document.addEventListener('click', (e) => {
        const menu = document.getElementById('userMenu');
        if (menu && !e.target.closest('.avatar') && !e.target.closest('.user-menu')) {
            menu.classList.remove('show');
        }
    });

    // 滚动时顶栏加深
    window.addEventListener('scroll', () => {
        const topbar = document.getElementById('topbar');
        if (topbar) topbar.classList.toggle('scrolled', window.scrollY > 20);
    });
}

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const isMobile = window.innerWidth <= 768;

    if (isMobile) {
        // 移动端：抽屉式弹出
        sidebar.classList.toggle('mobile-open');
        // 添加遮罩
        let mask = document.querySelector('.mobile-drawer-mask');
        if (!mask) {
            mask = document.createElement('div');
            mask.className = 'mobile-drawer-mask';
            document.body.appendChild(mask);
            mask.addEventListener('click', () => {
                sidebar.classList.remove('mobile-open');
                mask.classList.remove('show');
            });
        }
        mask.classList.toggle('show', sidebar.classList.contains('mobile-open'));
    } else {
        // 桌面端：折叠/展开
        sidebar.classList.toggle('collapsed');
    }
}

// 路由切换时关闭移动端抽屉
const _originalHandleRoute = Router.handleRoute;
Router.handleRoute = function() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) sidebar.classList.remove('mobile-open');
    const mask = document.querySelector('.mobile-drawer-mask');
    if (mask) mask.classList.remove('show');
    _originalHandleRoute.call(this);
};

function toggleUserMenu(e) {
    e.stopPropagation();
    const menu = document.getElementById('userMenu');
    if (menu) menu.classList.toggle('show');
}

function doSearch() {
    const input = document.getElementById('searchInput');
    const keyword = input?.value?.trim();
    if (!keyword) return;
    Router.navigate('/results', { keyword });
}

async function doLogout() {
    if (!confirm('确定要退出登录吗？')) return;
    await logout();
    AppState.userInfo = null;
    AppState.isLoggedIn = false;
    AppState.messageNoReadCount = 0;
    localStorage.removeItem('userInfo');
    renderLayout();
    Router.navigate('/');
}

// ===== 启动 =====
document.addEventListener('DOMContentLoaded', bootstrap);