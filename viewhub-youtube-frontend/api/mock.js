/**
 * Mock 数据层
 * 完全模拟 viewhub 后端 API 的响应结构
 * 真实项目中应替换为 fetch('/api' + url)
 */

// ===== 分类数据（对标 view_category 表）=====
const CATEGORIES = [
    { categoryId: 1, categoryCode: 'music', categoryName: '音乐', icon: '🎵', children: [] },
    { categoryId: 2, categoryCode: 'game', categoryName: '游戏', icon: '🎮', children: [] },
    { categoryId: 3, categoryCode: 'knowledge', categoryName: '知识', icon: '📚', children: [] },
    { categoryId: 4, categoryCode: 'life', categoryName: '生活', icon: '🌱', children: [] },
    { categoryId: 5, categoryCode: 'food', categoryName: '美食', icon: '🍔', children: [] },
    { categoryId: 6, categoryCode: 'tech', categoryName: '科技', icon: '💻', children: [] },
    { categoryId: 7, categoryCode: 'sport', categoryName: '体育', icon: '⚽', children: [] },
    { categoryId: 8, categoryCode: 'entertainment', categoryName: '娱乐', icon: '🎬', children: [] },
    { categoryId: 9, categoryCode: 'study', categoryName: '学习', icon: '✏️', children: [] },
    { categoryId: 10, categoryCode: 'travel', categoryName: '旅游', icon: '✈️', children: [] },
    { categoryId: 11, categoryCode: 'pet', categoryName: '宠物', icon: '🐱', children: [] },
];

// ===== 用户数据（对标 user_info 表）=====
const USERS = {
    'u_001': {
        userId: 'u_001',
        nickName: '前端早茶',
        avatar: 'linear-gradient(135deg, #667eea, #764ba2)',
        introduction: '专注前端技术分享，每周三、周六更新。',
        sex: 1,
        fansCount: 123000,
        focusCount: 28,
        currentCoinCount: 856,
        theme: 1,
        haveFocus: false,
    },
    'u_002': {
        userId: 'u_002',
        nickName: 'AI 实验室',
        avatar: 'linear-gradient(135deg, #f093fb, #f5576c)',
        introduction: 'AI / 机器学习 / 深度学习 实战教程',
        sex: 1,
        fansCount: 567000,
        focusCount: 156,
        currentCoinCount: 2341,
        theme: 1,
        haveFocus: false,
    },
    'u_003': {
        userId: 'u_003',
        nickName: '美食家小王',
        avatar: 'linear-gradient(135deg, #4facfe, #00f2fe)',
        introduction: '用最简单的食材，做最好吃的菜 🍳',
        sex: 2,
        fansCount: 234000,
        focusCount: 89,
        currentCoinCount: 562,
        theme: 1,
        haveFocus: true,
    },
    'u_005': {
        userId: 'u_005',
        nickName: 'Demo 用户',
        avatar: 'linear-gradient(135deg, #fb7299, #00aeec)',
        introduction: '这是一个测试账号',
        sex: 1,
        fansCount: 156,
        focusCount: 23,
        currentCoinCount: 100,
        theme: 1,
    },
};

