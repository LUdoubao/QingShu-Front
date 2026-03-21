<template>
    <div class="topic-page-container">
        <!-- 顶部导航 -->
        <NavBar />

        <!-- 主容器：采用页面自然滚动布局 -->
        <div class="min-h-screen flex flex-col bg-neutral-50">
            <!-- 内容容器：居中布局，统一视觉风格 -->
            <div class="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8 py-6">
                <!-- 加载状态 -->
                <div class="page-loading" v-if="topicLoading">
                    <p>正在加载话题详情...</p>
                </div>

                <!-- 话题核心内容区（加载完成后显示） -->
                <div class="topic-main" v-else>
                    <!-- 1. 话题头部 -->
                    <div class="topic-header" v-if="topicInfo">
                        <!-- 话题封面图 -->
                        <div class="topic-cover relative overflow-hidden rounded-t-2xl">
                            <img
                                :src="getCoverUrl(topicInfo.coverUrl)"
                                alt="话题封面"
                                class="cover-img w-full object-cover transition-all duration-500 hover:scale-105"
                                @error="handleImgError"
                            >
                            <!-- 官方推荐标签 -->
                            <span class="recommend-tag absolute top-4 left-4" v-if="topicInfo.isRecommend === 1">官方推荐</span>
                        </div>

                        <!-- 话题基础信息 -->
                        <div class="topic-info bg-white p-6 sm:p-8 rounded-b-2xl">
                            <h1 class="topic-name text-[clamp(1.5rem,3vw,2rem)] font-bold text-neutral-900 mb-4">
                                {{ topicInfo.name }}
                            </h1>
                            <p class="topic-desc text-neutral-600 text-base leading-relaxed mb-6">
                                {{ topicInfo.description || '暂无话题描述' }}
                            </p>

                            <!-- 话题统计数据 -->
                            <div class="topic-stats flex flex-wrap gap-x-8 gap-y-3 mb-6">
                                <span class="stat-item flex items-center text-neutral-500">
                                    <i class="iconfont icon-wenzhang mr-2"></i>
                                    {{ formatCount(topicInfo.quoteCount) }} 篇文案
                                </span>
                                <span class="stat-item flex items-center text-neutral-500">
                                    <i class="iconfont icon-guanzhu mr-2"></i>
                                    {{ formatCount(topicInfo.followCount) }} 人关注
                                </span>
                                <span class="stat-item flex items-center text-neutral-500">
                                    <i class="iconfont icon-liulan mr-2"></i>
                                    {{ formatCount(topicInfo.viewCount) }} 次浏览
                                </span>
                            </div>

                            <!-- 按钮组：关注按钮 + 发布按钮（核心修改：新增按钮组布局） -->
                            <div class="btn-group flex flex-wrap gap-3 sm:gap-4">
                                <!-- 关注/取消关注按钮（带加载状态） -->
                                <button
                                    class="follow-btn inline-flex items-center justify-center transition-all duration-200 ease-in-out flex-1 sm:flex-none min-w-[120px]"
                                    :class="{
                                        'followed': topicInfo.followed,
                                        'opacity-70 cursor-not-allowed': followLoading
                                    }"
                                    @click="toggleFollow"
                                    :disabled="followLoading"
                                >
                                    <i class="iconfont icon-guanzhu mr-2" v-if="!topicInfo.followed"></i>
                                    <i class="iconfont icon-yiguanzhu mr-2" v-else></i>
                                    {{ followLoading ? '处理中...' : (topicInfo.followed ? '已关注' : '+ 关注话题') }}
                                </button>

                                <!-- 新增：发布按钮 -->
                                <button
                                    class="publish-btn inline-flex items-center justify-center transition-all duration-200 ease-in-out flex-1 sm:flex-none min-w-[120px]"
                                    @click="goToPublish"
                                >
                                    <i class="iconfont icon-fabu mr-2"></i>
                                    发布文案
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- 话题不存在兜底 -->
                    <div class="empty-tip bg-white rounded-2xl p-8 text-center mb-6 shadow-sm" v-else>
                        <div class="mb-4 text-neutral-400">
                            <i class="iconfont icon-error text-4xl"></i>
                        </div>
                        <p class="text-neutral-700 text-lg mb-6">该话题不存在或已被删除</p>
                        <button class="back-btn" @click="goBack">返回话题列表</button>
                    </div>

                    <!-- 2. 内容列表区 -->
                    <div class="topic-content" v-if="topicInfo">
                        <!-- 文案列表加载状态 -->
                        <div class="loading-tip bg-white rounded-2xl p-8 text-center mb-6 shadow-sm" v-if="quoteLoading && quoteList.length === 0">
                            <p>正在加载文案列表...</p>
                        </div>

                        <!-- 话题下的文案列表：统一为文案列表页风格 -->
                        <div class="quote-list" v-else>
                            <!-- 引文卡片：复用文案列表页布局 -->
                            <div
                                v-for="item in quoteList"
                                :key="item.id"
                                class="quote-card"
                                @click="goToQuoteDetail(item.id)"
                            >
                                <!-- 创建者信息 + 时间 布局 -->
                                <div class="flex items-center justify-between mb-3">
                                    <div class="flex items-center gap-2">
                                        <img
                                            :src="getAvatarUrl(item.userInfo?.avatarUrl)"
                                            :alt="item.userInfo?.nickname"
                                            class="w-8 h-8 rounded-full object-cover border border-amber-100"
                                        >
                                        <div class="flex flex-col">
                                            <div class="flex items-center gap-1.5">
                                                <span class="text-gray-800 font-medium text-sm">{{ item.userInfo?.nickname || '未知用户' }}</span>
                                                <div v-if="item.original == 1" class="inline-flex items-center">
                                                    <span class="bg-green-100 text-green-700 text-[10px] px-1.5 py-0.25 rounded-full">原创</span>
                                                </div>
                                            </div>
                                            <!-- 时间展示 -->
                                            <span class="text-gray-400 text-xs leading-tight">
                                                {{ $formatDateTime(item.createdTime) }}
                                            </span>
                                        </div>
                                    </div>

                                    <!-- 关注按钮 -->
                                    <button
                                        v-if="store.state.user && store.state.user.id !== item.userInfo?.id"
                                        class="text-xs px-2.5 py-1 rounded-full transition-all text-white font-medium"
                                        :class="item.follow
                                            ? 'bg-gray-400 hover:bg-gray-500'
                                            : 'bg-amber-500 hover:bg-amber-600'"
                                        @click.stop="toggleFollowUser(item)"
                                        :disabled="followLoading[item.createdId]"
                                    >
                                        <span v-if="followLoading[item.createdId]">
                                            <i class="iconfont icon-jiazai animate-spin mr-0.5 text-xs"></i>
                                        </span>
                                        <span v-else>{{ item.follow ? '已关注' : '关注' }}</span>
                                    </button>
                                </div>

                                <!-- 引文内容：区分诗句/普通文本排版 -->
                                <div class="mb-4">
                                    <div
                                        class="relative pl-4 md:pl-6 border-l-2 border-gray-300 mb-3"
                                        :class="{ 'pl-0': isPoetry(item.content) }"
                                    >
                                        <div
                                            class="text-gray-800 text-lg md:text-xl leading-normal md:leading-relaxed lg:leading-[1.8]
                                                    whitespace-pre-wrap font-normal prose prose-sm max-w-none font-serif"
                                            :class="{
                                                'space-y-2 md:space-y-3 text-center': isPoetry(item.content), // 诗句居中
                                                'max-w-3xl text-left': !isPoetry(item.content) // 散文左对齐+限宽
                                            }"
                                        >
                                            {{ item.content }}
                                        </div>
                                    </div>

                                    <!-- 作者/来源信息：右对齐 -->
                                    <div class="text-sm flex items-center flex-wrap gap-1.5 justify-end">
                                        <span>——</span>
                                        <span v-if="item.author" class="font-medium text-gray-600">{{ item.author || '佚名' }}</span>
                                        <span v-if="item.author && item.source" class="text-gray-400 mx-0.5">|</span>
                                        <span v-if="item.source" class="italic text-gray-500">《{{ item.source }}》</span>
                                    </div>
                                </div>

                                <!-- 标签和话题统一容器：单行截断 -->
                                <div v-if="(item.tags && item.tags.length > 0) || (item.topics && item.topics.length > 0)" class="mb-4">
                                    <div class="w-full overflow-hidden text-ellipsis whitespace-nowrap text-xs leading-6">
                                        <span class="inline-flex items-center">
                                            <!-- 标签区域 -->
                                            <template v-if="item.tags && item.tags.length > 0">
                                                <span
                                                    v-for="(tag, index) in item.tags"
                                                    :key="tag.id"
                                                    class="inline-flex items-center gap-0.5 text-gray-600 px-2 py-0.5 rounded-full bg-gray-50 border border-gray-100 hover:bg-gray-100 transition-colors cursor-pointer mr-1"
                                                    @click.stop
                                                >
                                                    <i class="iconfont icon-biaoqian_o text-[10px] text-gray-400"></i>
                                                    {{ tag.name }}
                                                </span>
                                            </template>

                                            <!-- 话题区域 -->
                                            <template v-if="item.topics && item.topics.length > 0">
                                                <span v-if="item.tags && item.tags.length > 0" class="text-gray-300 mx-1">|</span>
                                                <span
                                                    v-for="(topic, index) in item.topics"
                                                    :key="topic.id"
                                                    class="inline-flex items-center gap-0.5 text-gray-600 px-2 py-0.5 rounded-full bg-gray-50 border border-gray-100 hover:bg-gray-100 transition-all cursor-pointer mr-1"
                                                    @click.stop="goToTopicDetail(topic.id)"
                                                >
                                                    <i class="iconfont icon-huati text-[10px] text-gray-400"></i>
                                                    {{ topic.name }}
                                                </span>
                                            </template>
                                        </span>
                                        <span class="absolute invisible" :title="getTagsTopicsText(item)">{{ getTagsTopicsText(item) }}</span>
                                    </div>
                                </div>

                                <!-- 操作按钮：点赞+收藏 -->
                                <div class="flex justify-between items-center pt-2 border-t ">
                                    <div class="flex gap-3">
                                        <!-- 点赞按钮 -->
                                        <button
                                            class="flex items-center gap-1.5 text-gray-500 hover:text-red-600 transition-colors text-[15px]"
                                            @click.stop="toggleLike(item)"
                                        >
                                            <i v-if="!item.isLiked"
                                               class="iconfont icon-dianzan text-[15px] transition-all duration-300"></i>
                                            <i v-else
                                               class="iconfont icon-dianzan1 text-[15px] text-red-600 transition-all duration-300"
                                               :class="{ 'like-animation': item.justLiked }"
                                               @animationend="item.justLiked = false">
                                            </i>
                                            <span class="transition-all duration-300 text-[15px]"
                                                  :class="{ 'text-red-600': item.isLiked }"
                                            >{{ item.likeCount || 0 }}</span>
                                        </button>

                                        <!-- 收藏按钮 -->
                                        <button
                                            class="flex items-center gap-1.5 text-gray-500 transition-colors text-[15px]"
                                            :class="[item.isFavorited ? 'text-amber-600' : '', folderLoading ? 'opacity-70' : '']"
                                            @click.stop.prevent="handleFavoriteClick(item)"
                                            title="收藏"
                                        >
                                            <i v-if="!item.isFavorited" class="iconfont icon-shoucang text-[15px]"></i>
                                            <i v-else class="iconfont icon-shoucang1 text-amber-600 transition-colors text-[15px]"></i>
                                            <span v-if="!folderLoading">{{ item.favoriteCount || 0 }}</span>
                                            <i v-else class="iconfont icon-jiazai animate-spin text-[15px]"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <!-- 加载更多提示：滚动加载 -->
                            <div v-if="isLoadingMore" class="text-center py-4 text-gray-500 text-sm">
                                <i class="iconfont icon-jiazai animate-spin mr-0.5"></i> 加载更多内容...
                            </div>

                            <!-- 没有更多数据提示 -->
                            <div v-if="!hasMore && quoteList.length > 0" class="text-center py-6 text-gray-500 text-sm border-t border-amber-100 mt-4">
                                已经到底啦，没有更多内容了
                            </div>
                        </div>

                        <!-- 空数据兜底 -->
                        <div class="empty-tip bg-white rounded-2xl p-8 text-center shadow-sm" v-if="!quoteLoading && quoteList.length === 0">
                            <div class="mb-4 text-neutral-400">
                                <i class="iconfont icon-empty text-4xl"></i>
                            </div>
                            <p class="text-neutral-700 text-lg mb-6">该话题下暂无文案，快来发布第一条吧～</p>
                            <button class="publish-btn" @click="goToPublish">发布文案</button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 底部间距：避免内容被底部导航遮挡 -->
            <div class="pb-16 lg:pb-8"></div>
        </div>

        <!-- 底部移动端导航 -->
        <MobileBottomNav />

        <!-- 收藏组件 -->
        <FavoritePanel
            :triggerFavorite="showFavoritePanel"
            :currentItem="selectedQuote"
            :favoriteFolders = "favoriteFolders"
            :successAddToFolder = "successAddToFolder"
            @close="closeFavoritePanel"
            @addToFolder="handleAddToFolder"
            @createFolder="handleCreateFolder"
            @goToFavorites="goToFavorites"
            @updateTriggerFavorite="resetShowFavoritePanel"
        />

    </div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount, watch, nextTick, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useStore } from 'vuex';
