/**
 * 私信 API 模块（新增功能，不依赖 viewhub 后端）
 * 数据存储：localStorage
 * 真实项目应该用 WebSocket + 后端 IM 服务
 */

// ===== 数据模型 =====
// Session: { sessionId, participants: [userA, userB], lastMessage, unreadCount, updatedAt }
// Message: { messageId, sessionId, senderId, receiverId, content, createdAt, readed }

const STORAGE_KEY = 'viewhub_chat_data';

// ===== 工具函数 =====
function getChatData() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { sessions: {}, messages: {} };
    try {
        const data = JSON.parse(raw);
        // 兼容旧数据：把 currentUser 自动迁移到 u_005
        let needMigrate = false;
        for (const s of Object.values(data.sessions || {})) {
            s.participants = s.participants.map(p => {
                if (p === 'currentUser') { needMigrate = true; return 'u_005'; }
                return p;
            });
        }
        for (const arr of Object.values(data.messages || {})) {
            for (const m of arr) {
                if (m.senderId === 'currentUser') { m.senderId = 'u_005'; needMigrate = true; }
                if (m.receiverId === 'currentUser') { m.receiverId = 'u_005'; needMigrate = true; }
            }
        }
        if (needMigrate) saveChatData(data);
        return data;
    } catch (e) {
        return { sessions: {}, messages: {} };
    }
}