// ===== 视频数据（对标 video_info 表）=====
const VIDEOS = [
    {
        videoId: 'v_001',
        videoName: '2024 年最值得学习的 5 个前端框架 | 从入门到精通完整指南',
        videoCover: 'linear-gradient(135deg, #667eea, #764ba2)',
        userId: 'u_001',
        nickName: '前端早茶',
        avatar: USERS['u_001'].avatar,
        duration: 754,
        durationText: '12:34',
        playCount: 234000,
        likeCount: 12000,
        danmuCount: 856,
        commentCount: 234,
        coinCount: 3400,
        collectCount: 5600,
        status: 3,
        statusName: '已发布',
        reviewReason: null,
        auditTime: '2024-10-15 10:30:00',
        auditorId: 'a_001',
        createTime: '2024-10-15',
        createTimeAgo: '3 天前',
        pCategoryId: 9,
        categoryId: 91,
        categoryName: '学习',
        tags: 'React,Vue,前端框架,2024',
        introduction: '本视频详细介绍了 2024 年最值得学习的 5 个前端框架...',
        recommendType: 1,
        likeCountActive: false,
        collectCountActive: false,
        coinCountActive: false,
    },
    {
        videoId: 'v_002',
        videoName: '深度学习入门：从零搭建一个神经网络',
        videoCover: 'linear-gradient(135deg, #f093fb, #f5576c)',
        userId: 'u_002',
        nickName: 'AI 实验室',
        avatar: USERS['u_002'].avatar,
        duration: 1722,
        durationText: '28:42',
        playCount: 1560000,
        likeCount: 89000,
        danmuCount: 2341,
        commentCount: 1200,
        coinCount: 12000,
        collectCount: 23000,
        status: 3,
        statusName: '已发布',
        reviewReason: null,
        auditTime: '2024-09-28 15:20:00',
        auditorId: 'a_001',
        createTime: '2024-09-28',
        createTimeAgo: '2 周前',
        pCategoryId: 9,
        categoryId: 92,
        categoryName: '知识',
        tags: '深度学习,神经网络,Python,AI',
        introduction: '从最基础的感知机讲起，逐步深入到 CNN、RNN、Transformer...',
        recommendType: 1,
        likeCountActive: false,
        collectCountActive: false,
        coinCountActive: false,
    },
    {
        videoId: 'v_003',
        videoName: '居家也能做的米其林三星意面',
        videoCover: 'linear-gradient(135deg, #4facfe, #00f2fe)',
        userId: 'u_003',
        nickName: '美食家小王',
        avatar: USERS['u_003'].avatar,
        duration: 495,
        durationText: '8:15',
        playCount: 890000,
        likeCount: 45000,
        danmuCount: 567,
        commentCount: 678,
        coinCount: 8900,
        collectCount: 12000,
        status: 5,
        statusName: '已隐藏',
        reviewReason: '内容涉及版权争议',
        auditTime: '2024-10-10 09:00:00',
        auditorId: 'a_002',
        createTime: '2024-10-08',
        createTimeAgo: '1 周前',
        pCategoryId: 5,
        categoryId: 51,
        categoryName: '美食',
        tags: '意面,家常菜,西餐',
        introduction: '只需 3 种食材，15 分钟做出米其林风味的意面...',
        recommendType: 1,
        likeCountActive: false,
        collectCountActive: false,
        coinCountActive: false,
    },
    {
        videoId: 'v_004',
        videoName: 'React vs Vue 2024 终极对比',
        videoCover: 'linear-gradient(135deg, #fa709a, #fee140)',
        userId: 'u_001',
        nickName: '前端早茶',
        avatar: USERS['u_001'].avatar,
        duration: 920,
        durationText: '15:20',
        playCount: 450000,
        likeCount: 21000,
        danmuCount: 1234,
        commentCount: 456,
        coinCount: 5600,
        collectCount: 7800,
        status: 3,
        statusName: '已发布',
        reviewReason: null,
        auditTime: '2024-10-10 18:45:00',
        auditorId: 'a_001',
        createTime: '2024-10-10',
        createTimeAgo: '5 天前',
        pCategoryId: 9,
        categoryId: 91,
        categoryName: '学习',
        tags: 'React,Vue,对比',
        introduction: '从开发体验、性能、生态、学习曲线等多个维度深度对比...',
        recommendType: 1,
        likeCountActive: false,
        collectCountActive: false,
        coinCountActive: false,
    },
    {
        videoId: 'v_005',
        videoName: '每天 10 分钟 HIIT 燃脂训练',
        videoCover: 'linear-gradient(135deg, #43e97b, #38f9d7)',
        userId: 'u_003',
        nickName: '健身教练Lee',
        avatar: 'linear-gradient(135deg, #43e97b, #38f9d7)',
        duration: 608,
        durationText: '10:08',
        playCount: 320000,
        likeCount: 18000,
        danmuCount: 234,
        commentCount: 345,
        coinCount: 2300,
        collectCount: 4500,
        status: 4,
        statusName: '审核不通过',
        reviewReason: '内容画质不清晰，建议重新上传',
        auditTime: '2024-10-12 11:20:00',
        auditorId: 'a_002',
        createTime: '2024-10-11',
        createTimeAgo: '4 天前',
        pCategoryId: 7,
        categoryId: 71,
        categoryName: '体育',
        tags: 'HIIT,健身,燃脂',
        introduction: '无需器械，居家也能完成的高强度间歇训练...',
        recommendType: 1,
        likeCountActive: false,
        collectCountActive: false,
        coinCountActive: false,
    },
    {
        videoId: 'v_006',
        videoName: 'iPhone 16 Pro Max 深度评测',
        videoCover: 'linear-gradient(135deg, #30cfd0, #330867)',
        userId: 'u_002',
        nickName: '科技喵',
        avatar: 'linear-gradient(135deg, #30cfd0, #330867)',
        duration: 1338,
        durationText: '22:18',
        playCount: 1200000,
        likeCount: 67000,
        danmuCount: 1890,
        commentCount: 2340,
        coinCount: 15000,
        collectCount: 28000,
        status: 3,
        statusName: '已发布',
        reviewReason: null,
        auditTime: '2024-10-14 14:30:00',
        auditorId: 'a_001',
        createTime: '2024-10-14',
        createTimeAgo: '1 天前',
        pCategoryId: 6,
        categoryId: 61,
        categoryName: '科技',
        tags: 'iPhone,苹果,手机评测',
        introduction: '史上最详细的 iPhone 16 Pro Max 评测...',
        recommendType: 1,
        likeCountActive: false,
        collectCountActive: false,
        coinCountActive: false,
    },
    {
        videoId: 'v_007',
        videoName: '《黑神话：悟空》全流程通关攻略',
        videoCover: 'linear-gradient(135deg, #ffecd2, #fcb69f)',
        userId: 'u_003',
        nickName: '游戏日报',
        avatar: 'linear-gradient(135deg, #ffecd2, #fcb69f)',
        duration: 3930,
        durationText: '1:05:30',
        playCount: 2300000,
        likeCount: 156000,
        danmuCount: 5670,
        commentCount: 4500,
        coinCount: 45000,
        collectCount: 67000,
        status: 2,
        statusName: '待审核',
        reviewReason: null,
        auditTime: null,
        auditorId: null,
        createTime: '2024-09-20',
        createTimeAgo: '3 周前',
        pCategoryId: 2,
        categoryId: 21,
        categoryName: '游戏',
        tags: '黑神话,悟空,攻略',
        introduction: '完整流程攻略，包含所有 Boss 打法...',
        recommendType: 1,
        likeCountActive: false,
        collectCountActive: false,
        coinCountActive: false,
    },
    {
        videoId: 'v_008',
        videoName: '怎样用 100 元改造出租屋？',
        videoCover: 'linear-gradient(135deg, #a8edea, #fed6e3)',
        userId: 'u_003',
        nickName: '生活妙招',
        avatar: 'linear-gradient(135deg, #a8edea, #fed6e3)',
        duration: 587,
        durationText: '9:47',
        playCount: 670000,
        likeCount: 34000,
        danmuCount: 678,
        commentCount: 890,
        coinCount: 5600,
        collectCount: 12000,
        status: 3,
        statusName: '已发布',
        reviewReason: null,
        auditTime: '2024-10-09 16:00:00',
        auditorId: 'a_002',
        createTime: '2024-10-09',
        createTimeAgo: '6 天前',
        pCategoryId: 4,
        categoryId: 41,
        categoryName: '生活',
        tags: '出租屋,改造,生活妙招',
        introduction: '穷装出租屋，100 元也能改出温馨感...',
        recommendType: 1,
        likeCountActive: false,
        collectCountActive: false,
        coinCountActive: false,
    },
];