import axios from '@/api';
import { showToast } from '@/utils/toast';
import NavBar from "@/components/NavBar.vue";
import MobileBottomNav from "@/components/MobileBottomNav.vue";
import FavoritePanel from '@/components/FavoritePanel.vue';
import { Scene, ActionType, recordBehavior, recordFavorite } from '@/utils/behaviorTracker'


// 路由和状态管理
const router = useRouter();
const route = useRoute();
const store = useStore();

// 默认图片地址
const DEFAULT_AVATAR = '/images/default-avatar.jpg';

// 加载状态
const topicLoading = ref(true); // 话题详情加载中
const quoteLoading = ref(false); // 文案列表加载中
const followLoading = ref(false); // 话题关注操作加载中
const userFollowLoading = ref({}); // 用户关注操作加载中
const folderLoading = ref(false); // 收藏夹加载中
const isLoadingMore = ref(false); // 滚动加载中
const scrollDebounceTimer = ref(null); // 滚动防抖计时器
const isScrollEnabled = ref(true); // 滚动加载开关

// 分页参数
const page = ref(1);
const size = ref(10);
const total = ref(0);
const hasMore = ref(true);

// 业务数据
const topicInfo = ref(null);
const quoteList = ref([]);
const relatedTopics = ref([
    { id: 1002, name: '温柔文案', quoteCount: 8960 },
    { id: 1003, name: '生活感悟', quoteCount: 7580 },
    { id: 1004, name: '治愈语录', quoteCount: 6320 },
    { id: 1005, name: '每日一句', quoteCount: 5890 }
]);

