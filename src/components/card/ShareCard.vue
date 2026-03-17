<template>
    <!-- 外层容器：模拟纸张肌理+全屏背景 -->
    <div class="share-card-container min-h-screen bg-[#F7F4EF] flex items-center justify-center px-4 sm:px-6 md:px-8 max-w-4xl mx-auto w-full"
         style="background-image: url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMCIgaGVpZ2h0PSIzMCI+PHJlY3Qgd2lkdGg9IjMwIiBoZWlnaHQ9IjMwIiByeD0iMiIgcnk9IjIiIGZpbGw9IiNGRkZGRkYiIGZpbHRlcj0idXJsKCNhKSIgb3BhY2l0eT0iMC4wMyIvPjwvc3ZnPg=='); background-repeat: repeat;">

        <!-- 加载状态（手写风适配） -->
        <div v-if="loading" class="status-card text-center py-20 px-12 bg-[#FFFFFF] bg-opacity-90 rounded-md shadow-[0_2px_8px_0_rgba(0,0,0,0.04)] border border-[#E8E4DE]">
            <div class="inline-block animate-spin rounded-full h-10 w-10 border-2 border-t-[#C8553D] border-r-transparent border-b-[#C8553D] border-l-transparent"></div>
            <p class="mt-6 text-[#777777] font-light text-sm tracking-wider" style="font-family: 'Ma Shan Zheng', cursive;">加载中...</p>
        </div>

        <!-- 错误状态（手写风适配） -->
        <div v-else-if="error" class="status-card text-center max-w-md w-full bg-[#FFFFFF] bg-opacity-90 rounded-md shadow-[0_2px_8px_0_rgba(0,0,0,0.04)] p-12 border border-[#E8E4DE] relative">
            <div class="text-[#C8553D] mb-8">
                <i class="fa fa-exclamation-circle text-4xl"></i>
            </div>
            <h3 class="text-lg font-medium text-[#333333] mb-4" style="font-family: 'Ma Shan Zheng', cursive;">加载失败</h3>
            <p class="text-[#777777] mb-8 text-sm leading-relaxed" style="font-family: 'Ma Shan Zheng', cursive;">{{ errorMessage }}</p>
            <button
                @click="reloadData"
                class="px-6 py-2.5 bg-[#C8553D] text-white rounded-md hover:bg-[#A64430] transition-all duration-300 ease-out active:scale-[0.98] disabled:opacity-60 font-medium text-sm"
                style="font-family: 'Ma Shan Zheng', cursive;"
            >
                重试
            </button>
        </div>

        <!-- 需要登录（手写风适配） -->
        <div v-else-if="needLogin" class="status-card text-center max-w-md w-full bg-[#FFFFFF] bg-opacity-90 rounded-md shadow-[0_2px_8px_0_rgba(0,0,0,0.04)] p-12 border border-[#E8E4DE] relative">
            <div class="text-[#C8553D] mb-8">
                <i class="fa fa-lock text-4xl"></i>
            </div>
            <h3 class="text-lg font-medium text-[#333333] mb-4" style="font-family: 'Ma Shan Zheng', cursive;">需要登录</h3>
            <p class="text-[#777777] mb-8 text-sm leading-relaxed" style="font-family: 'Ma Shan Zheng', cursive;">该内容需要登录后才能查看</p>
            <button
                @click="gotoLogin"
                class="px-6 py-2.5 bg-[#C8553D] text-white rounded-md hover:bg-[#A64430] transition-all duration-300 ease-out active:scale-[0.98] font-medium text-sm"
                style="font-family: 'Ma Shan Zheng', cursive;"
            >
                前往登录
            </button>
        </div>

        <!-- 无权限（手写风适配） -->
        <div v-else-if="noPermission" class="status-card text-center max-w-md w-full bg-[#FFFFFF] bg-opacity-90 rounded-md shadow-[0_2px_8px_0_rgba(0,0,0,0.04)] p-12 border border-[#E8E4DE] relative">
            <div class="text-[#C8553D] mb-8">
                <i class="fa fa-ban text-4xl"></i>
            </div>
            <h3 class="text-lg font-medium text-[#333333] mb-4" style="font-family: 'Ma Shan Zheng', cursive;">无访问权限</h3>
            <p class="text-[#777777] text-sm leading-relaxed" style="font-family: 'Ma Shan Zheng', cursive;">您没有权限查看此内容</p>
        </div>

        <!-- 需要密码（手写风适配） -->
        <div v-else-if="needPassword" class="status-card max-w-md w-full bg-[#FFFFFF] bg-opacity-90 rounded-md shadow-[0_2px_8px_0_rgba(0,0,0,0.04)] overflow-hidden border border-[#E8E4DE]">
            <div class="bg-gradient-to-r from-[#C8553D] to-[#A64430] text-white p-6">
                <h3 class="text-lg font-medium" style="font-family: 'Ma Shan Zheng', cursive;">受保护内容</h3>
                <p class="text-[#FFF5F2] text-sm mt-1 opacity-90" style="font-family: 'Ma Shan Zheng', cursive;">此内容需要密码才能查看</p>
            </div>
            <div class="p-8">
                <div class="mb-8">
                    <label for="password" class="block text-[#555555] mb-3 text-sm font-medium flex items-center gap-2" style="font-family: 'Ma Shan Zheng', cursive;">
                        <i class="fa fa-key text-[#C8553D] text-sm"></i>
                        请输入访问密码
                    </label>
                    <input
                        id="password"
                        v-model="password"
                        type="password"
                        class="w-full px-4 py-3 border border-[#E8E4DE] rounded-md focus:outline-none focus:ring-2 focus:ring-[#C8553D]/30 focus:border-[#C8553D] transition-all duration-300 bg-white bg-opacity-80 placeholder:text-[#AAAAAA]"
                        placeholder="请输入密码"
                        style="font-family: 'Ma Shan Zheng', cursive;"
                    >
                    <p v-if="passwordError" class="text-[#C8553D] text-sm mt-2 flex items-center gap-2" style="font-family: 'Ma Shan Zheng', cursive;">
                        <i class="fa fa-exclamation-triangle text-xs"></i>
                        {{ passwordError }}
                    </p>
                </div>
                <button
                    @click="submitPassword"
                    :disabled="submittingPassword"
                    class="w-full py-3 bg-gradient-to-r from-[#C8553D] to-[#A64430] text-white rounded-md hover:opacity-95 transition-all duration-300 ease-out active:scale-[0.98] disabled:opacity-60 font-medium text-sm"
                    style="font-family: 'Ma Shan Zheng', cursive;"
                >
                    <span v-if="submittingPassword"><i class="fa fa-spinner fa-spin text-xs mr-2"></i> 验证中...</span>
                    <span v-else><i class="fa fa-check text-xs mr-2"></i> 确认密码</span>
                </button>
            </div>
        </div>

        <!-- 核心卡片（1:1还原图片设计） -->
        <div v-else class="core-card max-w-2xl w-full bg-[#FFFFFF] bg-opacity-90 rounded-md shadow-[0_4px_16px_0_rgba(0,0,0,0.03),0_2px_8px_0_rgba(0,0,0,0.02)] transition-all duration-500 ease-out hover:shadow-[0_6px_20px_0_rgba(0,0,0,0.05),0_3px_10px_0_rgba(0,0,0,0.03)] hover:-translate-y-1 p-8 sm:p-12 relative">
            <!-- 左上角头像 -->
            <div class="absolute top-6 left-6">
                <!-- 分享人 与头像横向排版 -->
                <div class="flex items-center gap-2">
                    <img
                        title= "分享人"
                        :src="shareUserAvatar"
                        class="w-10 h-10 rounded-full object-cover"
                    >
                    <p class="text-[#333333] text-sm font-medium" style="font-family: 'Ma Shan Zheng', cursive;">
                        {{ shareUserName }}
                    </p>
                </div>
            </div>

            <!-- 核心文案区（完全模拟手写排版） -->
            <div class="poem-content relative pt-6">
                <!-- 首行标题+红线强调 -->
                <p class="text-[#333333] text-xl sm:text-2xl leading-[2.2] font-light mb-6 relative pl-1" style="font-family: 'Ma Shan Zheng', cursive;">
                    <span class="inline-block relative pb-1">
                        {{ poemTitle }}
                        <span class="absolute bottom-0 left-0 w-full h-[1px] bg-[#C8553D]"></span>
                    </span>
                </p>

                <!-- 正文内容 -->
                <p
                    class="text-[#333333] text-lg sm:text-xl leading-[2.2] font-light pl-1"
                    v-html="formattedPoemContent"
                    style="font-family: 'Ma Shan Zheng', cursive;"
                ></p>

                <!-- 作者信息 -->
                <div class="text-right mt-12 mr-2">
                    <p class="text-[#777777] text-sm font-light" style="font-family: 'Ma Shan Zheng', cursive;">
                        《{{ poet }}》 文/{{ poemAuthor }}
                    </p>
                </div>

                <!-- 底部标识 -->
                <div class="text-center mt-12 pt-4 border-t border-[#E8E4DE]">
                    <p class="text-[#AAAAAA] text-xs font-light" style="font-family: 'Ma Shan Zheng', cursive;">
                        <a href="https://gin.hk.cn/" class="hover:text-[#C8553D] transition-colors duration-300">
                            <i class="fa fa-star-o text-[#C8553D] text-xs mr-1"></i> 青书
                        </a>
                    </p>
                </div>
            </div>

            <!-- 分享按钮 -->
            <div class="absolute top-6 right-6 text-[#C8553D] opacity-40 hover:opacity-100 transition-opacity duration-300 cursor-pointer">
                <i class="fa fa-share-alt"></i>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, defineProps } from 'vue';