// ===== 评论数据（对标 video_comment 表）=====
// 数据结构：每个评论有 children 字段，支持多级嵌套（递归）
const COMMENTS = [
    {
        commentId: 'c_001',
        videoId: 'v_001',
        userId: 'u_002',
        nickName: 'AI 实验室',
        avatar: USERS['u_002'].avatar,
        content: '讲解得很清晰，特别是 Qwik 的 resumability 那部分，让我对这个框架有了新的认识！',
        replyUserId: null,
        replyNickName: null,
        topType: 0,
        likeCount: 234,
        hateCount: 2,
        postTime: '2 小时前',
        children: [
            {
                commentId: 'c_001_1',
                videoId: 'v_001',
                userId: 'u_001',
                nickName: '前端早茶',
                avatar: USERS['u_001'].avatar,
                content: '感谢支持！下期会讲更多 Qwik 的细节',
                replyUserId: 'u_002',
                replyNickName: 'AI 实验室',
                topType: 0,
                likeCount: 56,
                hateCount: 0,
                postTime: '1 小时前',
                children: [
                    {
                        commentId: 'c_001_1_1',
                        videoId: 'v_001',
                        userId: 'u_002',
                        nickName: 'AI 实验室',
                        avatar: USERS['u_002'].avatar,
                        content: '太好了，期待下一期！',
                        replyUserId: 'u_001',
                        replyNickName: '前端早茶',
                        topType: 0,
                        likeCount: 12,
                        hateCount: 0,
                        postTime: '45 分钟前',
                        children: [
                            {
                                commentId: 'c_001_1_1_1',
                                videoId: 'v_001',
                                userId: 'u_001',
                                nickName: '前端早茶',
                                avatar: USERS['u_001'].avatar,
                                content: '应该这周末就出～',
                                replyUserId: 'u_002',
                                replyNickName: 'AI 实验室',
                                topType: 0,
                                likeCount: 5,
                                hateCount: 0,
                                postTime: '30 分钟前',
                                children: [],
                            }
                        ],
                    }
                ],
            }
        ],
    },
    {
        commentId: 'c_002',
        videoId: 'v_001',
        userId: 'u_003',
        nickName: '技术宅小李',
        avatar: 'linear-gradient(135deg, #43e97b, #38f9d7)',
        content: '看了三个框架的对比，对 SolidJS 的性能数据有点疑惑，是不是因为它牺牲了开发体验？',
        replyUserId: null,
        replyNickName: null,
        topType: 0,
        likeCount: 89,
        hateCount: 1,
        postTime: '5 小时前',
        children: [],
    },
    {
        commentId: 'c_003',
        videoId: 'v_001',
        userId: 'u_004',
        nickName: '前端初学者',
        avatar: 'linear-gradient(135deg, #ff9a9e, #fecfef)',
        content: '作为新人，想问下从哪个框架开始学比较好？',
        replyUserId: null,
        replyNickName: null,
        topType: 0,
        likeCount: 45,
        hateCount: 0,
        postTime: '1 天前',
        children: [],
    },
];