// 收藏相关状态
const showFavoritePanel = ref(false);
const selectedQuote = ref(null);
const favoriteFolders = ref([]);
const defaultFolderId = ref('');
const successAddToFolder = ref(false);

// 格式化数字（适配大厂风格）
const formatCount = (count) => {
    if (!count) return 0;
    if (count >= 10000) {
        return (count / 10000).toFixed(1) + '万';
    }
    return count;
};


// 拼接封面图URL
const getCoverUrl = (coverUrl) => {
    if (!coverUrl) return DEFAULT_AVATAR;
    return coverUrl;
};

// 拼接用户头像URL
const getAvatarUrl = (avatarKey) => {
    if (!avatarKey) return DEFAULT_AVATAR;
    return avatarKey;
};

// 判断是否为诗句
const isPoetry = (content) => {
    if (!content) return false;
    const lines = content.split('\n').filter(line => line.trim());
    return lines.length >= 2 && lines.every(line => line.trim().length <= 20);
};

// 获取标签和话题文本（用于title提示）
const getTagsTopicsText = (quote) => {
    let text = '';
    if (quote.tags && quote.tags.length > 0) {
        text += `标签：${quote.tags.map(tag => tag.name).join('、')}`;
    }
    if (quote.topics && quote.topics.length > 0) {
        text += `${text ? ' | ' : ''}话题：${quote.topics.map(topic => topic.name).join('、')}`;
    }
    return text;
};

