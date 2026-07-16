/**
 * 页面组件（对标 viewhub 的 views/）
 * 每个 Page 函数渲染一个完整页面到 #mainContent
 */

const Pages = {};

// ===== 共享：视频卡片 =====
function renderVideoCard(v, layout = 'grid') {
    if (layout === 'recommend') {
        return `
        <a href="#/watch?v=${v.videoId}" class="recommend-item">
            <div class="recommend-thumb" style="background: ${v.videoCover};">
                <div class="video-duration">${v.durationText}</div>
            </div>
            <div class="recommend-meta">
                <div class="recommend-title">${v.videoName}</div>
                <div class="recommend-channel">${v.nickName}</div>
                <div class="recommend-stats">${formatViews(v.playCount)} 次观看 · ${v.createTimeAgo}</div>
            </div>
        </a>
        `;
    }
    if (layout === 'horizontal') {
        return `
        <a href="#/watch?v=${v.videoId}" class="search-result">
            <div class="search-result-thumb" style="background: ${v.videoCover};">
                <div class="video-duration">${v.durationText}</div>
            </div>
            <div class="search-result-meta">
                <div class="search-result-title">${v.videoName}</div>
                <div class="search-result-stats">${formatViews(v.playCount)} 次观看 · ${v.createTimeAgo}</div>
                <div class="search-result-channel">
                    <div class="avatar avatar-sm" style="background: ${v.avatar};">${v.nickName[0]}</div>
                    <span>${v.nickName}</span>
                </div>
                <div class="search-result-desc">${v.introduction}</div>
            </div>
        </a>
        `;
    }
    return `
    <a href="#/watch?v=${v.videoId}" class="video-card">
        <div class="video-thumb-wrapper">
            <div class="video-thumb" style="background: ${v.videoCover};"></div>
            <div class="video-duration">${v.durationText}</div>
            <div class="video-progress"><div class="video-progress-bar" style="width: 35%;"></div></div>
        </div>
        <div class="video-info">
            <div class="avatar" style="background: ${v.avatar};">${v.nickName[0]}</div>
            <div class="video-meta">
                <div class="video-title">${v.videoName}</div>
                <div class="video-channel">${v.nickName}</div>
                <div class="video-stats">${formatViews(v.playCount)} 次观看 · ${v.createTimeAgo}</div>
            </div>
        </div>
    </a>
    `;
}

function formatViews(n) {
    if (n >= 10000) return (n / 10000).toFixed(1) + ' 万';
    return n.toLocaleString();
}

// ===== 共享组件：空状态 / 加载状态 / 错误状态 =====
function renderEmptyState(icon, title, description = '', actionText = '', actionUrl = '') {
    return `
        <div class="empty-state">
            <div class="empty-icon">${icon}</div>
            <div style="font-size: 18px; font-weight: 500; color: var(--text-primary); margin-bottom: 8px;">${title}</div>
            ${description ? `<div class="text-secondary mb-4">${description}</div>` : ''}
            ${actionText ? `<a href="${actionUrl}" class="btn btn-primary">${actionText}</a>` : ''}
        </div>
    `;
}

function renderLoadingState(message = '加载中...') {
    return `
        <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 80px 24px; gap: 16px;">
            <div class="loading-spinner"></div>
            <div class="text-secondary text-sm">${message}</div>
        </div>
    `;
}

function renderErrorState(title = '出错了', description = '请稍后重试', actionText = '重新加载', onClick = 'location.reload()') {
    return `
        <div class="empty-state">
            <div class="empty-icon">⚠️</div>
            <div style="font-size: 18px; font-weight: 500; color: var(--text-primary); margin-bottom: 8px;">${title}</div>
            <div class="text-secondary mb-4">${description}</div>
            <button class="btn btn-primary" onclick="${onClick}">${actionText}</button>
        </div>
    `;
}

// ===== 递归渲染评论树（支持任意层级）=====
// 参考 viewhub 项目 VideoCommentItem.vue 的递归组件思路
function renderCommentTree(c, depth = 0) {
    const isTopLevel = depth === 0;
    const avatarSize = isTopLevel ? 'avatar-md' : 'avatar-sm';

    const replyTarget = c.replyNickName
        ? `<span class="comment-reply-target">回复 <span class="comment-reply-nick">@${c.replyNickName}</span></span>`
        : '';

    const html = `
        <div class="comment-item ${isTopLevel ? 'comment-top' : 'comment-reply'}" data-depth="${depth}">
            <div class="${avatarSize}" style="background: ${c.avatar};">${c.nickName[0]}</div>
            <div class="comment-content">
                <div class="comment-meta">
                    <span class="comment-author-name">${c.nickName}</span>
                    ${replyTarget}
                    <span class="comment-time">${c.postTime}</span>
                </div>
                <div class="comment-text">${escapeHtml(c.content)}</div>
                <div class="comment-actions">
                    <div class="comment-action">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18.77,11h-4.23l1.52-4.94C16.38,5.03,15.54,4,14.38,4c-0.58,0-1.14,0.24-1.52,0.65L7,11H3v10h4h1h9.43 c1.06,0,1.98-0.67,2.19-1.61l1.34-6C21.23,12.95,20.18,11.85,18.77,11z"/></svg>
                        <span>${c.likeCount || ''}</span>
                    </div>
                    <div class="comment-action">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17,4h-1H6.57C5.5,4,4.59,4.67,4.38,5.61l-1.34,6C2.77,12.85,3.82,14,5.23,14h1.95l-1.84,6.14 C5.12,20.71,5.43,21.55,6.05,22c0.62,0.45,1.45,0.45,2.06,0L18,15.07V4z"/></svg>
                    </div>
                    <div class="comment-action">回复</div>
                </div>
            </div>
        </div>
    `;

    // 递归渲染子评论
    if (c.children && c.children.length > 0) {
        return html + '<div class="comment-replies">' +
            c.children.map(child => renderCommentTree(child, depth + 1)).join('') +
            '</div>';
    }
    return html;
}

