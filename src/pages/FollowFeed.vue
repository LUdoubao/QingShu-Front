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
                <div class="h-full w-full flex" >
                    <!-- 左侧主要内容区 - 占满剩余空间 -->
                    <div class="flex-1 overflow-hidden relative w-full h-full flex flex-col">
                        <!-- 中间引文详情区域 - 核心内容区 (重新设计) -->
                        <div class="flex-1 flex items-center justify-center z-10 px-6 py-12 md:px-12 relative">
                            <!-- 背景装饰元素 -->
                            <div class="absolute inset-0 overflow-hidden pointer-events-none">
                                <div class="absolute -top-24 -left-24 w-48 h-48 bg-purple-600/10 rounded-full blur-3xl"></div>
                                <div class="absolute -bottom-32 -right-32 w-64 h-64 bg-pink-600/10 rounded-full blur-3xl"></div>
                            </div>

                            <div class="w-full max-w-2xl mx-auto relative z-10">
                                <!-- 加载状态 -->
                                <div v-if="loadingQuoteDetail" class="flex justify-center items-center h-64">
                                    <div class="w-10 h-10 border-4 border-purple-400 border-t-transparent rounded-full animate-spin"></div>
                                </div>

                                <!-- 引文详情内容 (重新设计) -->
                                <div v-else-if="currentQuote" class="space-y-8 text-white transition-all duration-500 animate-fadeIn">
                                    <div class="py-4 sm:py-6 lg:py-10 border-b ">
                                        <div class="text-lg sm:text-xl md:text-2xl font-serif  italic text-center whitespace-pre-wrap leading-relaxed">
                                            {{ currentQuote?.content }}
                                        </div>
                                        <div class="mt-4 sm:mt-6 text-center">
                                            —— 出自
                                            <span v-if="currentQuote?.author">{{ currentQuote?.author }}</span>
                                            <span v-if="currentQuote?.source && currentQuote?.source">·</span>
                                            <span v-if="currentQuote?.source">《{{ currentQuote?.source }}》</span>
                                        </div>
                                    </div>

                                </div>

                                <!-- 加载失败 (重新设计) -->
                                <div v-else class="text-center text-white py-16 max-w-md mx-auto">
                                    <div class="w-16 h-16 bg-red-600/20 rounded-full flex items-center justify-center mb-6 mx-auto">
                                        <i class="iconfont icon-error text-2xl text-red-400"></i>
                                    </div>
                                    <h3 class="text-lg font-medium mb-2">无法加载引文详情</h3>
                                    <p class="text-gray-400 text-sm mb-4">请检查网络连接后重试</p>
                                    <button
                                        @click="fetchQuoteDetail(dynamic.targetId)"
                                        class="px-4 py-2 bg-purple-600/30 hover:bg-purple-600/50 text-purple-200 rounded-full text-sm transition-all duration-300"
                                    >
                                        重试
                                    </button>
                                </div>
                            </div>
                        </div>

                        <!-- 底部内容区 -->
                        <div class="absolute bottom-0 left-0 right-0 px-4 py-4 pb-20 text-white">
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
                                <span class="font-medium">{{ dynamic.actorName }}</span>
                            </div>
                            <p class="text-xs text-gray-300">
                                {{ dynamic.contentSummary }}
                            </p>
                            <!-- 标签 (重新设计) -->
                            <div class="flex flex-wrap">
                                        <span
                                            v-for="tag in currentQuote?.tags"
                                            :key="tag.id"
                                            class="px-1 py-1.5  text-purple-200 text-xs md:text-sm "
                                        >
                                            #{{ tag.name }}
                                        </span>
                            </div>
                            <!-- 时间信息 -->
                            <p class="text-xs text-gray-300">
                                {{ formatDateTime(dynamic.eventTime) }}
                            </p>
                        </div>
                    </div>

                    <!-- 右侧互动区 -->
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
                        <button class="flex flex-col items-center text-white"
                        @click.stop="toggleLike">
                            <div class="w-10 h-10 flex items-center justify-center text-2xl">
                                 <i v-if="!currentQuote?.isLiked" class="iconfont icon-icon"></i>
                                <i v-else class="iconfont icon-icon text-red-500 fill-red"></i>
                            </div>
                            <span class="text-xs mt-1">{{ currentQuote?.likeCount || 0 }}</span>
                        </button>

                        <!-- 收藏按钮 -->
                        <button class="flex flex-col items-center text-white"
                        @click.stop.prevent="handleFavoriteClick">
                            <div class="w-10 h-10 flex items-center justify-center text-2xl">
                                <i v-if="!currentQuote?.isFavorited" class="iconfont  icon-shoucang"></i>
                                <i v-else class="iconfont icon-shoucang1 text-amber-500"></i>
                            </div>
                            <span class="text-xs mt-1">{{ currentQuote?.favoriteCount || 0 }}</span>
                            
                        </button>
                         <!-- 评论按钮 -->
                        <button class="flex flex-col items-center text-white">
                            <div class="w-10 h-10 flex items-center justify-center text-2xl">
                                <i class="iconfont icon-pinglun"></i>
                            </div>
                            <span class="text-xs mt-1">32</span>
                        </button>

                        <!-- 分享按钮 -->
                        <button class="flex flex-col items-center text-white"
                          @click.stop="showShareModal = true"
                        >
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
    <ShareLink
            v-if="showShareModal"
            :visible="showShareModal"
            :quote="currentQuote"
            @close="showShareModal = false"
        />
    <FavoritePanel
            v-show="showFavoritePanel"
            :favoriteFolders="favoriteFolders"
            :currentQuote="selectedQuote"
            :show="showFavoritePanel"
            @close="closeFavoritePanel"
            @confirm="handleFavoriteConfirm"
            @create="handleCreateFolder"
            @refresh="fetchFavoriteFolders"
        />
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue';
import axios from '@/api'
import { showToast } from '@/utils/toast'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import NavBar from "@/components/NavBar.vue";
import MobileBottomNav from "@/components/MobileBottomNav.vue";
import FavoritePanel from '@/components/FavoritePanel.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import ShareLink from '@/components/ShareLink.vue'
const store = useStore()
const router = useRouter()