// 获取话题详情
const fetchTopicDetail = async () => {
    try {
        const topicId = route.params.id;
        const response = await axios.get(`/topic/${topicId}`);
        if (response.data.code === 200) {
            topicInfo.value = response.data.data;
        } else {
            showToast(response.data.message || '获取话题详情失败');
        }
    } catch (error) {
        console.error('获取话题详情失败:', error);
        showToast('获取话题详情失败，请重试');
    } finally {
        topicLoading.value = false;
    }
};

// 构建文案查询参数
const buildQuoteQueryParams = () => {
    return {
        topicId: topicInfo.value?.id,
        page: page.value,
        size: size.value
    };
};

// 获取点赞状态
const fetchLikeStatus = async () => {
    try {
        const contentIds = quoteList.value.map(q => q.id);
        if (contentIds.length === 0) return;
        const operatorUserId = store.state.user?.id;
        if (!operatorUserId) return;

        const response = await axios.post('/like/status', {
            userId: operatorUserId,
            entities: contentIds.map(id => ({
                entityType: 0,
                entityId: String(id)
            }))
        });

        if (response.data.code === 200) {
            const statusMap = new Map(
                response.data.data.results.map(item => [
                    item.entityId,
                    { liked: item.liked, count: item.count }
                ])
            );

            quoteList.value = quoteList.value.map(quote => ({
                ...quote,
                isLiked: statusMap.get(String(quote.id))?.liked || false,
                likeCount: statusMap.get(String(quote.id))?.count || 0,
                justLiked: false
            }));
        }
    } catch (error) {
        console.error('获取点赞状态失败:', error);
    }
};

// 获取收藏状态
const fetchFavoriteStatus = async () => {
    try {
        if (!store.state.user) return;
        const contentIds = quoteList.value.map(q => q.id);
        if (contentIds.length === 0) return;

        const response = await axios.post('/favorite/status',
            contentIds,
            { params: { userId: store.state.user.id } }
        );

        if (response.data.code === 200) {
            const statusMap = new Map(
                Object.entries(response.data.data).map(([quoteId, favorited]) => [
                    Number(quoteId),
                    Boolean(favorited)
                ])
            );

            quoteList.value = quoteList.value.map(quote => ({
                ...quote,
                isFavorited: statusMap.get(quote.id) || false
            }));
        }
    } catch (error) {
        console.error('获取收藏状态失败:', error);
    }
};

// 获取收藏数量
const fetchFavoriteCounts = async () => {
    try {
        const quoteIds = quoteList.value.map(q => q.id);
        if (quoteIds.length === 0) return;

        const response = await axios.post('/favorite/quote/count', quoteIds);
        if (response.data.code === 200) {
            const countsMap = new Map(
                Object.entries(response.data.data).map(([quoteId, count]) => [
                    Number(quoteId),
                    Number(count)
                ])
            );

            quoteList.value = quoteList.value.map(quote => ({
                ...quote,
                favoriteCount: countsMap.get(quote.id) || 0
            }));
        }
    } catch (error) {
        console.error('获取收藏数量失败:', error);
    }
};

