/**
 * API 路径常量
 * 完全对标 viewhub-front-web/src/utils/Api.ts
 * 后端接口与原项目保持一致
 */
const Api = {
    // ===== 账号模块（对标 viewhub AccountController）=====
    checkCode: '/account/checkCode',
    login: '/account/login',
    logout: '/account/logout',
    register: '/account/register',
    autoLogin: '/account/autoLogin',
    getUserCountInfo: '/account/getUserCountInfo',
    sendEmailCode: '/account/sendEmailCode',

    // ===== 分类模块（对标 CategoryController）=====
    loadAllCategory: '/category/loadAllCategory',

    // ===== 系统设置（对标 SysSettingController）=====
    getSysSetting: '/sysSetting/getSetting',

    // ===== 文件上传（对标 FileController）=====
    preUploadVideo: '/file/preUploadVideo',
    uploadVideo: '/file/uploadVideo',
    delUploadVideo: '/file/delUploadVideo',
    getUploadedChunks: '/file/getUploadedChunks',
    uploadImage: '/file/uploadImage',

    // ===== 用户中心投稿（对标 UCenterVideoPostController）=====
    postVideo: '/ucenter/postVideo',
    saveVideoInteraction: '/ucenter/saveVideoInteraction',
    getVideoByVideoId: '/ucenter/getVideoByVideoId',
    loadUcenterVideoList: '/ucenter/loadVideoList',
    getUcenterVideoCountInfo: '/ucenter/getVideoCountInfo',

    // ===== 用户中心统计（对标 UcenterStatisticsController）=====
    ucGetActualTimeStatisticsInfo: '/ucenter/getActualTimeStatisticsInfo',
    getWeekStatisticsInfo: '/ucenter/getWeekStatisticsInfo',
    ucDeleteVideo: '/ucenter/deleteVideo',

    // ===== 视频模块（对标 VideoController）=====
    loadRecommendVideo: '/video/loadRecommendVideo',
    loadVideo: '/video/loadVideo',
    loadVideoPList: '/video/loadVideoPList',
    getVideoResource: '/api/file/videoResource',
    getVideoInfo: '/video/getVideoInfo',
    search: '/video/search',
    getVideoRecommend: '/video/getVideoRecommend',
    getSearchKeywordTop: '/video/getSearchKeywordTop',
    loadHotVideoList: '/video/loadHotVideoList',
    reportVideoPlayOnline: '/video/reportVideoPlayOnline',

    // ===== 评论模块（对标 VideoCommentController）=====
    loadComment: '/comment/loadComment',
    postComment: '/comment/postComment',
    userDelComment: '/comment/userDelComment',
    userTopComment: '/comment/topComment',
    userCancelTopComment: '/comment/cancelTopComment',

    // ===== 弹幕模块（对标 VideoDanmuController）=====
    loadDanmu: '/danmu/loadDanmu',
    postDanmu: '/danmu/postDanmu',

    // ===== 用户行为（对标 UserActionController）=====
    userAction: '/userAction/doAction',

    // ===== 播放历史（对标 VideoPlayHistoryController）=====
    playHistory: '/history/loadHistory',
    delHistory: '/history/delHistory',
    cleanHistory: '/history/cleanHistory',

    // ===== 消息中心（对标 UserMessageController）=====
    getNoReadCount: '/message/getNoReadCount',
    loadUserMessage: '/message/loadMessage',
    delMessage: '/message/delMessage',
    getNoReadCountGroup: '/message/getNoReadCountGroup',
    readAll: '/message/readAll',

    // ===== 个人主页（对标 UHomeController）=====
    uHomeUpdateUserInfo: '/uhome/updateUserInfo',
    uHomeLoadVideo: '/uhome/loadVideoList',
    uHomeGetUserInfo: '/uhome/getUserInfo',

    // ===== 关注（对标 UHomeController）=====
    uHomeFocus: '/uhome/focus',
    uHomeCancelFocus: '/uhome/cancelFocus',
    uHomeFocusList: '/uhome/loadFocusList',
    uHomeFansList: '/uhome/loadFansList',

    // ===== 视频系列（对标 UHomeVideoSeriesController）=====
    uHomeSeriesLoadVideoSeries: '/uhome/series/loadVideoSeries',
    uHomeSeriesLoadAllVideo: '/uhome/series/loadAllVideo',
    uHomeSeriesSaveVideoSeries: '/uhome/series/saveVideoSeries',
    uHomeSeriesChangeVideoSeriesSort: '/uhome/series/changeVideoSeriesSort',
    uHomeSeriesGetVideoSeriesDetail: '/uhome/series/getVideoSeriesDetail',
    uHomeSeriesDelVideoSeries: '/uhome/series/delVideoSeries',
    uHomeSeriesSaveSeriesVideo: '/uhome/series/saveSeriesVideo',
    uHomeSeriesDelSeriesVideo: '/uhome/series/delSeriesVideo',
    uHomeSeriesLoadVideoSeriesWithVideo: '/uhome/series/loadVideoSeriesWithVideo',

    // ===== 收藏（对标 UHomeController）=====
    uHomeLoadCollection: '/uhome/loadUserCollection',
    saveTheme: '/uhome/saveTheme',

    // ===== 文件下载 =====
    sourcePath: '/api/file/getResource?sourceName=',
};