function saveChatData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function genId(prefix) {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function formatChatTime(ts) {
    const now = Date.now();
    const diff = now - ts;
    const min = Math.floor(diff / 60000);
    if (min < 1) return '刚刚';
    if (min < 60) return `${min} 分钟前`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr} 小时前`;
    const day = Math.floor(hr / 24);
    if (day < 7) return `${day} 天前`;
    const date = new Date(ts);
    return `${date.getMonth() + 1}-${date.getDate()}`;
}

// ===== 初始化 Mock 数据（首次进入时）=====
function initChatMockData() {
    const data = getChatData();
    if (Object.keys(data.sessions).length > 0) return; // 已有数据

    const now = Date.now();
    const mockSessions = [
        {
            sessionId: 's_001',
            participants: ['u_005', 'u_001'],
            lastMessage: '好的，没问题～',
            unreadCount: 2,
            updatedAt: now - 5 * 60 * 1000,
        },
        {
            sessionId: 's_002',
            participants: ['u_005', 'u_002'],
            lastMessage: '前端框架那期视频太赞了！',
            unreadCount: 0,
            updatedAt: now - 2 * 3600 * 1000,
        },
        {
            sessionId: 's_003',
            participants: ['u_005', 'u_003'],
            lastMessage: '下次合作愉快！',
            unreadCount: 1,
            updatedAt: now - 24 * 3600 * 1000,
        },
    ];

    const mockMessages = {
        s_001: [
            { messageId: 'm_001_1', sessionId: 's_001', senderId: 'u_001', receiverId: 'u_005', content: '你好，看到你关注了我，想聊一下合作', createdAt: now - 30 * 60 * 1000, readed: true },
            { messageId: 'm_001_2', sessionId: 's_001', senderId: 'u_005', receiverId: 'u_001', content: '你好！请问是什么合作呢？', createdAt: now - 25 * 60 * 1000, readed: true },
            { messageId: 'm_001_3', sessionId: 's_001', senderId: 'u_001', receiverId: 'u_005', content: '我们正在策划一期前端框架的专题', createdAt: now - 10 * 60 * 1000, readed: false },
            { messageId: 'm_001_4', sessionId: 's_001', senderId: 'u_001', receiverId: 'u_005', content: '想邀请你做一个访谈嘉宾', createdAt: now - 5 * 60 * 1000, readed: false },
        ],
        s_002: [
            { messageId: 'm_002_1', sessionId: 's_002', senderId: 'u_005', receiverId: 'u_002', content: '你好，最近更新了吗？', createdAt: now - 3 * 3600 * 1000, readed: true },
            { messageId: 'm_002_2', sessionId: 's_002', senderId: 'u_002', receiverId: 'u_005', content: '前端框架那期视频太赞了！', createdAt: now - 2 * 3600 * 1000, readed: true },
        ],
        s_003: [
            { messageId: 'm_003_1', sessionId: 's_003', senderId: 'u_003', receiverId: 'u_005', content: '感谢你上次的反馈', createdAt: now - 26 * 3600 * 1000, readed: true },
            { messageId: 'm_003_2', sessionId: 's_003', senderId: 'u_005', receiverId: 'u_003', content: '不客气，做得很好！', createdAt: now - 25 * 3600 * 1000, readed: true },
            { messageId: 'm_003_3', sessionId: 's_003', senderId: 'u_003', receiverId: 'u_005', content: '下次合作愉快！', createdAt: now - 24 * 3600 * 1000, readed: false },
        ],
    };

    data.sessions = Object.fromEntries(mockSessions.map(s => [s.sessionId, s]));
    data.messages = mockMessages;
    saveChatData(data);
}

// ===== 业务 API =====

/**
 * 获取当前用户的会话列表
 */
function getChatSessions() {
    initChatMockData();
    const data = getChatData();
    const currentUserId = AppState.userInfo?.userId || 'u_005';
    const sessions = Object.values(data.sessions)
        .filter(s => s.participants.includes(currentUserId))
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .map(s => {
            const otherId = s.participants.find(p => p !== currentUserId);
            const other = USERS[otherId] || { nickName: otherId, avatar: '' };
            return {
                ...s,
                otherUser: other,
                updatedAtText: formatChatTime(s.updatedAt),
            };
        });
    return sessions;
}

/**
 * 获取某个会话的消息列表
 */
function getChatMessages(sessionId) {
    initChatMockData();
    const data = getChatData();
    const messages = (data.messages[sessionId] || []).map(m => ({
        ...m,
        createdAtText: formatChatTime(m.createdAt),
    }));
    return messages;
}

/**
 * 发送消息
 */
function sendChatMessage(sessionId, content) {
    if (!content || !content.trim()) return null;
    const data = getChatData();
    const currentUserId = AppState.userInfo?.userId || 'u_005';
    const session = data.sessions[sessionId];
    if (!session) return null;

    const otherId = session.participants.find(p => p !== currentUserId);
    const message = {
        messageId: genId('m'),
        sessionId,
        senderId: currentUserId,
        receiverId: otherId,
        content: content.trim(),
        createdAt: Date.now(),
        readed: false,
    };

    // 添加消息
    if (!data.messages[sessionId]) data.messages[sessionId] = [];
    data.messages[sessionId].push(message);

    // 更新会话
    session.lastMessage = content.trim().slice(0, 30);
    session.updatedAt = Date.now();

    saveChatData(data);
    return message;
}

/**
 * 创建新会话
 */
function createChatSession(otherUserId) {
    const data = getChatData();
    const currentUserId = AppState.userInfo?.userId || 'u_005';

    // 是否已存在会话
    const existing = Object.values(data.sessions).find(s =>
        s.participants.includes(currentUserId) && s.participants.includes(otherUserId)
    );
    if (existing) return existing.sessionId;

    const session = {
        sessionId: genId('s'),
        participants: [currentUserId, otherUserId],
        lastMessage: '',
        unreadCount: 0,
        updatedAt: Date.now(),
    };
    data.sessions[session.sessionId] = session;
    data.messages[session.sessionId] = [];
    saveChatData(data);
    return session.sessionId;
}

/**
 * 标记会话已读
 */
function markSessionRead(sessionId) {
    const data = getChatData();
    const currentUserId = AppState.userInfo?.userId || 'u_005';
    const session = data.sessions[sessionId];
    if (!session) return;

    session.unreadCount = 0;
    if (data.messages[sessionId]) {
        data.messages[sessionId].forEach(m => {
            if (m.receiverId === currentUserId) m.readed = true;
        });
    }
    saveChatData(data);
}

/**
 * 获取未读会话总数
 */
function getUnreadChatCount() {
    initChatMockData();
    const data = getChatData();
    return Object.values(data.sessions).reduce((sum, s) => sum + (s.unreadCount || 0), 0);
}

// ===== 智能自动回复（模拟对方）=====
// 根据用户发送的内容，返回不同风格的回复
const AUTO_REPLY_RULES = [
    {
        keywords: ['你好', 'hi', 'hello', '在吗'],
        replies: ['你好！很高兴收到你的消息 😊', 'Hi！有什么我可以帮你的吗？', '在的，请问有什么事？']
    },
    {
        keywords: ['合作', '商务', '广告', 'sponsor'],
        replies: ['可以聊聊，详细需求方便说一下吗？', '合作的事宜可以发邮件到我邮箱', 'OK，详细方案发我看看？']
    },
    {
        keywords: ['谢谢', '感谢', 'thanks', 'thx'],
        replies: ['不客气～有问题随时找我', '客气啥，互帮互助嘛', '😄 没事，应该的']
    },
    {
        keywords: ['前端', 'react', 'vue', '框架'],
        replies: ['前端框架我最近也在研究，确实变化很快', '你用哪个框架？', '推荐看看 Svelte，挺有意思的']
    },
    {
        keywords: ['?'],
        replies: ['这是个有趣的问题 🤔', '让我想想怎么回答你', '你说得对，确实是这样']
    },
    {
        keywords: ['视频', 'video', '拍', '做'],
        replies: ['哈哈这个视频我也很喜欢', '下次可以一起合作拍视频呀', '视频做得好用心！']
    },
];

const DEFAULT_REPLIES = [
    '好的收到 👍',
    '嗯嗯，了解了',
    '哈哈哈 确实',
    '你说得对！',
    '我也这么觉得',
    '有道理，回头看看',
    '💪',
    'OK 我试试看',
];

function getAutoReply(userMessage) {
    const msg = userMessage.toLowerCase().trim();
    for (const rule of AUTO_REPLY_RULES) {
        for (const kw of rule.keywords) {
            if (msg.includes(kw.toLowerCase())) {
                return rule.replies[Math.floor(Math.random() * rule.replies.length)];
            }
        }
    }
    return DEFAULT_REPLIES[Math.floor(Math.random() * DEFAULT_REPLIES.length)];
}

/**
 * 模拟对方自动回复（带"正在输入"动画）
 * @param {string} sessionId - 会话 ID
 * @param {string} userMessage - 用户刚发的消息
 * @param {function} onIncomingMessage - 收到新消息时的回调（用于刷新 UI）
 */
function simulateAutoReply(sessionId, userMessage, onIncomingMessage) {
    // 1. 触发"对方正在输入"提示（700-2000ms 延迟）
    const typingDelay = 800 + Math.random() * 1500;
    setTimeout(() => {
        if (typeof onIncomingMessage === 'function') {
            onIncomingMessage({ type: 'typing', sessionId });
        }
    }, typingDelay - 200);

    // 2. 发送自动回复消息
    setTimeout(() => {
        const reply = getAutoReply(userMessage);
        const msg = sendChatMessage(sessionId, reply);
        if (msg && typeof onIncomingMessage === 'function') {
            // 标记为对方发送（不是用户）
            onIncomingMessage({ type: 'message', sessionId, message: msg });
        }
    }, typingDelay);
}