// 获取话题下的文案列表
const fetchTopicQuotes = async (reset = false) => {
    if (!topicInfo.value?.id) return;

    if (reset) {
        page.value = 1;
        quoteList.value = [];
        hasMore.value = true;
    }

    if (quoteLoading.value && !reset) return;
    quoteLoading.value = true;

    try {
        const params = buildQuoteQueryParams();
        const response = await axios.post('/topicQuote/list', params);

        if (response.data.code === 200) {
            const { records, total: totalCount } = response.data.data;
            total.value = totalCount;

            // 格式化文案数据
            const formattedQuotes = records.map(quote => ({
                ...quote,
                isLiked: false,
                likeCount: 0,
                isFavorited: false,
                favoriteCount: 0,
                tags: Array.isArray(quote.tags) ? quote.tags : Object.values(quote.tags || {}),
                topics: quote.topic ? Array.of(quote.topic) : null,
                justLiked: false
            }));

            quoteList.value = reset ? formattedQuotes : [...quoteList.value, ...formattedQuotes];
            hasMore.value = quoteList.value.length < total.value;

            // 获取点赞和收藏状态
            await Promise.all([
                fetchLikeStatus(),
                fetchFavoriteStatus(),
                fetchFavoriteCounts()
            ]);
        } else {
            showToast(response.data.message || '获取文案列表失败');
        }
    } catch (error) {
        console.error('获取文案列表失败:', error);
        showToast('获取文案列表失败，请重试');
        if (reset) {
            page.value = Math.max(1, page.value - 1);
        }
    } finally {
        quoteLoading.value = false;
        isLoadingMore.value = false;
        setTimeout(() => {
            isScrollEnabled.value = true;
        }, 100);
    }
};

// 切换话题关注状态
const toggleFollow = async () => {
    if (followLoading.value || !topicInfo.value?.id) return;
    followLoading.value = true;

    try {
        const api = topicInfo.value.followed
            ? `/topic/unfollow/${topicInfo.value.id}`
            : `/topic/follow/${topicInfo.value.id}`;

        const response = await axios.post(api);
        if (response.data.code === 200) {
            topicInfo.value.followed = !topicInfo.value.followed;
            if (topicInfo.value.followed) {
                topicInfo.value.followCount += 1;
            } else {
                topicInfo.value.followCount = Math.max(0, topicInfo.value.followCount - 1);
            }
            showToast(topicInfo.value.followed ? '关注成功' : '取消关注成功');
        } else {
            showToast(response.data.message || '操作失败');
        }
    } catch (error) {
        console.error('关注/取消关注失败:', error);
        showToast('操作失败，请重试');
    } finally {
        followLoading.value = false;
    }
};

// 关注/取消关注用户
const toggleFollowUser = async (quote) => {
    if (!store.state.user) {
        showToast('请先登录');
        return router.push('/login');
    }

    const targetUserId = quote.createdId;
    userFollowLoading.value = { ...userFollowLoading.value, [targetUserId]: true };

    try {
        const wasFollowing = quote.follow;
        quote.follow = !wasFollowing;

        quoteList.value.forEach(item => {
            if (item.createdId === targetUserId) item.follow = !wasFollowing;
        });

        let response;
        if (wasFollowing) {
            response = await axios.post(`/user/relations/unfollow?targetUserId=${Number(targetUserId)}`);
        } else {
            response = await axios.post(`/user/relations/follow?targetUserId=${Number(targetUserId)}`);
        }

        if (response.data.code !== 200) {
            quote.follow = wasFollowing;
            quoteList.value.forEach(item => {
                if (item.createdId === targetUserId) item.follow = wasFollowing;
            });
            showToast(response.data.message || '操作失败');
        } else {
            showToast(quote.follow ? '关注成功' : '已取消关注');
        }
    } catch (error) {
        console.error('关注用户失败:', error);
        quote.follow = !quote.follow;
        quoteList.value.forEach(item => {
            if (item.createdId === targetUserId) item.follow = !item.follow;
        });
        showToast('操作失败，请重试');
    } finally {
        userFollowLoading.value = { ...userFollowLoading.value, [targetUserId]: false };
    }
};

// 点赞操作
const toggleLike = async (quote) => {
    if (!store.state.user) {
        showToast('请先登录');
        return router.push('/login');
    }

    const wasLiked = quote.isLiked;
    if (!wasLiked) {
        quote.justLiked = true;
    }

    try {
        quote.isLiked = !wasLiked;
        quote.likeCount = wasLiked ? Math.max(0, (quote.likeCount || 0) - 1) : (quote.likeCount || 0) + 1;

        const operatorUserId = store.state.user.id;
        const response = await axios.post('/like/toggle', {
            userId: quote.createdId,
            operatorUserId: operatorUserId,
            entityType: 0,
            entityId: String(quote.id),
            content: quote.content
        });

        if (response.data.code !== 200) {
            quote.isLiked = wasLiked;
            quote.likeCount = wasLiked ? quote.likeCount + 1 : quote.likeCount - 1;
        } else {
            quote.likeCount = response.data.data.currentCount;
            // 埋点：记录点赞行为（仅成功时）
            if (!wasLiked) {
                await recordLike(quote.id, Scene.TOPIC, {
                    authorId: quote.createdId,
                    fromTopic: true,
                    topicId: topicInfo.value?.id
                })
            }
        }
    } catch (error) {
        quote.isLiked = wasLiked;
        quote.likeCount = wasLiked ? (quote.likeCount || 0) + 1 : Math.max(0, (quote.likeCount || 0) - 1);
        throw error
    }
};

