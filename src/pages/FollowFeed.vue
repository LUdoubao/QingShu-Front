<template>
    <NavBar/>

    <!-- 抖音风格动态流容器 - 确保占满整个屏幕 -->
    <div class="relative h-screen w-screen overflow-hidden bg-black p-0 m-0">
        <!-- 动态流滚动容器 -->
        <div
            ref="feedContainer"
            class="h-full w-full flex flex-col"
            @touchstart="handleTouchStart"
            @touchmove="handleTouchMove"
            @touchend="handleTouchEnd"
        >
            <!-- 动态卡片 - 全屏展示 -->
            <div
                v-for="(dynamic, index) in dynamicList"
                :key="dynamic.id"
                :class="['absolute inset-0', index === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0']"
                :style="{
                    transform: index === currentIndex ? 'translateY(0)' :
                               index < currentIndex ? 'translateY(-100%)' : 'translateY(100%)',
                    transition: 'transform 0.3s ease-out, opacity 0.3s ease-out'
                }"
            >
                <!-- 动态内容区 - 确保占满屏幕 -->
                <div class="h-full w-full flex">
                    <!-- 左侧主要内容区 - 占满剩余空间 -->
                    <div class="flex-1 overflow-hidden relative w-full h-full bg-gray-400">
                        <!-- 内容背景 - 确保完全覆盖 -->
                        <div class="absolute inset-0 w-full h-full">
                            <!-- 半透明渐变遮罩 -->
                            <div class="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/70 to-transparent"></div>
                        </div>

                        <!-- 底部内容区 -->
                        <div class="absolute bottom-0 left-0 right-0 px-4 py-4 pb-16 text-white">
                            <!-- 用户名和操作 -->
                            <div class="flex items-center mb-2">
                                <div
                                    class="w-8 h-8 rounded-full overflow-hidden border-2 border-white mr-2"
                                    @click.stop="navigateToUserProfile(dynamic.actorId)"
                                >
                                    <img
                                        :src="dynamic.actorAvatar || 'https://picsum.photos/id/237/200'"
                                        alt="用户头像"
                                        class="w-full h-full object-cover"
                                    >
                                </div>
                            </div>

                            <!-- 内容摘要 -->
                            <p class="text-sm mb-3 line-clamp-3" @click="viewQuoteDetail(dynamic.targetId)">
                                <span class="font-medium">{{ dynamic.actorName }}</span> {{ dynamic.contentSummary }}
                            </p>

                            <!-- 时间信息 -->
                            <p class="text-xs text-gray-300">
                                {{ formatDateTime(dynamic.eventTime) }}
                            </p>
                        </div>
                    </div>

                    <!-- 右侧互动区 - 修复透明背景 -->
                    <div class="absolute right-0 bottom-0 w-14 flex flex-col items-center justify-end pb-16 space-y-6 z-20">
                        <!-- 头像 -->
                        <div
                            class="w-10 h-10 rounded-full overflow-hidden border-2 border-white"
                            @click.stop="navigateToUserProfile(dynamic.actorId)"
                        >
                            <img
                                :src="dynamic.actorAvatar || 'http://82.157.246.233/api/public/oss/files?fileKey=k2025-26i1q0Ga5wwxHKUkRW23xmb62PZgdFUl57v6O'"
                                alt="用户头像"
                                class="w-full h-full object-cover"
                            >
                        </div>

                        <!-- 点赞按钮 -->
                        <button class="flex flex-col items-center text-white">
                            <div class="w-10 h-10 flex items-center justify-center text-2xl">
                                <i class="iconfont icon-icon"></i>
                            </div>
                            <span class="text-xs mt-1">128</span>
                        </button>

                        <!-- 评论按钮 -->
                        <button class="flex flex-col items-center text-white">
                            <div class="w-10 h-10 flex items-center justify-center text-2xl">
                                <i class="iconfont icon-pinglun"></i>
                            </div>
                            <span class="text-xs mt-1">32</span>
                        </button>

                        <!-- 分享按钮 -->
                        <button class="flex flex-col items-center text-white">
                            <div class="w-10 h-10 flex items-center justify-center text-2xl">
                                <i class="iconfont icon-a-xianxingfenxiang"></i>
                            </div>
                        </button>

                        <!-- 更多按钮 -->
                        <button class="flex flex-col items-center text-white">
                            <div class="w-10 h-10 flex items-center justify-center">
                                <i class="iconfont icon-gengduo text-xl"></i>
                            </div>
                        </button>
                    </div>
                </div>
            </div>

            <!-- 加载状态 -->
            <div v-if="loading && dynamicList.length === 0" class="absolute inset-0 flex flex-col items-center justify-center bg-black">
                <div class="w-10 h-10 border-4 border-white border-t-red-500 rounded-full animate-spin"></div>
                <p class="mt-3 text-white text-sm">加载中...</p>
            </div>

            <!-- 加载更多提示 -->
            <div v-if="loading && dynamicList.length > 0" class="absolute bottom-20 left-1/2 transform -translate-x-1/2 flex flex-col items-center">
                <div class="w-8 h-8 border-4 border-white border-t-red-500 rounded-full animate-spin"></div>
            </div>

            <!-- 空状态 -->
            <div v-if="!loading && dynamicList.length === 0" class="absolute inset-0 bg-black flex flex-col items-center justify-center text-center p-6">
                <div class="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mb-4">
                    <i class="fa fa-user-plus text-2xl text-white"></i>
                </div>
                <h3 class="text-lg font-medium text-white mb-2">还没有关注的人</h3>
                <router-link to="/quotes" class="text-red-500 hover:underline flex items-center mt-2">
                    <span>去发现更多内容</span>
                    <i class="fa fa-arrow-right ml-1"></i>
                </router-link>
            </div>
        </div>

        <!-- 刷新提示 -->
        <div v-if="pullDownProgress > 0" class="absolute top-16 left-1/2 transform -translate-x-1/2 flex flex-col items-center">
            <div class="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin" :style="{ opacity: pullDownProgress / 100 }"></div>
            <p class="mt-2 text-white text-sm" :style="{ opacity: pullDownProgress / 100 }">
                {{ pullDownProgress > 70 ? '松开刷新' : '下拉刷新' }}
            </p>
        </div>
    </div>
    <MobileBottomNav/>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue';