import axios from '@/api';
import { useRouter, useRoute } from 'vue-router';
import { useStore } from 'vuex'
import { ENV } from '@/config/env'

const store = useStore()
const router = useRouter();
const route = useRoute();

// 接收路由参数（功能逻辑完全保留）
const props = defineProps({
    shareType: {
        type: String,
        required: true
    },
    resourceId: {
        type: String,
        required: true
    },
    shareHash: {
        type: String,
        required: true
    }
});

// 当前用户状态
const currentUser = ref({
    isLoggedIn: false,
    userId: null
});

// 获取当前用户状态
const fetchCurrentUser = async () => {
    try {
        const user = store.state.user
        if (user) {
            currentUser.value = {
                isLoggedIn: true,
                userId: user.id
            };
        } else {
            currentUser.value = {
                isLoggedIn: false,
                userId: null
            };
        }
    } catch (err) {
        console.error('获取用户状态失败:', err);
        currentUser.value = {
            isLoggedIn: false,
            userId: null
        };
    }
};

// 状态管理
const loading = ref(true);
const error = ref(false);
const errorMessage = ref('');
const needPassword = ref(false);
const needLogin = ref(false);
const noPermission = ref(false);
const password = ref('');
const passwordError = ref('');
const submittingPassword = ref(false);
const quoteId = ref(null);
const shareMode = ref('');