// 获取收藏夹列表
const fetchFavoriteFolders = async () => {
    folderLoading.value = true;
    try {
        const response = await axios.get(`/favorite/folder/list`, {
            params: {
                userId: store.state.user.id,
                type: 0  // 引文
            }
        });

        if (response.data.code === 200) {
            const data = response.data.data;
            const defaultFolder = data.find(f => f.isDefault === 1);
            defaultFolderId.value = defaultFolder?.id || '';
            favoriteFolders.value = data.filter(f => f.isDefault !== 1);
        } else {
            showToast('获取收藏夹失败');
        }
    } catch (error) {
        console.error('获取收藏夹失败:', error);
        showToast('获取收藏夹失败，请重试');
    } finally {
        folderLoading.value = false;
    }
};

const handleFavoriteClick = async (item) => {
  if (!store.state.user) {
    showToast('请先登录')
    return router.push('/login')
  }

  if (item.isFavorited) {
    // 取消收藏
    await cancelFavorite(item)
  } else {
    // 添加收藏
    await fetchFavoriteFolders()
    await handleAddToFolder(item, defaultFolderId.value, true)
  }
}

// 添加到收藏夹
const handleAddToFolder = async (item, folderId, isDefault = false) => {
  try {
    // 乐观更新
    if (isDefault) {
      item.isFavorited = true
      item.favoriteCount = (item.favoriteCount || 0) + 1
      showFavoritePanel.value = true
      selectedQuote.value = item
    }

    const response = await axios.post('/favorite/add', null, {
      params: {
        userId: Number(store.state.user.id),
        type: 0,
        folderId,
        quoteId: item.id
      }
    })

    if (response.data.code === 200) {
      // 添加收藏行为埋点
      if (isDefault) {
        recordFavorite(item.id, Scene.TOPIC)
      }
    } else {
      showToast(response.data.message || '收藏失败')

      // 回滚
      if (isDefault) {
        item.isFavorited = false
        item.favoriteCount = (item.favoriteCount > 0) ? (item.favoriteCount - 1) : 0
        showFavoritePanel.value = false
      }
    }
  } catch (error) {
    // 回滚
    if (isDefault) {
      item.isFavorited = false
      item.favoriteCount = (item.favoriteCount > 0) ? (item.favoriteCount - 1) : 0
      showFavoritePanel.value = false
    }

    console.error('添加到收藏夹失败:', error)
    showToast('收藏失败，请重试')
  }
};

// 取消收藏
const cancelFavorite = async (item) => {
  try {
    const response = await axios.post('/favorite/remove', null, {
      params: {
        userId: Number(store.state.user.id),
        quoteId: item.id
      }
    })

    if (response.data.code === 200) {
      item.isFavorited = false
      item.favoriteCount = Math.max(0, (item.favoriteCount || 0) - 1)
      showToast('已取消收藏')
      
      // 添加取消收藏行为埋点
      recordBehavior({
        contentId: item.id,
        scene: Scene.TOPIC,
        actionType: ActionType.FAVORITE,
        actionValue: -1  // 表示取消收藏
      })
    } else {
      showToast(response.data.message || '取消收藏失败')
    }
  } catch (error) {
    console.error('取消收藏失败:', error)
    showToast('取消收藏失败，请重试')
  } finally {
    showFavoritePanel.value = false
  }
};

// 创建收藏夹
const handleCreateFolder = async (quote, folderName) => {
    folderLoading.value = true;
    try {
        const response = await axios.post('/favorite/folder/create', null, {
            params: {
                userId: Number(store.state.user.id),
                folderName: folderName
            }
        });

        if (response.data.code === 200) {
            const folderId = response.data.data.id;
            await handleAddToFolder(quote, folderId);
            successAddToFolder.value = true;
            await fetchFavoriteFolders();
        } else {
            showToast(response.data.message || '创建收藏夹失败');
        }
    } catch (error) {
        console.error('创建收藏夹失败:', error);
        showToast('创建收藏夹失败，请重试');
    } finally {
        folderLoading.value = false;
    }
};

// 关闭收藏面板
const closeFavoritePanel = () => {
    showFavoritePanel.value = false;
};

// 重置收藏面板状态
const resetShowFavoritePanel = () => {
    showFavoritePanel.value = false;
};

// 跳转到收藏夹管理
const goToFavorites = (folderId) => {
    router.push({
        path: `/folder/manage/${folderId}`,
    });
};

// 封面图加载失败兜底
const handleImgError = (e) => {
    e.target.src = DEFAULT_AVATAR;
};

// 跳转文案详情页
const goToQuoteDetail = (quoteId) => {
    router.push(`/quotes/${quoteId}`);
};