import axios from '@/api'
import { showToast } from '@/utils/toast'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import NavBar from "@/components/NavBar.vue";
import MobileBottomNav from "@/components/MobileBottomNav.vue";
const store = useStore()
const router = useRouter()

// 动态列表数据 - 保留原有逻辑
const dynamicList = ref([]);
const loading = ref(false);
const page = ref(1);
const size = ref(5);
const sortType = ref(0); // 0: 时间倒序, 1: 智能排序
const hasMore = ref(true); // 控制是否还有更多数据

// 抖音风格滚动相关变量
const feedContainer = ref(null);
const currentIndex = ref(0);
const startY = ref(0);
const currentY = ref(0);
const isDragging = ref(false);
const pullDownProgress = ref(0);
const isAnimating = ref(false);

// 格式化时间 - 保留原有逻辑
const formatDateTime = (dateString) => {
    const options = {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    }
    return new Date(dateString).toLocaleString('zh-CN', options).replace(/\//g, '-')
}

// 导航到用户个人主页方法 - 保留原有逻辑
const navigateToUserProfile = async (userId) => {
    try {
        // 检查用户是否登录
        if (!store.state.user) {
            showToast('请先登录查看个人主页')
            return router.push('/login')
        }

        // 检查目标用户是否存在
        if (!userId) {
            showToast('用户信息不存在')
            return
        }

        // 检查权限
        const hasPermission = await checkUserProfilePermission(userId)

        if (hasPermission) {
            // 有权限，导航到个人主页
            router.push(`/user/profile/${userId}`)
        } else {
            // 无权限，提示关注
            showToast('无权限')
        }
    } catch (error) {
        console.error('导航到个人主页失败:', error)
        showToast('无法访问该用户主页')
    }
}

// 检查访问个人主页的权限 - 保留原有逻辑
const checkUserProfilePermission = async (targetUserId) => {
    try {
        // 如果是访问自己的主页，直接通过
        if (store.state.user.id == targetUserId) {
            return true
        }

        // 调用API检查权限或关注状态
        const response = await axios.get('/user/privacy/profile', {
            params: {
                targetUserId: targetUserId
            }
        })

        return response.data.code === 200 && response.data.data
    } catch (error) {
        console.error('检查个人主页权限失败:', error)
        return false
    }
}

// 加载动态列表 - 保留原有逻辑
const loadDynamicList = async (reset = false) => {
    // 如果正在加载或没有更多数据，直接返回
    if (loading.value || (!reset && !hasMore.value)) return;

    if (reset) {
        page.value = 1;
        hasMore.value = true; // 重置时恢复有更多数据的状态
    }

    loading.value = true;

    try {
        const response = await axios.get('/feed/list', {
            params: {
                page: page.value,
                pageSize: size.value,
                sortType: sortType.value
            },
        });

        const data = response.data.data?.list || [];
        const totalItems = response.data.data?.total || 0;

        if (reset) {
            // 重置列表
            dynamicList.value = data.map(item => ({
                ...item,
                showCommentInput: false,
                commentContent: '',
                showComments: false,
                comments: []
            }));
        } else {
            // 追加数据
            if (data && data.length) {
                data.forEach(item => {
                    dynamicList.value.push({
                        ...item,
                        showCommentInput: false,
                        commentContent: '',
                        showComments: false,
                        comments: []
                    });
                });
            }
        }

        // 判断是否还有更多数据
        const currentTotal = page.value * size.value;
        hasMore.value = currentTotal < totalItems;

        // 页码自增
        page.value++;
    } catch (error) {
        console.error('加载动态失败:', error);
    } finally {
        loading.value = false;
    }
};

// 查看引文详情 - 保留原有逻辑
const viewQuoteDetail = (quoteId) => {
    router.push(`/quotes/${quoteId}`)
}

// 刷新动态 - 保留原有逻辑
const refreshFeed = () => {
    loadDynamicList(true);
};

// 加载更多 - 保留原有逻辑
const loadMore = () => {
    loadDynamicList();
};

// 滚动到顶部 - 保留原有逻辑
const scrollToTop = (force = false) => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    if (!force) {
        setTimeout(() => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        }, 50);
    }

    if (force) {
        setTimeout(() => {
            window.scrollTo(0, 0);
            document.documentElement.scrollTop = 0;
            document.body.scrollTop = 0;
        }, 100);
    }
};