// 文案数据
const poet = ref('');
const poemTitle = ref('');
const poemContent = ref('');
const poemAuthor = ref('');

// 分享人信息
const shareUserName = ref('Gin');
const shareUserAvatar = ref(`${ENV.API_FRONT}/api/public/oss/files?fileKey=k2025-26i1q0Ga5wwxHKUkRW23xmb62PZgdFUl57v6O`);
const shareTime = ref('');

// 文案格式化（保留核心逻辑，适配手写换行）
const formattedPoemContent = computed(() => {
    return poemContent.value
        .replace(/，(?!<br>)/g, '，<br>')
        .replace(/。(?!<br>)/g, '。<br>')
        .replace(/？(?!<br>)/g, '？<br>')
        .replace(/……(?!<br>)/g, '……<br>');
});

// 构建分享链接
const getShareUrl = () => {
    return `${props.shareType}/${props.resourceId}/${props.shareHash}`;
};

// 构建当前页面URL（登录跳转用）
const getCurrentPageUrl = () => {
    return router.resolve({
        path: route.path,
        query: route.query,
        params: route.params
    }).href;
};

// 检查用户权限
const checkUserPermission = (authorizedUsers) => {
    if (!currentUser.value.isLoggedIn) {
        return { hasPermission: false, needLogin: true };
    }

    const hasPermission = authorizedUsers.includes(currentUser.value.userId);
    return { hasPermission, needLogin: false };
};

// 获取分享链接详情
const fetchShareDetail = async () => {
    try {
        const shareUrl = getShareUrl();
        const response = await axios.get('/public/share/detail', {
            params: {
                shareUrl: shareUrl
            }
        });

        const result = response.data;
        if (result.code === 200 && result.data) {
            const detail = result.data;
            shareMode.value = detail.accessControl;

            if (detail.accessControl === 1) {
                quoteId.value = detail.quoteId;
                detail.detailFetched = true;
                return detail;
            } else if (detail.accessControl === 2) {
                needPassword.value = true;
                detail.detailFetched = true;
                return detail;
            } else if (detail.accessControl === 3) {
                const { hasPermission, needLogin: loginRequired } = checkUserPermission(detail.authorizedUsers || []);

                if (loginRequired) {
                    needLogin.value = true;
                } else if (!hasPermission) {
                    noPermission.value = true;
                } else {
                    quoteId.value = detail.quoteId;
                }
                detail.detailFetched = true;
                return detail;
            }
        } else {
            throw new Error(result.message || '获取链接详情失败');
        }
    } catch (err) {
        console.error('获取链接详情失败:', err);
        error.value = true;
        errorMessage.value = err.message || '获取链接信息失败';
        return false;
    }
};

// 验证分享链接
const verifyShareLink = async (needPassword, password) => {
    if (!password && needPassword === true) {
        throw new Error('请输入密码');
    }

    try {
        const shareUrl = getShareUrl();
        const response = await axios.get('/public/share/verify', {
            params: {
                shareLink: shareUrl,
                password,
                userId: currentUser.value.userId
            }
        });

        const result = response.data;
        if (result.code === 200 && result.data) {
            const verifyResult = result.data;

            if (verifyResult.valid && verifyResult.quoteId) {
                return verifyResult.quoteId;
            } else {
                throw new Error(verifyResult.message || '验证失败');
            }
        } else {
            throw new Error(result.message || '验证请求失败');
        }
    } catch (err) {
        console.error('验证失败:', err);
        throw err;
    }
};