// 跳转到发布页
const goToPublish = () => {
    router.push({
        path: '/quotes/create',
        query: {
            topicId: topicInfo.value?.id,
            topicName: topicInfo.value?.name
        }
    });
};

// 跳转到话题详情页
const goToTopicDetail = (topicId) => {
    router.push(`/topic/detail/${topicId}`);
};

// 返回上一页
const goBack = () => {
    router.go(-1);
};

// 滚动加载处理
const handleWindowScroll = () => {
    if (scrollDebounceTimer.value) {
        clearTimeout(scrollDebounceTimer.value);
    }

    scrollDebounceTimer.value = setTimeout(() => {
        if (!isScrollEnabled.value || isLoadingMore.value || !hasMore.value || quoteLoading.value) {
            return;
        }

        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const windowHeight = window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight;
        const distanceToBottom = documentHeight - (scrollTop + windowHeight);

        if (distanceToBottom <= 200) {
            isScrollEnabled.value = false;
            isLoadingMore.value = true;
            page.value += 1;
            fetchTopicQuotes(false);
        }
    }, 100);
};

// 绑定滚动监听
const setupScrollListener = () => {
    window.removeEventListener('scroll', handleWindowScroll);
    window.addEventListener('scroll', handleWindowScroll);
};

// 移除滚动监听
const removeScrollListener = () => {
    window.removeEventListener('scroll', handleWindowScroll);
    if (scrollDebounceTimer.value) {
        clearTimeout(scrollDebounceTimer.value);
    }
};

// 页面挂载时加载数据
onMounted(async () => {
    await fetchTopicDetail();
    if (topicInfo.value) {
        await fetchTopicQuotes(true);
        await fetchFavoriteFolders();
    }
    await nextTick();
    setupScrollListener();
});

// 组件卸载时清理
onBeforeUnmount(() => {
    removeScrollListener();
});
</script>

<style scoped>
/* 全局容器 */
.topic-page-container {
    min-height: 100vh;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji";
}

/* 页面滚动优化 */
:deep(html) {
    scroll-behavior: smooth;
}

:deep(body) {
    overflow-x: hidden;
    background-color: #f9fafb;
}

/* 滚动条美化 */
:deep(::-webkit-scrollbar) {
    width: 8px;
    height: 8px;
}

:deep(::-webkit-scrollbar-track) {
    background: #f1f5f9;
    border-radius: 4px;
}

:deep(::-webkit-scrollbar-thumb) {
    background: #cbd5e1;
    border-radius: 4px;
    transition: background 0.2s ease;
}

:deep(::-webkit-scrollbar-thumb:hover) {
    background: #94a3b8;
}

/* 页面加载状态 */
.page-loading, .loading-tip {
    text-align: center;
    padding: 40px 0;
    color: #64748b;
    font-size: 14px;
    background-color: white;
    border-radius: 16px;
    box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1);
}

/* 移动端适配 */
@media (max-width: 640px) { /* sm */
    .topic-page-container {
        padding-top: 88px;
    }

    .topic-cover .cover-img {
        height: 160px !important;
    }

    .topic-name {
        font-size: 20px !important;
    }

    .topic-stats {
        flex-wrap: wrap;
        gap: 12px !important;
    }

    /* 移动端文案卡片优化 */
    .quote-card {
        padding: 1rem !important;
    }

    .content-text {
        font-size: 15px !important;
        line-height: 1.7 !important;
    }

    /* 移动端标签/话题间距优化 */
    :deep(.mr-1) {
        margin-right: 0.2rem !important;
    }

    /* 移动端按钮组适配 */
    .btn-group {
        flex-direction: column;
        gap: 12px !important;
    }

    .follow-btn, .publish-btn {
        width: 100% !important;
        min-width: unset !important;
    }
}

@media (max-width: 768px) { /* md */
    .topic-main {
        padding: 0 8px !important;
    }
}

@media (min-width: 1280px) { /* xl */
    .topic-main {
        max-width: 900px !important;
    }
}

/* 话题主内容区 */
.topic-main {
    max-width: 800px;
    margin: 0 auto;
    padding: 0 16px;
}

/* 话题头部 */
.topic-header {
    background-color: #fff;
    border-radius: 20px;
    overflow: hidden;
    margin: 16px 0 24px;
    box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
    transition: box-shadow 0.2s ease;
}

.topic-header:hover {
    box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
}

.topic-cover {
    position: relative;
}

.topic-cover .cover-img {
    width: 100%;
    height: 240px;
    object-fit: cover;
}

/* 官方推荐标签 */
.recommend-tag {
    background-color: #ef4444;
    color: #fff;
    font-size: 12px;
    padding: 4px 12px;
    border-radius: 16px;
    font-weight: 500;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    z-index: 10;
}

.topic-info {
    padding: 28px;
}

.topic-name {
    font-weight: 700;
    color: #111827;
    margin: 0 0 16px 0;
    line-height: 1.2;
}