// 动态列表数据
const dynamicList = ref([]);
const loading = ref(false);
const page = ref(1);
const size = ref(5);
const sortType = ref(0); // 0: 时间倒序, 1: 智能排序
const hasMore = ref(true);
const showShareModal = ref(false)
// 引文详情相关
const currentQuote = ref(null);
const loadingQuoteDetail = ref(false);

// 抖音风格滚动相关变量
const feedContainer = ref(null);
const currentIndex = ref(0);
const startY = ref(0);
const currentY = ref(0);
const isDragging = ref(false);
const pullDownProgress = ref(0);
const isAnimating = ref(false);
// 收藏相关
const showFavoritePanel = ref(false)
const favoriteFolders = ref([])
const selectedQuote = ref(null)
const folderLoading = ref(false)
// 格式化时间
const formatDateTime = (dateString) => {
    const options = {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    }
    return new Date(dateString).toLocaleString('zh-CN', options).replace(/\//g, '-')
}

// 获取引文详情
const fetchQuoteDetail = async (quoteId) => {
    if (!quoteId) return;

    loadingQuoteDetail.value = true;
    try {
        const response = await axios.get(`/quote/detail/${quoteId}`)
        if (response.data.code === 200) {
            currentQuote.value = {
                ...response.data.data,
                tags: Array.isArray(response.data.data.tags) ? response.data.data.tags : []
            }
            if (store.state.user) {
                await Promise.all([
                    fetchFavoriteStatus(),
                    fetchLikeStatus(),
                    fetchFavoriteCountsForQuote(),
                    // fetchComments(true),
                ])
            }
        } else {
            showToast('加载引文详情失败')
            currentQuote.value = null;
        }
    } catch (error) {
        console.error('加载引文详情失败:', error)
        showToast('加载详情失败，请重试')
        currentQuote.value = null;
    } finally {
        loadingQuoteDetail.value = false;
    }
}
const fetchLikeStatus = async () => {
    try {
        const response = await axios.post('/like/status', {
            userId: store.state.user.id,
            entities: [{ entityType: 0, entityId: String(currentQuote.value.id) }]
        })
        if (response.data.code === 200) {
            const status = response.data.data.results.find(
                item => item.entityId === String(currentQuote.value.id)
            )
            if (status) {
                currentQuote.value.isLiked = status.liked
                currentQuote.value.likeCount = status.count
            }
        }
    } catch (error) {
        console.error('获取点赞状态失败:', error)
    }
}
const fetchFavoriteCountsForQuote = async () => {
    try {
        const response = await axios.post('/favorite/quote/count', [currentQuote.value.id])
        if (response.data.code === 200) {
            currentQuote.value.favoriteCount = response.data.data[currentQuote.value.id] || 0
        }
    } catch (error) {
        console.error('获取收藏数量失败:', error)
    }
}
const fetchFavoriteStatus = async () => {
    try {
        const response = await axios.post('/favorite/status', [currentQuote.value.id], {
            params: { userId: store.state.user.id }
        })
        if (response.data.code === 200) {
            const statusMap = new Map(
                Object.entries(response.data.data).map(([qId, favorited]) => [Number(qId), Boolean(favorited)])
            )
            currentQuote.value.isFavorited = statusMap.get(currentQuote.value.id) || false
        }
    } catch (error) {
        console.error('获取收藏状态失败:', error)
    }
}
const handleFavoriteClick = async () => {
    if (!store.state.user) {
        showToast('请先登录')
        return router.push('/login')
    }
    if (currentQuote.value.isFavorited) {
        await removeFavorite()
        showToast('已取消收藏')
    } else {
        selectedQuote.value = currentQuote.value
        showFavoritePanel.value = true
        await fetchFavoriteFolders()
    }
}
const removeFavorite = async () => {
    try {
        const response = await axios.post('/favorite/remove', null, {
            params: { quoteId: currentQuote.value.id, userId: store.state.user.id }
        })
        if (response.data.code === 200) {
            currentQuote.value.isFavorited = false
            await fetchFavoriteCountsForQuote()
        }
    } catch (error) {
        console.error('取消收藏失败:', error)
        showToast('取消收藏失败')
    }
}
const toggleLike = async () => {
    if (!store.state.user) {
        showToast('请先登录')
        return router.push('/login')
    }
    if (!currentQuote.value) return

    const wasLiked = currentQuote.value.isLiked
    currentQuote.value.isLiked = !wasLiked
    currentQuote.value.likeCount = wasLiked
        ? Math.max(0, (currentQuote.value.likeCount || 0) - 1)
        : (currentQuote.value.likeCount || 0) + 1

    try {
        const response = await axios.post('/like/toggle', {
            userId: currentQuote.value.createdId,
            operatorUserId: store.state.user.id,
            entityType: 0,
            entityId: String(currentQuote.value.id),
            content: currentQuote.value.content
        })

        if (response.data.code !== 200) {
            currentQuote.value.isLiked = wasLiked
            currentQuote.value.likeCount = wasLiked
                ? (currentQuote.value.likeCount || 0) + 1
                : Math.max(0, (currentQuote.value.likeCount || 0) - 1)
            showToast('操作失败')
        }
    } catch (error) {
        currentQuote.value.isLiked = wasLiked
        currentQuote.value.likeCount = wasLiked
            ? (currentQuote.value.likeCount || 0) + 1
            : Math.max(0, (currentQuote.value.likeCount || 0) - 1)
        showToast(error.response.data.message || '操作失败')
    }
}
const fetchFavoriteFolders = async () => {
    try {
        const response = await axios.get('/favorite/folder/list', {
            params: { userId: store.state.user?.id }
        })
        if (response.data.code === 200) {
            favoriteFolders.value = response.data.data
        }
    } catch (error) {
        console.error('获取收藏夹失败:', error)
    }
}
const handleFavoriteConfirm = async ({ quoteId, folderId }) => {
    try {
        const response = await axios.post('/favorite/add', null, {
            params: { userId: store.state.user.id, quoteId, folderId }
        })
        if (response.data.code === 200) {
            currentQuote.value.isFavorited = true
            await fetchFavoriteCountsForQuote()
            showToast('收藏成功')
            closeFavoritePanel()
        }
    } catch (error) {
        console.error('收藏失败:', error)
        showToast('收藏失败，请重试')
    }
}

const handleCreateFolder = async (folderName) => {
    if (!folderName?.trim()) {
        showToast('收藏夹名称不能为空')
        return
    }
    if (folderName.length > 20) {
        showToast('收藏夹名称不能超过20个字符')
        return
    }

    folderLoading.value = true
    try {
        const response = await axios.post('/favorite/folder/create', null, {
            params: { userId: store.state.user.id, folderName: folderName.trim() }
        })
        if (response.data.code === 200) {
            showToast('收藏夹创建成功')
            await fetchFavoriteFolders()
        }
    } catch (error) {
        console.error('创建收藏夹失败:', error)
        showToast('创建收藏夹失败')
    } finally {
        folderLoading.value = false
    }
}

const closeFavoritePanel = () => {
    showFavoritePanel.value = false
    selectedQuote.value = null
}
// 导航到用户个人主页方法
const navigateToUserProfile = async (userId) => {
    try {
        if (!store.state.user) {
            showToast('请先登录查看个人主页')
            return router.push('/login')
        }

        if (!userId) {
            showToast('用户信息不存在')
            return
        }

        const hasPermission = await checkUserProfilePermission(userId)

        if (hasPermission) {
            router.push(`/user/profile/${userId}`)
        } else {
            showToast('无权限')
        }
    } catch (error) {
        console.error('导航到个人主页失败:', error)
        showToast('无法访问该用户主页')
    }
}

// 检查访问个人主页的权限
const checkUserProfilePermission = async (targetUserId) => {
    try {
        if (store.state.user.id == targetUserId) {
            return true
        }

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

// 加载动态列表
const loadDynamicList = async (reset = false) => {
    if (loading.value || (!reset && !hasMore.value)) return;

    if (reset) {
        page.value = 1;
        hasMore.value = true;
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
            dynamicList.value = data.map(item => ({
                ...item,
                showCommentInput: false,
                commentContent: '',
                showComments: false,
                comments: []
            }));

            // 加载第一个动态的引文详情
            if (data.length > 0) {
                await fetchQuoteDetail(data[0].targetId);
            }
        } else {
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

        const currentTotal = page.value * size.value;
        hasMore.value = currentTotal < totalItems;
        page.value++;
    } catch (error) {
        console.error('加载动态失败:', error);
    } finally {
        loading.value = false;
    }
};

// 查看引文详情
const viewQuoteDetail = (quoteId) => {
    router.push(`/quotes/${quoteId}`)
}

// 刷新动态
const refreshFeed = () => {
    loadDynamicList(true);
};

// 加载更多
const loadMore = () => {
    loadDynamicList();
};

// 滚动到顶部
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

        // 加载当前动态的引文详情
        fetchQuoteDetail(dynamicList.value[currentIndex.value].targetId);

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

        // 加载当前动态的引文详情
        fetchQuoteDetail(dynamicList.value[currentIndex.value].targetId);

        setTimeout(() => {
            isAnimating.value = false;
        }, 300);
    }
};

// 监听当前索引变化
watch(currentIndex, (newVal) => {
    if (newVal >= dynamicList.value.length && dynamicList.value.length > 0) {
        currentIndex.value = dynamicList.value.length - 1;
    }
});

// 页面加载时初始化
onMounted(() => {
    window.addEventListener('load', () => {
        scrollToTop(true);
    }, { once: true });

    nextTick(() => {
        scrollToTop(true);
        setTimeout(() => {
            scrollToTop(true);
        }, 300);
    });

    loadDynamicList(true);
});

// 页面卸载时清理
onUnmounted(() => {
    // 移除事件监听器
});
</script>

<style scoped>
/* 基础样式 */
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

::-webkit-scrollbar {
    display: none;
}

html, body {
    overflow: hidden;
    height: 100vh;
    width: 100vw;
    background-color: #0f0f1a;
    background-image:
        radial-gradient(circle at 25% 25%, rgba(128, 0, 128, 0.1) 0%, transparent 50%),
        radial-gradient(circle at 75% 75%, rgba(75, 0, 130, 0.1) 0%, transparent 50%);
}

/* 动画效果 */
.animate-spin {
    animation: spin 1s linear infinite;
}

@keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}

/* 新增淡入动画 */
.animate-fadeIn {
    animation: fadeIn 0.6s ease-out forwards;
}

@keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
}

/* 引文卡片样式增强 */
.prose-invert p {
    color: rgba(255, 255, 255, 0.9) !important;
    line-height: 1.9 !important;
    font-weight: 300 !important;
}

/* 图标字体样式 */
.iconfont {
    font-family: "iconfont",serif !important;
    font-size: inherit;
    font-style: normal;
    -webkit-font-smoothing: antialiased;
    -webkit-text-stroke-width: 0;
    -moz-osx-font-smoothing: grayscale;
}

/* 动态卡片过渡效果增强 */
.absolute.inset-0 {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    height: 100vh !important;
    width: 100vw !important;
}

/* 交互反馈 */
button:hover .iconfont {
    transform: scale(1.1);
    transition: transform 0.2s ease;
}


/* 引文内容区样式优化 */
.max-w-2xl {
    max-width: 42rem;
}

/* 响应式字体调整 */
@media (max-width: 640px) {
    .text-lg {
        font-size: 1.125rem;
    }
}
</style>