// ===== 首页 =====
Pages.home = async function() {
    const main = document.getElementById('mainContent');
    main.innerHTML = `
        <div class="filter-chips">
            <div class="chip active" onclick="filterByCategory(this, '')">全部</div>
            <div class="chip" onclick="filterByCategory(this, 'music')">音乐</div>
            <div class="chip" onclick="filterByCategory(this, 'game')">游戏</div>
            <div class="chip" onclick="filterByCategory(this, 'knowledge')">知识</div>
            <div class="chip" onclick="filterByCategory(this, 'life')">生活</div>
            <div class="chip" onclick="filterByCategory(this, 'food')">美食</div>
            <div class="chip" onclick="filterByCategory(this, 'tech')">科技</div>
            <div class="chip" onclick="filterByCategory(this, 'sport')">体育</div>
            <div class="chip" onclick="filterByCategory(this, 'entertainment')">娱乐</div>
            <div class="chip" onclick="filterByCategory(this, 'study')">学习</div>
            <div class="chip" onclick="filterByCategory(this, 'travel')">旅游</div>
            <div class="chip" onclick="filterByCategory(this, 'pet')">宠物</div>
        </div>

        <h2 class="section-title">推荐视频</h2>
        <div class="video-grid" id="videoGrid"></div>

        <div class="text-center mt-6 mb-4">
            <button class="btn btn-outline" onclick="alert('实际项目中加载更多')">加载更多视频</button>
        </div>
    `;

    // 调用 viewhub 后端：loadRecommendVideo
    const videos = await loadRecommendVideo();
    document.getElementById('videoGrid').innerHTML = videos.map(renderVideoCard).join('');
};

window.filterByCategory = function(el, code) {
    document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
    el.classList.add('active');
    // 真实项目应重新调用搜索 API
    console.log('Filter by category:', code);
};