.topic-desc {
    color: #4b5563;
    line-height: 1.7;
    margin: 0 0 24px 0;
}

/* 统计数据 */
.topic-stats {
    display: flex;
    gap: 28px;
    margin-bottom: 24px;
}

.stat-item {
    font-size: 14px;
    color: #64748b;
    display: flex;
    align-items: center;
    transition: color 0.2s ease;
}

.stat-item:hover {
    color: #334155;
}

/* 按钮组样式（核心新增） */
.btn-group {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 12px;
    flex-wrap: wrap;
}

/* 关注按钮 */
.follow-btn {
    background-color: #ef4444;
    color: #fff;
    border: none;
    border-radius: 28px;
    padding: 12px 36px;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    box-shadow: 0 4px 6px -1px rgb(239 68 68 / 0.2);
}

.follow-btn.followed {
    background-color: #f3f4f6;
    color: #64748b;
    box-shadow: none;
}

.follow-btn:not(.followed):hover {
    background-color: #dc2626;
    transform: translateY(-2px);
    box-shadow: 0 6px 8px -1px rgb(239 68 68 / 0.3);
}

/* 发布按钮样式（核心新增） */
.publish-btn {
    background-color: #3b82f6; /* 蓝色系，与关注按钮的红色形成区分 */
    color: #fff;
    border: none;
    border-radius: 28px;
    padding: 12px 36px;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    box-shadow: 0 4px 6px -1px rgb(59 130 246 / 0.2);
    transition: all 0.2s ease;
}

.publish-btn:hover {
    background-color: #2563eb;
    transform: translateY(-2px);
    box-shadow: 0 6px 8px -1px rgb(59 130 246 / 0.3);
}

/* 内容列表区 */
.topic-content {
    margin-bottom: 24px;
}

/* 文案列表 */
.quote-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

/* 文案卡片 - 保持原有样式不变 */
.quote-card {
    background-color: #fff;
    border-radius: 16px;
    padding: 20px;
    box-shadow: 0 1px 8px rgba(0, 0, 0, 0.06);
    cursor: pointer;
    transition: all 0.2s ease;
    border: 1px solid #f0f0f0;
}

.quote-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}

/* 空数据提示 */
.empty-tip {
    text-align: center;
    padding: 60px 0;
    color: #64748b;
    background-color: white;
    border-radius: 16px;
    box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1);
}

.back-btn {
    background-color: #ef4444;
    color: #fff;
    border: none;
    border-radius: 28px;
    padding: 12px 36px;
    margin-top: 20px;
    cursor: pointer;
    font-size: 15px;
    font-weight: 600;
    transition: all 0.2s ease;
    box-shadow: 0 4px 6px -1px rgb(239 68 68 / 0.2);
}

.back-btn:hover, .empty-tip .publish-btn:hover {
    background-color: #dc2626;
    transform: translateY(-2px);
    box-shadow: 0 6px 8px -1px rgb(239 68 68 / 0.3);
}

/* 空数据区的发布按钮样式调整 */
.empty-tip .publish-btn {
    background-color: #ef4444;
}

/* 加载更多 */
.load-more, .no-more {
    text-align: center;
    padding: 24px 0;
    color: #64748b;
}

.load-btn {
    background-color: #f3f4f6;
    border: none;
    border-radius: 28px;
    padding: 12px 36px;
    color: #64748b;
    cursor: pointer;
    font-size: 15px;
    font-weight: 500;
    transition: all 0.2s ease;
}

.load-btn:hover:not(:disabled) {
    background-color: #e5e7eb;
}

.load-btn:disabled {
    color: #94a3b8;
    cursor: not-allowed;
}

/* 点赞动画效果 */
.like-animation {
    animation: likeEffect 0.6s cubic-bezier(0.17, 0.89, 0.32, 1.49);
}

@keyframes likeEffect {
    0% {
        transform: scale(1);
    }
    50% {
        transform: scale(1.5);
    }
    100% {
        transform: scale(1);
    }
}

/* 诗句排版样式 */
:deep(.space-y-2 > br) {
    display: block;
    content: "";
    margin-bottom: 0.5rem;
}

:deep(.space-y-3 > br) {
    display: block;
    content: "";
    margin-bottom: 0.75rem;
}

/* 长文本行宽限制 */
:deep(.max-w-3xl) {
    max-width: 48rem;
}

/* 响应式行高适配 */
:deep(.leading-normal) {
    line-height: 1.5;
}

:deep(.leading-relaxed) {
    line-height: 1.625;
}

/* 标签/话题图标样式 */
:deep(.icon-biaoqian_o), :deep(.icon-huati) {
    font-size: 10px;
}

/* 时间显示样式 */
.text-gray-400.text-xs {
    font-size: 11px !important;
    color: #9ca3af !important;
    letter-spacing: 0.2px;
}

/* 用户名+时间区域间距 */
:deep(.flex-col) {
    gap: 1px !important;
}

/* 确保单行截断生效 */
.overflow-hidden.text-ellipsis.whitespace-nowrap {
    display: block !important;
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
}
</style>