// 抖音风格滑动手势处理
const handleTouchStart = (e) => {
    if (isAnimating.value) return;

    startY.value = e.touches[0].clientY;
    currentY.value = startY.value;
    isDragging.value = true;
};

const handleTouchMove = (e) => {
    if (!isDragging.value) return;

    currentY.value = e.touches[0].clientY;
    const diff = currentY.value - startY.value;

    // 下拉刷新进度计算
    if (currentIndex.value === 0 && diff > 0) {
        pullDownProgress.value = Math.min(diff / 3, 100);
    }
};

const handleTouchEnd = (e) => {
    if (!isDragging.value) return;

    const diff = currentY.value - startY.value;
    isDragging.value = false;

    // 下拉刷新逻辑
    if (currentIndex.value === 0 && pullDownProgress.value > 70) {
        pullDownProgress.value = 0;
        refreshFeed();
        return;
    }

    pullDownProgress.value = 0;

    // 上滑切换到下一个
    if (diff < -50 && currentIndex.value < dynamicList.value.length - 1) {
        isAnimating.value = true;
        currentIndex.value++;

        // 当滚动到倒数第二个时加载更多
        if (currentIndex.value >= dynamicList.value.length - 1 && hasMore.value) {
            loadMore();
        }

        setTimeout(() => {
            isAnimating.value = false;
        }, 300);
    }

    // 下滑切换到上一个
    if (diff > 50 && currentIndex.value > 0) {
        isAnimating.value = true;
        currentIndex.value--;
        setTimeout(() => {
            isAnimating.value = false;
        }, 300);
    }
};

// 监听当前索引变化
watch(currentIndex, (newVal) => {
    // 确保在列表更新时有合适的索引位置
    if (newVal >= dynamicList.value.length && dynamicList.value.length > 0) {
        currentIndex.value = dynamicList.value.length - 1;
    }
});

// 页面加载时初始化 - 保留原有逻辑
onMounted(() => {
    // 页面加载时自动滚动到顶部
    window.addEventListener('load', () => {
        scrollToTop(true);
    }, { once: true });

    // DOM渲染完成后再次滚动
    nextTick(() => {
        scrollToTop(true);

        // 延迟一段时间再次确保
        setTimeout(() => {
            scrollToTop(true);
        }, 300);
    });

    loadDynamicList(true);
});

// 页面卸载时清理事件监听 - 保留原有逻辑
onUnmounted(() => {
    // 移除可能添加的事件监听器
});
</script>

<style scoped>
/* 确保没有默认边距影响全屏显示 */
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

/* 隐藏滚动条 */
::-webkit-scrollbar {
    display: none;
}

/* 动画效果 */
.animate-spin {
    animation: spin 1s linear infinite;
}

@keyframes spin {
    from {
        transform: rotate(0deg);
    }
    to {
        transform: rotate(360deg);
    }
}

/* 确保页面占满全屏 */
html, body {
    overflow: hidden;
    height: 100vh;
    width: 100vw;
    background-color: black;
}

/* 强制全屏覆盖样式 */
.absolute.inset-0 {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    height: 100vh !important;
    width: 100vw !important;
}

/* 图标字体样式调整 */
.iconfont {
    font-family: "iconfont",serif !important;
    font-size: inherit;
    font-style: normal;
    -webkit-font-smoothing: antialiased;
    -webkit-text-stroke-width: 0;
    -moz-osx-font-smoothing: grayscale;
}

/* 确保图片容器正确显示 */
.bg-cover {
    background-size: cover !important;
    background-position: center !important;
    height: 100% !important;
    width: 100% !important;
}
</style>