// ===== Axios 风格请求封装（对标 Request.ts）=====
class ApiClient {
    constructor() {
        this.baseURL = '/api';
        this.timeout = 10000;
        this.headers = {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
        };
    }

    /**
     * 统一请求方法
     * 返回 Promise<ApiResponse<T> | null>
     * 对标 viewhub Request.ts：拦截器 + 错误处理 + Loading
     */
    async request(config) {
        const { url, method = 'GET', params, showLoading = true, showError = true } = config;

        if (showLoading) showLoadingOverlay();

        try {
            // 这里实际项目中应该 fetch /api + url
            // demo 中直接返回 mock 数据
            const mockData = MockApi.handle(url, params);
            const response = {
                code: 200,
                data: mockData,
            };

            if (response.code === 200) {
                hideLoadingOverlay();
                return response;
            } else if (response.code === 901) {
                // 登录态失效
                localStorage.removeItem('userInfo');
                location.hash = '#/login';
                return null;
            } else {
                if (showError) showToast('info' in response ? response.info : '请求失败');
                return null;
            }
        } catch (error) {
            if (showError) showToast('网络异常');
            return null;
        } finally {
            hideLoadingOverlay();
        }
    }

    get(url, params, config = {}) {
        return this.request({ ...config, url, method: 'GET', params });
    }

    post(url, params, config = {}) {
        return this.request({ ...config, url, method: 'POST', params });
    }
}

const http = new ApiClient();

// Loading 模拟
function showLoadingOverlay() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) overlay.style.display = 'flex';
}
function hideLoadingOverlay() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) overlay.style.display = 'none';
}

// Toast 模拟
function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 2500);
}

// ===== 业务 API 调用封装（完全对标原 Api.ts 风格）=====
async function loadRecommendVideo() {
    const res = await http.get(Api.loadRecommendVideo);
    return res?.data || [];
}

async function searchVideo(keyword, orderType, pageNo) {
    const res = await http.get(Api.search, { keyword, orderType, pageNo });
    return res?.data || { list: [], totalCount: 0 };
}

async function getVideoInfo(videoId) {
    const res = await http.get(Api.getVideoInfo, { videoId });
    return res?.data || null;
}

async function getVideoRecommend(keyword, videoId) {
    const res = await http.get(Api.getVideoRecommend, { keyword, videoId });
    return res?.data || [];
}

async function loadHotVideoList(pageNo) {
    const res = await http.get(Api.loadHotVideoList, { pageNo });
    return res?.data || { list: [], totalCount: 0 };
}

async function loadComment(videoId, pageNo) {
    const res = await http.get(Api.loadComment, { videoId, pageNo });
    return res?.data || { list: [], totalCount: 0 };
}

async function postComment(commentData) {
    const res = await http.post(Api.postComment, commentData);
    return res?.data || null;
}

async function loadDanmu(videoId, fileId) {
    const res = await http.get(Api.loadDanmu, { videoId, fileId });
    return res?.data || [];
}

async function postDanmu(danmuData) {
    const res = await http.post(Api.postDanmu, danmuData);
    return res?.data || null;
}

async function doUserAction(actionData, callback) {
    const res = await http.post(Api.userAction, actionData, { showLoading: true });
    if (res?.data !== null) callback?.(res.data);
}

async function login(email, password) {
    const res = await http.post(Api.login, { email, password }, { showLoading: true });
    if (res?.code === 200) {
        localStorage.setItem('userInfo', JSON.stringify(res.data));
        return res.data;
    }
    return null;
}

async function autoLogin() {
    const res = await http.get(Api.autoLogin, null, { showError: false });
    if (res?.data) {
        localStorage.setItem('userInfo', JSON.stringify(res.data));
        return res.data;
    }
    return null;
}

async function logout() {
    const res = await http.post(Api.logout, null, { showLoading: true });
    if (res?.code === 200) {
        localStorage.removeItem('userInfo');
    }
}

async function loadAllCategory() {
    const res = await http.get(Api.loadAllCategory);
    return res?.data || [];
}

async function getSysSetting() {
    const res = await http.get(Api.getSysSetting);
    return res?.data || {};
}

async function loadHistory() {
    const res = await http.get(Api.playHistory);
    return res?.data || [];
}

async function cleanHistory() {
    const res = await http.post(Api.cleanHistory, null, { showLoading: true });
    return res?.code === 200;
}

async function loadMessage(messageType) {
    const res = await http.get(Api.loadUserMessage, { messageType });
    return res?.data || { list: [], totalCount: 0 };
}

async function getNoReadCount() {
    const res = await http.get(Api.getNoReadCount);
    return res?.data || 0;
}

async function getUserHomeInfo(userId) {
    const res = await http.get(Api.uHomeGetUserInfo, { userId });
    return res?.data || null;
}

async function focusUser(focusUserId) {
    const res = await http.post(Api.uHomeFocus, { focusUserId }, { showLoading: true });
    return res?.code === 200;
}

async function cancelFocus(focusUserId) {
    const res = await http.post(Api.uHomeCancelFocus, { focusUserId }, { showLoading: true });
    return res?.code === 200;
}

async function getUserCountInfo() {
    const res = await http.get(Api.getUserCountInfo);
    return res?.data || {};
}

async function loadUserCollection(userId) {
    const res = await http.get(Api.uHomeLoadCollection, { userId });
    return res?.data || [];
}