// ===== 弹幕数据（对标 video_danmu 表）=====
const DANMU = [
    { danmuId: 'd_001', videoId: 'v_001', fileId: 'f_001', userId: 'u_002', nickName: 'AI 实验室', text: '前方高能', time: 1.5, color: '#FFFFFF', postTime: '2 小时前' },
    { danmuId: 'd_002', videoId: 'v_001', fileId: 'f_001', userId: 'u_003', nickName: '美食家小王', text: '终于等到这个视频！', time: 5.2, color: '#FF0000', postTime: '1 小时前' },
    { danmuId: 'd_003', videoId: 'v_001', fileId: 'f_001', userId: 'u_001', nickName: '前端早茶', text: '记得三连支持哦~', time: 12.0, color: '#FFFF00', postTime: '30 分钟前' },
    { danmuId: 'd_004', videoId: 'v_001', fileId: 'f_001', userId: 'u_002', nickName: 'AI 实验室', text: '讲得太好了', time: 15.0, color: '#00FF00', postTime: '25 分钟前' },
    { danmuId: 'd_005', videoId: 'v_001', fileId: 'f_001', userId: 'u_003', nickName: '美食家小王', text: '收藏了', time: 20.0, color: '#FFFFFF', postTime: '20 分钟前' },
    { danmuId: 'd_006', videoId: 'v_001', fileId: 'f_001', userId: 'u_001', nickName: '前端早茶', text: '666', time: 25.0, color: '#FF69B4', postTime: '18 分钟前' },
    { danmuId: 'd_007', videoId: 'v_001', fileId: 'f_001', userId: 'u_002', nickName: 'AI 实验室', text: '干货满满', time: 30.0, color: '#FFFFFF', postTime: '15 分钟前' },
    { danmuId: 'd_008', videoId: 'v_001', fileId: 'f_001', userId: 'u_003', nickName: '美食家小王', text: 'React 还是 Vue', time: 35.0, color: '#87CEEB', postTime: '12 分钟前' },
    { danmuId: 'd_009', videoId: 'v_001', fileId: 'f_001', userId: 'u_002', nickName: 'AI 实验室', text: '学到了', time: 40.0, color: '#00FF00', postTime: '10 分钟前' },
    { danmuId: 'd_010', videoId: 'v_001', fileId: 'f_001', userId: 'u_001', nickName: '前端早茶', text: '赞！', time: 45.0, color: '#FFFFFF', postTime: '8 分钟前' },
    { danmuId: 'd_011', videoId: 'v_002', fileId: 'f_001', userId: 'u_001', nickName: '前端早茶', text: '深度学习入门必看', time: 2.0, color: '#FFFFFF', postTime: '3 小时前' },
    { danmuId: 'd_012', videoId: 'v_002', fileId: 'f_001', userId: 'u_003', nickName: '美食家小王', text: '有点难但很有意思', time: 8.0, color: '#FFFF00', postTime: '2 小时前' },
    { danmuId: 'd_013', videoId: 'v_002', fileId: 'f_001', userId: 'u_002', nickName: 'AI 实验室', text: '神经网络入门', time: 15.0, color: '#FF0000', postTime: '1 小时前' },
    { danmuId: 'd_014', videoId: 'v_002', fileId: 'f_001', userId: 'u_001', nickName: '前端早茶', text: '代码在哪里下载？', time: 22.0, color: '#FFFFFF', postTime: '50 分钟前' },
    { danmuId: 'd_015', videoId: 'v_002', fileId: 'f_001', userId: 'u_003', nickName: '美食家小王', text: '三连了！', time: 28.0, color: '#FF69B4', postTime: '40 分钟前' },
    { danmuId: 'd_016', videoId: 'v_003', fileId: 'f_001', userId: 'u_002', nickName: 'AI 实验室', text: '好饿啊', time: 1.0, color: '#FFFFFF', postTime: '4 天前' },
    { danmuId: 'd_017', videoId: 'v_003', fileId: 'f_001', userId: 'u_001', nickName: '前端早茶', text: '学到了意面做法', time: 3.5, color: '#00FF00', postTime: '4 天前' },
    { danmuId: 'd_018', videoId: 'v_003', fileId: 'f_001', userId: 'u_003', nickName: '美食家小王', text: '周末做一下', time: 7.0, color: '#FFFFFF', postTime: '3 天前' },
    { danmuId: 'd_019', videoId: 'v_004', fileId: 'f_001', userId: 'u_001', nickName: '前端早茶', text: 'iPhone 还是香', time: 10.0, color: '#FFFFFF', postTime: '1 天前' },
    { danmuId: 'd_020', videoId: 'v_004', fileId: 'f_001', userId: 'u_002', nickName: 'AI 实验室', text: '等降价中', time: 18.0, color: '#FFFF00', postTime: '1 天前' },
    { danmuId: 'd_021', videoId: 'v_004', fileId: 'f_001', userId: 'u_003', nickName: '美食家小王', text: '安卓用户路过', time: 21.0, color: '#FF0000', postTime: '20 小时前' },
    { danmuId: 'd_022', videoId: 'v_005', fileId: 'f_001', userId: 'u_001', nickName: '前端早茶', text: 'HIIT 真累', time: 5.0, color: '#FFFFFF', postTime: '4 天前' },
    { danmuId: 'd_023', videoId: 'v_005', fileId: 'f_001', userId: 'u_002', nickName: 'AI 实验室', text: '坚持打卡', time: 8.0, color: '#00FF00', postTime: '3 天前' },
];