// 获取文案详情
const getPoemDetail = async (quoteId) => {
    try {
        const response = await axios.get(`/public/quote/detail/${quoteId}`);

        if (response.data.code === 200 && response.data.data) {
            const data = response.data.data;
            shareUserName.value = data.userInfo?.nickname || '豆包';
            shareUserAvatar.value = data.userInfo?.avatarUrl || `${ENV.API_FRONT}/api/public/oss/files?fileKey=k2025-26i1q0Ga5wwxHKUkRW23xmb62PZgdFUl57v6O`;
            shareTime.value = data.createdTime || new Date().toISOString();
            poet.value = data.source;
            poemTitle.value = data.title;
            poemContent.value = data.content;
            poemAuthor.value = data.author;
        } else {
            throw new Error(response.data.message || '获取文案详情失败');
        }
    } catch (err) {
        console.error('获取文案详情失败:', err);
        throw err;
    }
};

// 提交密码
const submitPassword = async () => {
    if (!password.value) {
        passwordError.value = '请输入密码';
        return;
    }

    submittingPassword.value = true;
    passwordError.value = '';
    error.value = false;

    try {
        const id = await verifyShareLink(needPassword.value, password.value);
        if (id) {
            needPassword.value = false;
            quoteId.value = id;
            await getPoemDetail(id);
        }
    } catch (err) {
        if (err.message.includes('密码')) {
            passwordError.value = err.message || '密码错误，请重新输入';
        } else {
            error.value = true;
            errorMessage.value = err.message || '验证时发生错误';
        }
    } finally {
        submittingPassword.value = false;
    }
};

// 跳转到登录
const gotoLogin = () => {
    const currentUrl = getCurrentPageUrl();
    router.push({
        path: '/login',
        query: { redirect: currentUrl }
    });
};

// 重新加载数据
const reloadData = () => {
    loading.value = true;
    error.value = false;
    errorMessage.value = '';
    needPassword.value = false;
    needLogin.value = false;
    noPermission.value = false;
    passwordError.value = '';
    password.value = '';
    quoteId.value = null;
    shareMode.value = '';

    init();
};

// 初始化流程
const init = async () => {
    try {
        await fetchCurrentUser();
        const detailFetched = await fetchShareDetail();

        if (detailFetched) {
            const shareType = detailFetched.shareType;
            const accessControl = detailFetched.accessControl;
            if (shareType === 1 && accessControl !== 2) {
                await verifyShareLink(false, null);
            }
        }

        if (detailFetched && !needPassword.value && !needLogin.value && !noPermission.value && quoteId.value) {
            await getPoemDetail(quoteId.value);
        }
    } catch (err) {
        console.error('初始化失败:', err);
        error.value = true;
        errorMessage.value = err.message || '页面加载失败';
    } finally {
        loading.value = false;
    }
};

// 监听路由参数变化
watch(
    () => [props.shareType, props.resourceId, props.shareHash],
    () => reloadData(),
    { deep: true }
);

// 监听用户登录状态变化
watch(
    () => currentUser.value.isLoggedIn,
    (newVal, oldVal) => {
        if (newVal !== oldVal) reloadData();
    }
);

// 组件挂载初始化
onMounted(() => init());
</script>

<style scoped>
/* 引入手写字体（确保项目已安装或引入该字体） */
@import url('https://fonts.googleapis.com/css2?family=Ma+Shan+Zheng&display=swap');

/* 基础字体配置 */
.share-card-container {
    font-family: 'Ma Shan Zheng', cursive, 'Noto Serif SC', 'Source Han Serif CN', serif;
}

/* 淡入动画 */
@keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
}

.share-card-container > div {
    animation: fadeIn 0.6s ease-out;
}

/* 状态卡片通用样式 */
.status-card {
    animation: fadeIn 0.6s ease-out;
}

/* 核心卡片样式 */
.core-card {
    animation: fadeIn 0.6s ease-out;
}

/* 响应式适配 */
@media (max-width: 640px) {
    .share-card-container {
        padding: 16px;
    }

    .p-8 {
        padding: 20px !important;
    }

    .p-12 {
        padding: 24px !important;
    }
}

/* 小屏幕适配 */
@media (max-width: 375px) {
    .share-card-container {
        padding: 12px;
    }

    .p-8 {
        padding: 16px !important;
    }

    .p-12 {
        padding: 20px !important;
    }
}
</style>