// ===== 视频详情 =====
Pages['video-detail'] = async function(query) {
    const videoId = query?.v || 'v_001';
    const main = document.getElementById('mainContent');
    main.innerHTML = `<div class="loading-spinner" style="margin: 100px auto;"></div>`;

    // 调用 viewhub 后端
    const data = await getVideoInfo(videoId);
    if (!data) {
        main.innerHTML = '<div class="text-center mt-6">视频不存在</div>';
        return;
    }
    const v = data.videoInfo;

    // 同时加载评论和推荐
    const [commentsRes, recommendVideos] = await Promise.all([
        loadComment(videoId, 1),
        getVideoRecommend(v.videoName, videoId),
    ]);

    main.innerHTML = `
        <div class="video-detail-layout">
            <div>
                <div class="video-player" id="videoPlayer"></div>

                <h1 class="video-title-h1">${v.videoName}</h1>

                <div class="video-actions-bar">
                    <div class="video-channel-info">
                        <a href="#/channel?uid=${v.userId}" class="avatar avatar-lg" style="background: ${v.avatar};">${v.nickName[0]}</a>
                        <div class="channel-meta">
                            <div class="channel-name">${v.nickName}</div>
                            <div class="channel-subs">12.3 万订阅者</div>
                        </div>
                        <button class="subscribe-btn" id="subscribeBtn" onclick="toggleSubscribe('${v.userId}', this)">订阅</button>
                    </div>
                    <div class="action-buttons">
                        <button class="action-btn ${v.likeCountActive ? 'liked' : ''}" onclick="toggleLike(this, '${v.videoId}')">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M18.77,11h-4.23l1.52-4.94C16.38,5.03,15.54,4,14.38,4c-0.58,0-1.14,0.24-1.52,0.65L7,11H3v10h4h1h9.43 c1.06,0,1.98-0.67,2.19-1.61l1.34-6c0.27-1.24-0.78-2.39-2.19-2.39z"/></svg>
                            <span>${formatViews(v.likeCount)}</span>
                        </button>
                        <button class="action-btn">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17,4h-1H6.57C5.5,4,4.59,4.67,4.38,5.61l-1.34,6C2.77,12.85,3.82,14,5.23,14h1.95l-1.84,6.14 C5.12,20.71,5.43,21.55,6.05,22c0.62,0.45,1.45,0.45,2.06,0L18,15.07V4z"/></svg>
                            <span>不喜欢</span>
                        </button>
                        <button class="action-btn">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M15,5.63L20.66,12L15,18.37V14h-1c-3.96,0-7.14,1-9.75,3.09c1.84-4.07,5.11-6.4,9.89-7.1l0.86-0.13V5.63 M14,3v6 C6.22,10.13,3.11,15.33,2,21c2.78-3.97,6.44-6,12-6v6l8-9L14,3L14,3z"/></svg>
                            <span>分享</span>
                        </button>
                        <button class="action-btn">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17,18v1H6V18H17 M17,16H6c-1.1,0-2,0.9-2,2v1c0,0.55,0.45,1,1,1h13c0.55,0,1-0.45,1-1v-1C19,16.9,18.1,16,17,16z M12,12c1.93,0,3.5-1.57,3.5-3.5C15.5,6.57,13.93,5,12,5S8.5,6.57,8.5,8.5C8.5,10.43,10.07,12,12,12z M12,7c0.83,0,1.5,0.67,1.5,1.5S12.83,10,12,10s-1.5-0.67-1.5-1.5S11.17,7,12,7z M19,7h-2c-0.55,0-1,0.45-1,1v9c0,0.55,0.45,1,1,1h2c0.55,0,1-0.45,1-1V8C20,7.45,19.55,7,19,7z"/></svg>
                            <span>稍后看</span>
                        </button>
                    </div>
                </div>

                <div class="video-description">
                    <div class="video-stats-line">
                        <span>${formatViews(v.playCount)} 次观看</span>
                        <span class="text-tertiary"> · </span>
                        <span>${v.createTime}</span>
                        <span class="text-tertiary"> · </span>
                        <span style="font-size: 12px;">
                            <span class="shortcut-hint">K</span> 播放/暂停
                            <span class="shortcut-hint">J</span>
                            <span class="shortcut-hint">L</span> ±10秒
                            <span class="shortcut-hint">M</span> 静音
                            <span class="shortcut-hint">F</span> 全屏
                        </span>
                    </div>
                    <div class="video-desc-text">${v.introduction}</div>
                    <div class="video-tags mt-3">
                        ${v.tags.split(',').map(t => `<span class="tag-chip">#${t.trim()}</span>`).join('')}
                    </div>
                </div>

                <div class="comments-section">
                    <div class="comments-header">
                        <div class="comments-title">评论 <span class="text-tertiary">${commentsRes.totalCount}</span></div>
                        <div class="text-secondary" style="font-size: 14px;">按最新排序 ▾</div>
                    </div>
                    <div class="comment-input">
                        <div class="avatar avatar-md" style="background: linear-gradient(135deg, #fb7299, #00aeec);">U</div>
                        <input type="text" placeholder="写下你的评论..." onclick="alert('实际项目打开评论弹窗')" />
                    </div>
                    <div id="commentList">
                        ${commentsRes.list.map(c => renderCommentTree(c, 0)).join('')}
                    </div>
                </div>
            </div>

            <div class="recommend-panel">
                <div class="tabs">
                    <div class="tab active">推荐</div>
                    <div class="tab">最新</div>
                </div>
                <div class="recommend-list">
                    ${recommendVideos.map(v => renderVideoCard(v, 'recommend')).join('')}
                </div>
            </div>
        </div>
    `;

    // 初始化 ArtPlayer 真实播放器
    initVideoPlayer(v, recommendVideos);
};

// ===== ArtPlayer 视频播放器初始化 + End Screen =====
let currentPlayer = null;
let currentRecommendList = [];

function initVideoPlayer(video, recommendVideos) {
    if (currentPlayer) {
        try { currentPlayer.destroy(); } catch (e) {}
        currentPlayer = null;
    }

    currentRecommendList = recommendVideos || [];
    const playerEl = document.getElementById('videoPlayer');
    if (!playerEl || typeof Artplayer === 'undefined') return;

    // 用一个公开的示例视频源（mock 环境用）
    const sampleVideos = [
        'https://artplayer.org/assets/sample/video.mp4',
        'https://media.w3.org/2010/05/sintel/trailer.mp4',
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    ];
    const videoUrl = sampleVideos[Math.floor(Math.random() * sampleVideos.length)];

    currentPlayer = new Artplayer({
        container: playerEl,
        url: videoUrl,
        title: video.videoName,
        poster: '',  // 真实项目用 video.videoCover
        volume: 0.8,
        isLive: false,
        muted: false,
        autoplay: false,
        pip: true,
        autoSize: true,
        screenshot: true,
        setting: true,
        loop: false,
        flip: true,
        playbackRate: true,
        aspectRatio: true,
        fullscreen: true,
        fullscreenWeb: true,
        miniProgressBar: true,
        mutex: true,
        backdrop: true,
        playsInline: true,
        autoPlayback: true,
        airplay: true,
        theme: '#FF0000',  // YouTube 红
        lang: 'zh-cn',
        icons: {
            volume: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>',
        },
        layers: [
            {
                html: '<div class="artplayer-danmuku-layer"></div>',
                style: { position: 'absolute', top: 0, left: 0, width: '100%', height: '70%', pointerEvents: 'none', zIndex: 30 },
                visible: true,
            }
        ],
        // 视频结束时的 End Screen
        contextmenu: [
            {
                html: '🎬 ViewHub - YouTube 风格',
                click: () => showToast('ViewHub 视频平台'),
            },
        ],
    });

    // 模拟弹幕
    let danmuInterval = null;
    currentPlayer.on('play', () => {
        if (!danmuInterval) {
            danmuInterval = setInterval(() => {
                const layer = playerEl.querySelector('.artplayer-danmuku-layer');
                if (!layer) return;
                const texts = ['前方高能', '终于等到', '三连支持', '讲解清楚', '学到了', '666', '马克'];
                const danmu = document.createElement('div');
                danmu.textContent = texts[Math.floor(Math.random() * texts.length)];
                danmu.style.cssText = `
                    position: absolute;
                    top: ${Math.random() * 80}%;
                    right: -100px;
                    color: #fff;
                    font-size: ${16 + Math.random() * 8}px;
                    text-shadow: 1px 1px 2px rgba(0,0,0,0.8);
                    white-space: nowrap;
                    transition: right 8s linear;
                `;
                layer.appendChild(danmu);
                requestAnimationFrame(() => {
                    danmu.style.right = '110%';
                });
                setTimeout(() => danmu.remove(), 8500);
            }, 800);
        }
    });

    currentPlayer.on('pause', () => {
        // 暂停时弹幕继续滑动
    });

    // End Screen：视频播放结束时显示
    currentPlayer.on('ended', () => {
        showEndScreen(playerEl, video, recommendVideos);
    });

    // 全局监听也兜底（防止 ended 事件未触发）
    currentPlayer.on('video:ended', () => {
        showEndScreen(playerEl, video, recommendVideos);
    });

    // 键盘快捷键
    initVideoKeyboardShortcuts(currentPlayer);
}

function showEndScreen(playerEl, currentVideo, recommendVideos) {
    // 移除已有的 End Screen
    const existing = playerEl.querySelector('.end-screen');
    if (existing) existing.remove();

    const endScreen = document.createElement('div');
    endScreen.className = 'end-screen';
    const rec = (recommendVideos || []).slice(0, 4);

    endScreen.innerHTML = `
        <div class="end-screen-mask"></div>
        <div class="end-screen-content">
            <div class="end-screen-title">视频已结束</div>
            <div class="end-screen-replay">
                <button class="end-screen-btn end-screen-replay-btn" onclick="replayCurrentVideo()">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/></svg>
                    <span>重新播放</span>
                </button>
                <button class="end-screen-btn end-screen-share-btn">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M15 5.63L20.66 12 15 18.37V14h-1c-3.96 0-7.14 1-9.75 3.09 1.84-4.07 5.11-6.4 9.89-7.1l.86-0.13V5.63 M14 3v6 C6.22,10.13 3.11,15.33 2,21c2.78-3.97 6.44-6,12-6v6l8-9L14,3L14,3z"/></svg>
                    <span>分享</span>
                </button>
            </div>
            <div class="end-screen-recommend">
                <div class="end-screen-recommend-title">为你推荐</div>
                <div class="end-screen-recommend-grid">
                    ${rec.map(v => `
                        <a href="#/watch?v=${v.videoId}" class="end-screen-rec-card">
                            <div class="end-screen-rec-thumb" style="background: ${v.videoCover};"></div>
                            <div class="end-screen-rec-title">${v.videoName}</div>
                            <div class="end-screen-rec-meta">${v.nickName} · ${v.createTimeAgo}</div>
                        </a>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
    playerEl.appendChild(endScreen);
}

window.replayCurrentVideo = function() {
    if (currentPlayer) {
        const screen = document.querySelector('.end-screen');
        if (screen) screen.remove();
        currentPlayer.seek(0);
        currentPlayer.play();
    }
};

// ===== 键盘快捷键 =====
function initVideoKeyboardShortcuts(player) {
    // 只在视频详情页生效
    document.addEventListener('keydown', function(e) {
        // 如果正在输入文字，不触发
        if (e.target.matches('input, textarea, [contenteditable]')) return;

        // 仅当播放器可见时
        const playerEl = document.getElementById('videoPlayer');
        if (!playerEl) return;

        switch (e.key.toLowerCase()) {
            case 'k':
                e.preventDefault();
                player.toggle();
                break;
            case 'j':
                e.preventDefault();
                player.seek(player.currentTime - 10);
                break;
            case 'l':
                e.preventDefault();
                player.seek(player.currentTime + 10);
                break;
            case 'm':
                e.preventDefault();
                player.muted = !player.muted;
                break;
            case 'f':
                e.preventDefault();
                player.fullscreen = !player.fullscreen;
                break;
            case ' ':
                if (playerEl.closest('#mainContent')) {
                    e.preventDefault();
                    player.toggle();
                }
                break;
            case '/':
                if (!e.target.matches('input, textarea')) {
                    e.preventDefault();
                    const searchInput = document.getElementById('searchInput');
                    if (searchInput) searchInput.focus();
                }
                break;
        }
    });
}

window.toggleLike = async function(btn, videoId) {
    btn.classList.toggle('liked');
    // 真实调用：doUserAction({ videoId, actionType: 1 })
    console.log('Toggle like:', videoId);
};

window.toggleSubscribe = async function(userId, btn) {
    const isSub = btn.classList.contains('subscribed');
    btn.classList.toggle('subscribed');
    btn.textContent = isSub ? '订阅' : '已订阅';
    // 真实调用：focusUser(userId) 或 cancelFocus(userId)
};

// ===== 搜索页 =====
Pages.search = async function(query) {
    const keyword = query?.keyword || '';
    const main = document.getElementById('mainContent');
    main.innerHTML = `<div class="loading-spinner" style="margin: 100px auto;"></div>`;

    // 调用 viewhub 后端：search
    const data = await searchVideo(keyword, query?.order, 1);

    main.innerHTML = `
        <div class="search-layout">
            <aside>
                <div class="filter-group">
                    <div class="filter-title">类型</div>
                    ${['视频', '频道', '播放列表'].map((t, i) => `
                        <label class="filter-option">
                            <span class="filter-radio ${i === 0 ? 'checked' : ''}"></span>
                            <span>${t}</span>
                        </label>
                    `).join('')}
                </div>
                <div class="filter-group">
                    <div class="filter-title">上传日期</div>
                    ${['不限', '今天', '本周', '本月', '今年'].map((t, i) => `
                        <label class="filter-option">
                            <span class="filter-radio ${i === 0 ? 'checked' : ''}"></span>
                            <span>${t}</span>
                        </label>
                    `).join('')}
                </div>
                <div class="filter-group">
                    <div class="filter-title">时长</div>
                    ${['不限', '< 4 分钟', '4 - 20 分钟', '> 20 分钟'].map((t, i) => `
                        <label class="filter-option">
                            <span class="filter-radio ${i === 0 ? 'checked' : ''}"></span>
                            <span>${t}</span>
                        </label>
                    `).join('')}
                </div>
            </aside>
            <div>
                <div class="filter-chips">
                    <div class="chip active">相关度</div>
                    <div class="chip">上传日期</div>
                    <div class="chip">观看次数</div>
                    <div class="chip">评分</div>
                </div>
                <div class="text-secondary text-sm mb-4">约 ${data.totalCount} 条结果 · 关键词 "${keyword}"</div>
                <div id="searchResults">
                    ${data.list.length === 0
                        ? renderEmptyState('🔍', '没有找到结果', '试试其他关键词，或者检查拼写', '浏览首页', '#/')
                        : data.list.map(v => renderVideoCard(v, 'horizontal')).join('')}
                </div>
            </div>
        </div>
    `;
};

// ===== 私信会话列表 =====
Pages['chat-list'] = async function(query) {
    if (!AppState.isLoggedIn) {
        Router.navigate('/login');
        return;
    }

    const main = document.getElementById('mainContent');
    main.innerHTML = `<div class="loading-spinner" style="margin: 100px auto;"></div>`;

    const sessions = getChatSessions();
    const isMobile = window.innerWidth < 769;
    const activeSessionId = query?.sessionId;

    main.innerHTML = `
        <div class="chat-layout ${activeSessionId ? 'has-active' : ''}" id="chatLayout">
            <!-- 左侧会话列表 -->
            <div class="chat-list-panel">
                <div class="chat-list-header">
                    <h2>私信</h2>
                </div>
                <div class="chat-list">
                    ${sessions.length === 0 ? `
                        ${renderEmptyState('💬', '还没有私信', '找一个频道或用户开始聊天吧', '浏览频道', '#/')}
                    ` : sessions.map(s => `
                        <a href="#/messages/conversation?sessionId=${s.sessionId}" class="chat-session-item ${activeSessionId === s.sessionId ? 'active' : ''}">
                            <div class="avatar avatar-md" style="background: ${s.otherUser.avatar};">${s.otherUser.nickName[0]}</div>
                            <div class="chat-session-meta">
                                <div class="chat-session-name">
                                    <span>${s.otherUser.nickName}</span>
                                    <span class="chat-session-time">${s.updatedAtText}</span>
                                </div>
                                <div class="chat-session-preview">
                                    <span>${s.lastMessage || '<i>暂无消息</i>'}</span>
                                    ${s.unreadCount > 0 ? `<span class="chat-unread-badge">${s.unreadCount}</span>` : ''}
                                </div>
                            </div>
                        </a>
                    `).join('')}
                </div>
            </div>

            <!-- 右侧对话窗口 -->
            <div class="chat-window" id="chatWindow">
                ${activeSessionId ? '' : `
                    <div class="chat-empty" style="margin: auto;">
                        <div class="chat-empty-icon">💬</div>
                        <div style="font-size: 16px; margin-bottom: 8px;">选择一个对话开始聊天</div>
                        <div class="text-sm text-tertiary">或从用户主页发起新私信</div>
                    </div>
                `}
            </div>
        </div>
    `;

    // 如果有 active sessionId，渲染对话
    if (activeSessionId) {
        renderChatWindow(activeSessionId);
    }
};

window.startNewChat = function() {
    const otherUserId = prompt('输入对方用户 ID（如 u_001 / u_002 / u_003）:');
    if (!otherUserId || !otherUserId.trim()) return;
    const sessionId = createChatSession(otherUserId.trim());
    Router.navigate('/messages/conversation', { sessionId });
};

// ===== 单个对话窗口 =====
Pages['chat-conversation'] = async function(query) {
    if (!AppState.isLoggedIn) {
        Router.navigate('/login');
        return;
    }

    const sessionId = query?.sessionId;
    if (!sessionId) {
        Router.navigate('/messages/private');
        return;
    }

    const main = document.getElementById('mainContent');
    main.innerHTML = `<div class="loading-spinner" style="margin: 100px auto;"></div>`;

    // 先渲染列表 + 对话窗口框架
    const sessions = getChatSessions();
    const currentSession = sessions.find(s => s.sessionId === sessionId);

    if (!currentSession) {
        main.innerHTML = `<div class="text-center mt-6">会话不存在</div>`;
        return;
    }

    // 标记已读
    markSessionRead(sessionId);

    main.innerHTML = `
        <div class="chat-layout has-active">
            <div class="chat-list-panel">
                <div class="chat-list-header">
                    <h2>私信</h2>
                </div>
                <div class="chat-list">
                    ${sessions.map(s => `
                        <a href="#/messages/conversation?sessionId=${s.sessionId}" class="chat-session-item ${s.sessionId === sessionId ? 'active' : ''}">
                            <div class="avatar avatar-md" style="background: ${s.otherUser.avatar};">${s.otherUser.nickName[0]}</div>
                            <div class="chat-session-meta">
                                <div class="chat-session-name">
                                    <span>${s.otherUser.nickName}</span>
                                    <span class="chat-session-time">${s.updatedAtText}</span>
                                </div>
                                <div class="chat-session-preview">
                                    <span>${s.lastMessage || '<i>暂无消息</i>'}</span>
                                    ${s.unreadCount > 0 ? `<span class="chat-unread-badge">${s.unreadCount}</span>` : ''}
                                </div>
                            </div>
                        </a>
                    `).join('')}
                </div>
            </div>
            <div class="chat-window" id="chatWindow"></div>
        </div>
    `;

    renderChatWindow(sessionId);
};

function renderChatWindow(sessionId) {
    const windowEl = document.getElementById('chatWindow');
    if (!windowEl) return;

    const sessions = getChatSessions();
    const session = sessions.find(s => s.sessionId === sessionId);
    if (!session) return;

    const messages = getChatMessages(sessionId);
    const currentUserId = AppState.userInfo?.userId || 'u_005';

    // 按时间分组：相邻的消息（同一人）合并显示
    let lastSender = null;
    let lastTime = 0;

    const messagesHtml = messages.map((m, i) => {
        const isSelf = m.senderId === currentUserId;
        const showTime = !lastTime || (m.createdAt - lastTime) > 5 * 60 * 1000;
        // 连续相同发送者（包括自己）不重复显示头像，但切换发送者时要显示
        const showAvatar = m.senderId !== lastSender;
        lastTime = m.createdAt;
        lastSender = m.senderId;
        const senderUser = USERS[m.senderId] || { nickName: m.senderId, avatar: '' };

        const timeHtml = showTime ? `<div class="chat-message-time">${m.createdAtText}</div>` : '';

        // 头像 slot：自己消息也显示头像（参考 YouTube / Twitter DM 设计）
        // showAvatar 控制是否显示头像（连续消息只显示一次），但占位 slot 始终保留
        const avatarSlot = showAvatar
            ? `<div class="chat-avatar-slot"><div class="avatar avatar-sm" style="background: ${senderUser.avatar};">${senderUser.nickName[0]}</div></div>`
            : `<div class="chat-avatar-slot"></div>`;

        const groupHtml = `
            <div class="chat-message-group ${isSelf ? 'self' : 'other'}">
                ${avatarSlot}
                <div>
                    <div class="chat-message-bubble">${escapeHtml(m.content)}</div>
                </div>
            </div>
        `;
        return timeHtml + groupHtml;
    }).join('');

    windowEl.innerHTML = `
        <div class="chat-window-header">
            <button class="chat-back-btn" onclick="Router.navigate('/messages/private')" title="返回">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
                </svg>
            </button>
            <a href="#/channel?uid=${session.otherUser.userId}" class="chat-window-user" style="text-decoration: none; color: inherit;">
                <div class="avatar avatar-md" style="background: ${session.otherUser.avatar};">${session.otherUser.nickName[0]}</div>
                <div class="chat-window-user-info">
                    <div class="chat-window-user-name">${session.otherUser.nickName}</div>
                    <div class="chat-window-user-status">@${session.otherUser.userId}</div>
                </div>
            </a>
        </div>
        <div class="chat-messages" id="chatMessages">
            ${messagesHtml}
        </div>
        <div class="chat-input-area">
            <div class="chat-input-wrapper">
                <textarea class="chat-input" id="chatInput" placeholder="输入消息..."
                          rows="1"
                          onkeydown="handleChatInputKeydown(event)"
                          oninput="autoResizeChatInput(this)"></textarea>
                <button class="chat-send-btn" onclick="doSendMessage('${sessionId}')" id="chatSendBtn" disabled>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                    </svg>
                </button>
            </div>
        </div>
    `;

    // 滚动到底部
    const messagesEl = document.getElementById('chatMessages');
    if (messagesEl) messagesEl.scrollTop = messagesEl.scrollHeight;

    // 更新发送按钮状态
    updateSendBtnState();
}

function escapeHtml(s) {
    return s.replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
}

window.handleChatInputKeydown = function(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        const url = new URL(location.href);
        const sessionId = url.hash.includes('sessionId=')
            ? url.hash.split('sessionId=')[1].split('&')[0]
            : null;
        if (sessionId) doSendMessage(sessionId);
    }
};

window.autoResizeChatInput = function(el) {
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
    updateSendBtnState();
};

function updateSendBtnState() {
    const input = document.getElementById('chatInput');
    const btn = document.getElementById('chatSendBtn');
    if (!input || !btn) return;
    const hasText = input.value.trim().length > 0;
    btn.disabled = !hasText;
}

window.doSendMessage = function(sessionId) {
    const input = document.getElementById('chatInput');
    if (!input) return;
    const content = input.value.trim();
    if (!content) return;

    const msg = sendChatMessage(sessionId, content);
    if (msg) {
        input.value = '';
        input.style.height = 'auto';
        renderChatWindow(sessionId);
        // 重新启用列表刷新提示
        updateSidebarChatBadge();

        // 模拟对方"正在输入" + 自动回复（仅当对话方不是自己时触发）
        simulateAutoReply(sessionId, content, handleIncomingChatEvent);
    }
};

// 监听自动回复事件（"正在输入"提示 + 新消息）
function handleIncomingChatEvent(event) {
    const { type, sessionId, message } = event;

    // 检查当前是否在该会话页面
    const url = new URL(location.href);
    const currentSessionId = url.hash.includes('sessionId=')
        ? url.hash.split('sessionId=')[1].split('&')[0]
        : null;

    if (type === 'typing') {
        // 显示"正在输入"动画
        showTypingIndicator(sessionId, currentSessionId);
    } else if (type === 'message') {
        // 移除"正在输入"
        hideTypingIndicator();
        // 重新渲染对话窗口
        if (currentSessionId === sessionId) {
            renderChatWindow(sessionId);
            // 自动滚动到底部
            setTimeout(() => {
                const messagesEl = document.getElementById('chatMessages');
                if (messagesEl) messagesEl.scrollTop = messagesEl.scrollHeight;
            }, 50);
        }
        // 更新会话列表的预览
        updateSessionListPreview(sessionId, message?.content);
    }
}

function showTypingIndicator(sessionId, currentSessionId) {
    if (currentSessionId !== sessionId) return;

    const messagesEl = document.getElementById('chatMessages');
    if (!messagesEl) return;

    // 已存在则不再添加
    if (messagesEl.querySelector('.typing-indicator')) return;

    const typing = document.createElement('div');
    typing.className = 'typing-indicator';
    typing.innerHTML = `
        <div class="chat-avatar-slot"><div class="avatar avatar-sm" style="background: var(--bg-tertiary);">·</div></div>
        <div class="typing-bubble">
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
        </div>
    `;
    messagesEl.appendChild(typing);
    messagesEl.scrollTop = messagesEl.scrollHeight;
}

function hideTypingIndicator() {
    document.querySelectorAll('.typing-indicator').forEach(el => el.remove());
}

function updateSessionListPreview(sessionId, lastMessage) {
    // 在实际项目中，应该刷新会话列表页面的最近消息预览
    // 这里用事件触发页面重新渲染
    if (location.hash.includes('messages/private') && !location.hash.includes('conversation')) {
        // 如果用户在私信列表页，重新加载列表
        Router.handleRoute();
    }
}

function updateSidebarChatBadge() {
    // 这里可以更新侧边栏私信入口的未读数
    // 暂时不实现
}

// ===== 频道主页 =====
Pages.channel = async function(query) {
    const userId = query?.uid || 'u_001';
    const main = document.getElementById('mainContent');
    main.innerHTML = `<div class="loading-spinner" style="margin: 100px auto;"></div>`;

    // 调用 viewhub 后端：getUserHomeInfo
    const user = await getUserHomeInfo(userId);
    if (!user) {
        main.innerHTML = '<div class="text-center mt-6">用户不存在</div>';
        return;
    }

    main.innerHTML = `
        <div class="user-banner"></div>
        <div class="user-header">
            <div class="avatar avatar-2xl" style="background: ${user.avatar};">${user.nickName[0]}</div>
            <div class="user-info">
                <div class="user-name">${user.nickName}</div>
                <div class="user-stats">
                    <span>@${user.userId}</span>
                    <span>·</span>
                    <span>${formatViews(user.fansCount)} 订阅者</span>
                    <span>·</span>
                    <span>328 个视频</span>
                </div>
                <div class="user-bio">${user.introduction}</div>
                <div class="user-actions mt-4">
                    <button class="subscribe-btn" onclick="toggleChannelSubscribe(this, '${userId}')">
                        ${user.haveFocus ? '已订阅' : '订阅'}
                    </button>
                    <button class="btn btn-outline" onclick="startChatWithUser('${userId}')">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z"/></svg>
                        <span>发私信</span>
                    </button>
                    <button class="btn btn-outline">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/></svg>
                        <span>分享</span>
                    </button>
                </div>
            </div>
        </div>

        <div class="tabs">
            <div class="tab active">主页</div>
            <div class="tab">视频</div>
            <div class="tab">播放列表</div>
            <div class="tab">社区</div>
            <div class="tab">关于</div>
        </div>

        <h2 class="text-lg font-medium mb-4">精选视频</h2>
        <div class="video-grid mb-6" id="featuredVideos"></div>

        <h2 class="text-lg font-medium mb-4">最近上传</h2>
        <div class="video-grid" id="recentVideos"></div>
    `;

    // 模拟该频道的视频
    const channelVideos = VIDEOS.filter(v => v.userId === userId);
    document.getElementById('featuredVideos').innerHTML = (channelVideos.length ? channelVideos : VIDEOS.slice(0, 1))
        .map(renderVideoCard).join('');
    document.getElementById('recentVideos').innerHTML = VIDEOS.slice(0, 4).map(renderVideoCard).join('');
};

window.toggleChannelSubscribe = async function(btn, userId) {
    const isSub = btn.classList.contains('subscribed');
    btn.classList.toggle('subscribed');
    btn.textContent = isSub ? '订阅' : '已订阅';
    // 真实调用：focusUser(userId) 或 cancelFocus(userId)
};

window.startChatWithUser = function(userId) {
    if (!AppState.isLoggedIn) {
        Router.navigate('/login');
        return;
    }
    const sessionId = createChatSession(userId);
    Router.navigate('/messages/conversation', { sessionId });
};

// ===== 创作者后台 =====
Pages.studio = async function() {
    const main = document.getElementById('mainContent');
    main.innerHTML = `
        <div class="studio-layout">
            <aside class="studio-sidebar">
                <div class="sidebar-section">
                    <div class="sidebar-item active">
                        <div class="sidebar-icon">📊</div>
                        <span>仪表盘</span>
                    </div>
                    <div class="sidebar-item" onclick="Router.navigate('/upload')">
                        <div class="sidebar-icon">⬆</div>
                        <span>上传视频</span>
                    </div>
                    <div class="sidebar-item">
                        <div class="sidebar-icon">📋</div>
                        <span>内容</span>
                    </div>
                    <div class="sidebar-item">
                        <div class="sidebar-icon">📈</div>
                        <span>分析</span>
                    </div>
                    <div class="sidebar-item">
                        <div class="sidebar-icon">💬</div>
                        <span>评论</span>
                    </div>
                    <div class="sidebar-item">
                        <div class="sidebar-icon">⚙️</div>
                        <span>频道设置</span>
                    </div>
                </div>
            </aside>

            <div class="studio-content">
                <h1 class="text-2xl font-bold mb-2">仪表盘</h1>
                <p class="text-secondary mb-6">欢迎回来！这是我的频道在过去 28 天的表现。</p>

                <div class="studio-stats">
                    <div class="stat-card">
                        <div class="stat-label">总观看次数</div>
                        <div class="stat-value">128.5 万</div>
                        <div class="stat-change">↑ 12.3% vs 上期</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-label">订阅变化</div>
                        <div class="stat-value">+2,341</div>
                        <div class="stat-change">↑ 8.5% vs 上期</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-label">视频数</div>
                        <div class="stat-value">328</div>
                        <div class="stat-change">本月新增 12</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-label">点赞数</div>
                        <div class="stat-value">45.6 万</div>
                        <div class="stat-change">↑ 15.2% vs 上期</div>
                    </div>
                </div>

                <h2 class="text-lg font-medium mb-3 mt-6">最近视频表现</h2>
                <table class="studio-table">
                    <thead>
                        <tr>
                            <th>视频</th>
                            <th>观看</th>
                            <th>点赞</th>
                            <th>评论</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${VIDEOS.slice(0, 4).map(v => `
                            <tr>
                                <td>
                                    <div class="flex items-center gap-3">
                                        <div class="video-thumb-wrapper" style="width: 120px;">
                                            <div class="video-thumb" style="background: ${v.videoCover};"></div>
                                            <div class="video-duration">${v.durationText}</div>
                                        </div>
                                        <div>
                                            <div class="font-medium">${v.videoName.substring(0, 30)}...</div>
                                            <div class="text-sm text-tertiary">${v.createTime}</div>
                                        </div>
                                    </div>
                                </td>
                                <td>${formatViews(v.playCount)}</td>
                                <td>${formatViews(v.likeCount)}</td>
                                <td>${v.commentCount}</td>
                                <td><a href="#/watch?v=${v.videoId}" style="color: var(--info);">查看</a></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
};

// ===== 上传视频 =====
Pages.upload = async function() {
    const main = document.getElementById('mainContent');
    main.innerHTML = `
        <div class="upload-container">
            <h1 class="text-2xl font-bold mb-6">上传视频</h1>

            <div class="upload-step">
                <div class="upload-step-item active">
                    <span class="step-num">1</span>
                    <span>上传文件</span>
                </div>
                <div class="upload-step-item">
                    <span class="step-num">2</span>
                    <span>基本信息</span>
                </div>
                <div class="upload-step-item">
                    <span class="step-num">3</span>
                    <span>高级设置</span>
                </div>
                <div class="upload-step-item">
                    <span class="step-num">4</span>
                    <span>预览发布</span>
                </div>
            </div>

            <div class="upload-zone">
                <div class="upload-icon">⬆</div>
                <h2 class="text-lg font-medium mb-2">拖拽视频到此处上传</h2>
                <p class="text-secondary mb-4">视频文件将会在你上传后保持私密，直到你发布。</p>
                <button class="btn btn-primary" style="margin: 0 auto;" onclick="alert('实际项目打开文件选择')">选择文件</button>
                <p class="form-help mt-4">
                    视频必须是 1080p 或更高分辨率，时长不超过 12 小时。<br>
                    支持 MP4、MOV、AVI，单文件最大 2GB
                </p>
            </div>

            <div class="mt-6">
                <h3 class="text-base font-medium mb-3">已选择文件</h3>
                <div class="upload-file-item">
                    <div class="video-thumb-wrapper" style="width: 120px; flex-shrink: 0;">
                        <div class="video-thumb" style="background: linear-gradient(135deg, #4a4a4a, #2a2a2a);"></div>
                        <div class="video-duration">12:34</div>
                    </div>
                    <div style="flex: 1;">
                        <div class="font-medium mb-1">my-cool-video.mp4</div>
                        <div class="text-sm text-secondary mb-2">128 MB · 12:34</div>
                        <div class="upload-progress">
                            <div class="upload-progress-bar" style="width: 78%;"></div>
                        </div>
                        <div class="text-sm text-secondary mt-1">上传中 78% · 预计还需 2 分钟</div>
                    </div>
                    <button class="btn btn-outline">取消</button>
                </div>
            </div>

            <div class="flex gap-3 mt-6" style="justify-content: flex-end;">
                <a href="#/studio" class="btn btn-outline">取消</a>
                <button class="btn btn-primary">下一步</button>
            </div>
        </div>
    `;
};

// ===== 消息中心 =====
Pages.messages = async function(query) {
    const main = document.getElementById('mainContent');
    main.innerHTML = `<div class="loading-spinner" style="margin: 100px auto;"></div>`;

    const messageType = query?.type !== undefined ? Number(query.type) : 0;
    const data = await loadMessage(messageType);

    main.innerHTML = `
        <h1 class="text-2xl font-bold mb-4">消息</h1>
        <div class="messages-layout">
            <aside>
                <div class="message-list">
                    ${[
                        { type: 0, icon: '📥', name: '全部消息' },
                        { type: 3, icon: '🔔', name: '系统通知' },
                        { type: 1, icon: '💬', name: '互动消息' },
                        { type: 2, icon: '🎉', name: '活动' },
                    ].map(c => `
                        <div class="message-item ${messageType === c.type ? 'active' : ''}"
                             onclick="Router.navigate('/messages', { type: c.type })"
                             style="${messageType === c.type ? 'background: var(--bg-tertiary);' : ''}">
                            <span style="margin-right: 8px;">${c.icon}</span>
                            <span style="flex: 1;">${c.name}</span>
                        </div>
                    `).join('')}
                </div>
                <!-- 私信入口 -->
                <div class="message-list mt-4">
                    <a href="#/messages/private" class="chat-entry-item">
                        <div class="chat-entry-icon">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z"/>
                            </svg>
                        </div>
                        <div class="chat-entry-meta">
                            <div class="chat-entry-title">私信</div>
                            <div class="chat-entry-preview">查看与好友的私信对话</div>
                        </div>
                    </a>
                </div>
            </aside>
            <div class="message-list">
                ${data.list.length === 0 ? renderEmptyState('📭', '暂无消息', '试试给视频点赞、评论，会收到通知哦') : ''}
                ${data.list.map(m => `
                    <div class="message-item ${!m.readed ? 'unread' : ''}">
                        ${m.fromUser ? `
                            <div class="avatar avatar-md" style="background: ${m.fromUser.avatar};">${m.fromUser.nickName[0]}</div>
                        ` : `
                            <div class="avatar avatar-md" style="background: var(--brand-red);">系</div>
                        `}
                        <div class="message-content">
                            <div class="message-title">${m.content}</div>
                            <div class="message-preview">${m.fromUser ? m.fromUser.nickName : '系统通知'}</div>
                        </div>
                        <div class="message-time">${m.createTime}</div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
};

// ===== 历史记录 =====
Pages.history = async function() {
    const main = document.getElementById('mainContent');
    main.innerHTML = `<div class="loading-spinner" style="margin: 100px auto;"></div>`;

    const history = await loadHistory();

    main.innerHTML = `
        <div class="flex justify-between items-center mb-4">
            <h1 class="text-2xl font-bold">观看历史</h1>
            <div class="flex gap-3">
                <button class="btn btn-outline">暂停记录</button>
                <button class="btn btn-secondary" onclick="cleanHistory()">清空全部</button>
            </div>
        </div>

        <h2 class="text-lg font-medium mb-3 mt-6">${history[0]?.watchedAt || '今天'}</h2>
        <div>${history.slice(0, 2).map(v => renderVideoCard(v, 'horizontal')).join('')}</div>

        <h2 class="text-lg font-medium mb-3 mt-6">${history[2]?.watchedAt || '本周'}</h2>
        <div>${history.slice(2, 4).map(v => renderVideoCard(v, 'horizontal')).join('')}</div>

        <h2 class="text-lg font-medium mb-3 mt-6">${history[4]?.watchedAt || '本月'}</h2>
        <div>${history.slice(4).map(v => renderVideoCard(v, 'horizontal')).join('')}</div>
    `;
};

window.cleanHistory = async function() {
    if (!confirm('确定清空所有观看历史？')) return;
    const ok = await cleanHistory();
    if (ok) Router.handleRoute();
};

// ===== 登录页 =====
Pages.login = async function() {
    const main = document.getElementById('mainContent');
    document.querySelector('.sidebar').style.display = 'none';
    main.classList.add('main-full');
    main.innerHTML = `
        <div class="login-container">
            <div class="login-card">
                <div class="logo" style="justify-content: center; margin-bottom: 24px;">
                    <div class="logo-icon">▶</div>
                    <span>ViewHub</span>
                </div>
                <h2 class="text-2xl font-bold text-center mb-2">登录</h2>
                <p class="text-secondary text-center mb-6">继续观看你喜欢的视频</p>

                <div class="form-group">
                    <label class="form-label">邮箱</label>
                    <input type="email" class="form-input" id="loginEmail" placeholder="you@example.com" />
                </div>
                <div class="form-group">
                    <label class="form-label">密码</label>
                    <input type="password" class="form-input" id="loginPassword" placeholder="••••••••" />
                </div>

                <button class="btn btn-primary w-full" style="height: 40px; margin-top: 16px;" onclick="doLogin()">
                    登录
                </button>

                <div class="text-center mt-4 text-sm text-secondary">
                    还没有账号？<a href="#" style="color: var(--info);">注册</a>
                </div>

                <div class="text-center mt-4 text-xs text-tertiary">
                    演示项目：任何邮箱密码都可以登录
                </div>
            </div>
        </div>
    `;
};

window.doLogin = async function() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    if (!email || !password) {
        alert('请输入邮箱和密码');
        return;
    }
    const user = await login(email, password);
    if (user) {
        AppState.userInfo = user;
        AppState.isLoggedIn = true;
        renderLayout();
        Router.navigate('/');
    } else {
        alert('登录失败');
    }
};

// ===== 订阅 / 收藏 / 媒体库等简单页 =====
Pages.subscriptions = async function() {
    document.getElementById('mainContent').innerHTML = `
        <h1 class="text-2xl font-bold mb-4">订阅</h1>
        <div class="video-grid">
            ${VIDEOS.slice(0, 4).map(renderVideoCard).join('')}
        </div>
    `;
};

Pages.library = async function() {
    const main = document.getElementById('mainContent');
    main.innerHTML = `<div class="loading-spinner" style="margin: 100px auto;"></div>`;

    const data = await loadUserCollection(AppState.userInfo?.userId || 'u_001');

    main.innerHTML = `
        <h1 class="text-2xl font-bold mb-2">媒体库</h1>
        <p class="text-secondary mb-6">这里是你的收藏、稍后观看、播放列表等内容</p>

        <div class="tabs">
            <div class="tab active">收藏</div>
            <div class="tab">播放列表</div>
            <div class="tab">你的视频</div>
        </div>

        <div class="video-grid">
            ${data.map(renderVideoCard).join('')}
        </div>
    `;
};