// ===== 历史记录（对标 play_history 表）=====
const HISTORY = [
    { ...VIDEOS[0], historyId: 'h_001', watchedTime: 754, watchedAt: '今天 14:30' },
    { ...VIDEOS[3], historyId: 'h_002', watchedTime: 920, watchedAt: '今天 09:15' },
    { ...VIDEOS[5], historyId: 'h_003', watchedTime: 600, watchedAt: '昨天 21:42' },
    { ...VIDEOS[6], historyId: 'h_004', watchedTime: 2400, watchedAt: '昨天 15:08' },
    { ...VIDEOS[2], historyId: 'h_005', watchedTime: 495, watchedAt: '本周 10:30' },
    { ...VIDEOS[7], historyId: 'h_006', watchedTime: 587, watchedAt: '本周 16:20' },
];

// ===== 视频系列数据（对标 video_series 表）=====
const VIDEO_SERIES = [
    { seriesId: 'srs_001', userId: 'u_001', seriesName: '前端入门教程', seriesIntro: '从零开始学习前端开发', sort: 1, videoCount: 5 },
    { seriesId: 'srs_002', userId: 'u_002', seriesName: 'AI 基础系列', seriesIntro: '人工智能入门到实践', sort: 1, videoCount: 3 },
    { seriesId: 'srs_003', userId: 'u_003', seriesName: '家常菜大全', seriesIntro: '每天一道家常菜', sort: 1, videoCount: 8 },
];

// ===== 收藏数据（对标 collection 表）=====
const COLLECTIONS = [
    { collectionId: 1, userId: 'u_001', videoId: 'v_002', collectionGroupId: 0, createdAt: '2024-10-12' },
    { collectionId: 2, userId: 'u_001', videoId: 'v_003', collectionGroupId: 0, createdAt: '2024-10-13' },
    { collectionId: 3, userId: 'u_002', videoId: 'v_001', collectionGroupId: 0, createdAt: '2024-10-14' },
    { collectionId: 4, userId: 'u_003', videoId: 'v_004', collectionGroupId: 0, createdAt: '2024-10-15' },
];

// ===== 消息数据（对标 user_message 表）=====
const MESSAGES = [
    { messageId: 'm_001', messageType: 5, extendMsgId: 'u_001', content: '前端早茶 关注了你', createTime: '5 分钟前', readed: false, fromUser: USERS['u_001'] },
    { messageId: 'm_002', messageType: 4, extendMsgId: 'v_001', content: 'AI 实验室 评论了你的视频："讲解得很清晰..."', createTime: '2 小时前', readed: false, fromUser: USERS['u_002'] },
    { messageId: 'm_003', messageType: 2, extendMsgId: 'v_001', content: '美食家小王 点赞了你的视频："2024 前端框架" 获得了 1.2 万个赞', createTime: '5 小时前', readed: false, fromUser: USERS['u_003'] },
    { messageId: 'm_004', messageType: 1, extendMsgId: 'sys', content: '你的视频"2024 前端框架"已通过审核', createTime: '1 天前', readed: true, fromUser: null },
    { messageId: 'm_005', messageType: 4, extendMsgId: 'v_003', content: '美食家小王 回复了你的评论："感谢支持！下期会讲更多家常菜的做法"', createTime: '2 天前', readed: true, fromUser: USERS['u_003'] },
    { messageId: 'm_006', messageType: 3, extendMsgId: 'v_002', content: 'AI 实验室 收藏了你的视频："深度学习入门教程"', createTime: '3 天前', readed: true, fromUser: USERS['u_002'] },
    { messageId: 'm_007', messageType: 1, extendMsgId: 'sys', content: '系统通知：服务器将于 2025-02-01 02:00-04:00 进行维护升级', createTime: '1 周前', readed: true, fromUser: null },
];

// ===== 系统设置（对标 sys_setting 表）=====
const SYS_SETTING = {
    registerCoinCount: 5,
    commentOpen: true,
    danmuOpen: true,
    videoAudit: true,
};

// ===== 搜索关键词热度（对标 search_keyword_count 表）=====
const HOT_SEARCH = ['前端框架', 'Python 教程', 'iPhone 16', '黑神话悟空', '居家美食', '健身训练', '旅行 vlog'];

// ===== 路由处理（Mock）=====
const MockApi = {
    handle(url, params) {
        const today = new Date().toISOString().split('T')[0];

        switch (url) {
            case Api.loadRecommendVideo:
                return VIDEOS;
            case Api.search:
                return {
                    list: VIDEOS,
                    totalCount: VIDEOS.length,
                    pageNo: params?.pageNo || 1,
                    pageSize: 30,
                    pageTotal: 1,
                };
            case Api.getVideoInfo: {
                const v = VIDEOS.find(x => x.videoId === params?.videoId);
                return {
                    videoInfo: v,
                    userActionList: [],
                };
            }
            case Api.getVideoRecommend:
                return VIDEOS.filter(v => v.videoId !== params?.videoId).slice(0, 8);
            case Api.loadHotVideoList:
                return {
                    list: VIDEOS,
                    totalCount: VIDEOS.length,
                    pageNo: params?.pageNo || 1,
                    pageSize: 30,
                    pageTotal: 1,
                };
            case Api.loadComment:
                return {
                    list: COMMENTS,
                    totalCount: COMMENTS.length,
                    pageNo: params?.pageNo || 1,
                    pageSize: 20,
                    pageTotal: 1,
                };
            case Api.loadDanmu:
                return DANMU;
            case Api.login:
                return USERS['u_005'];
            case Api.autoLogin:
                return USERS['u_005'];
            case Api.logout:
                return null;
            case Api.loadAllCategory:
                return CATEGORIES;
            case Api.getSysSetting:
                return SYS_SETTING;
            case Api.playHistory:
                return HISTORY;
            case Api.loadUserMessage:
                return {
                    list: MESSAGES,
                    totalCount: MESSAGES.length,
                    pageNo: 1,
                    pageSize: 30,
                    pageTotal: 1,
                };
            case Api.getNoReadCount:
                return MESSAGES.filter(m => !m.readed).length;
            case Api.uHomeGetUserInfo:
                return USERS[params?.userId] || USERS['u_001'];
            case Api.getUserCountInfo:
                return {
                    focusCount: 23,
                    fansCount: 156,
                    currentCoinCount: 100,
                };
            case Api.uHomeLoadCollection:
                return VIDEOS.slice(0, 4);
            case Api.getSearchKeywordTop:
                return HOT_SEARCH;
            case Api.uHomeSeriesLoadVideoSeries:
                return VIDEO_SERIES;
            case Api.uHomeSeriesLoadAllVideo:
                return VIDEOS.slice(0, 3);
            case Api.uHomeSeriesGetVideoSeriesDetail:
                return VIDEO_SERIES[0] || null;
            case Api.uHomeSeriesLoadVideoSeriesWithVideo:
                return { seriesInfo: VIDEO_SERIES[0], videoList: VIDEOS.slice(0, 3) };
            case Api.uHomeSeriesSaveVideoSeries:
            case Api.uHomeSeriesDelVideoSeries:
            case Api.uHomeSeriesSaveSeriesVideo:
            case Api.uHomeSeriesDelSeriesVideo:
            case Api.uHomeSeriesChangeVideoSeriesSort:
                return { success: true };
            case Api.uHomeSaveTheme:
            case Api.ucDeleteVideo:
                return { success: true };
            default:
                console.warn('Mock not implemented:', url, params);
                // 对于未实现的接口，返回空数据
                if (url.includes('series') || url.includes('collection')) return [];
                return null;
        }
    },
};