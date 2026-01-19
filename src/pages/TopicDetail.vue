<template>
    <div class="topic-page-container">
        <!-- 顶部导航 -->
        <NavBar />

        <!-- 加载状态 -->
        <div class="page-loading" v-if="topicLoading">
            <p>正在加载话题详情...</p>
        </div>

        <!-- 话题核心内容区（加载完成后显示） -->
        <div class="topic-main" v-else>
            <!-- 1. 话题头部 -->
            <div class="topic-header" v-if="topicInfo">
                <!-- 话题封面图 -->
                <div class="topic-cover">
                    <img
                        :src="getCoverUrl(topicInfo.coverKey)"
                        alt="话题封面"
                        class="cover-img"
                        @error="handleImgError"
                    >
                    <!-- 官方推荐标签 -->
                    <span class="recommend-tag" v-if="topicInfo.isRecommend === 1">官方推荐</span>
                </div>

                <!-- 话题基础信息 -->
                <div class="topic-info">
                    <h1 class="topic-name">{{ topicInfo.name }}</h1>
                    <p class="topic-desc">{{ topicInfo.description || '暂无话题描述' }}</p>

                    <!-- 话题统计数据 -->
                    <div class="topic-stats">
                        <span class="stat-item">{{ formatCount(topicInfo.quoteCount) }} 篇文案</span>
                        <span class="stat-item">{{ formatCount(topicInfo.followCount) }} 人关注</span>
                        <span class="stat-item">{{ formatCount(topicInfo.viewCount) }} 次浏览</span>
                    </div>

                    <!-- 关注/取消关注按钮（带加载状态） -->
                    <button
                        class="follow-btn"
                        :class="{ 'followed': topicInfo.followed }"
                        @click="toggleFollow"
                        :disabled="followLoading"
                    >
                        {{ followLoading ? '处理中...' : (topicInfo.followed ? '已关注' : '+ 关注话题') }}
                    </button>
                </div>
            </div>

            <!-- 话题不存在兜底 -->
            <div class="empty-tip" v-else>
                <p>该话题不存在或已被删除</p>
                <button class="back-btn" @click="goBack">返回话题列表</button>
            </div>

            <!-- 2. 内容筛选+列表区 -->
            <div class="topic-content" v-if="topicInfo">
                <!-- 排序选项 -->
                <div class="sort-bar">
                    <button
                        class="sort-item"
                        :class="{ active: activeSort === 'hot' }"
                        @click="switchSort('hot')"
                        :disabled="quoteLoading"
                    >
                        最热
                    </button>
                    <button
                        class="sort-item"
                        :class="{ active: activeSort === 'new' }"
                        @click="switchSort('new')"
                        :disabled="quoteLoading"
                    >
                        最新
                    </button>
                </div>

                <!-- 文案列表加载状态 -->
                <div class="loading-tip" v-if="quoteLoading && quoteList.length === 0">
                    <p>正在加载文案列表...</p>
                </div>

                <!-- 话题下的文案列表 -->
                <div class="quote-list" v-else>
                    <div
                        class="quote-card"
                        v-for="item in quoteList"
                        :key="item.id"
                        @click="goToQuoteDetail(item.id)"
                    >
                        <div class="card-header">
                            <img :src="getAvatarUrl(item.userInfo?.avatarUrl)" alt="作者头像" class="avatar">
                            <span class="author-name">{{ item.userInfo?.nickname || '匿名用户' }}</span>
                            <!-- 原创标签 -->
                            <span class="original-tag" v-if="item.original === 1">原创</span>
                        </div>
                        <div class="card-content">{{ item.content }}</div>
                        <div class="card-footer">
                            <span class="source-info" v-if="item.source">来源：{{ item.source }}</span>
                        </div>
                    </div>
                </div>

                <!-- 空数据兜底 -->
                <div class="empty-tip" v-if="!quoteLoading && quoteList.length === 0">
                    <p>该话题下暂无文案，快来发布第一条吧～</p>
                    <button class="publish-btn" @click="goToPublish">发布文案</button>
                </div>

                <!-- 加载更多 -->
                <div class="load-more" v-if="hasMore && !quoteLoading">
                    <button class="load-btn" @click="loadMoreQuotes" :disabled="loadingMore">
                        {{ loadingMore ? '加载中...' : '加载更多' }}
                    </button>
                </div>
                <div class="no-more" v-if="!hasMore && quoteList.length > 0">
                    已经到底啦～
                </div>
            </div>

            <!-- 3. 相关话题推荐（暂保留模拟数据，可后续对接接口） -->
            <div class="related-topics" v-if="topicInfo">
                <h3 class="related-title">相关话题</h3>
                <div class="related-list">
                    <div
                        class="related-item"
                        v-for="topic in relatedTopics"
                        :key="topic.id"
                        @click="goToTopicDetail(topic.id)"
                    >
                        <span class="related-name">#{{ topic.name }}</span>
                        <span class="related-count">{{ formatCount(topic.quoteCount) }}篇</span>
                    </div>
                </div>
            </div>
        </div>

        <!-- 底部移动端导航 -->
        <MobileBottomNav />
    </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import axios from '@/api';
import { showToast } from '@/utils/toast'; // 复用项目的提示工具
import NavBar from "@/components/NavBar.vue";
import MobileBottomNav from "@/components/MobileBottomNav.vue";

// 路由实例
const router = useRouter();
const route = useRoute();
// 默认图片地址
const DEFAULT_AVATAR = '/images/default-avatar.jpg';

// 加载状态
const topicLoading = ref(true); // 话题详情加载中
const quoteLoading = ref(false); // 文案列表加载中
const followLoading = ref(false); // 关注操作加载中
const loadingMore = ref(false); // 加载更多中

// 分页参数
const page = ref(1);
const size = ref(10);
const total = ref(0);
const hasMore = ref(true);

// 排序状态（hot-最热，new-最新）
const activeSort = ref('hot');

// 话题详情数据（适配TopicVO）
const topicInfo = ref(null);

// 文案列表数据（适配TopicQuoteVO）
const quoteList = ref([]);

// 相关话题（暂保留模拟，可后续对接 /topic/related/{id} 接口）
const relatedTopics = ref([
    { id: 1002, name: '温柔文案', quoteCount: 8960 },
    { id: 1003, name: '生活感悟', quoteCount: 7580 },
    { id: 1004, name: '治愈语录', quoteCount: 6320 },
    { id: 1005, name: '每日一句', quoteCount: 5890 }
]);

// 格式化数字（适配大厂风格）
const formatCount = (count) => {
    if (!count) return 0;
    if (count >= 10000) {
        return (count / 10000).toFixed(1) + '万';
    }
    return count;
};

// 拼接封面图URL（coverKey转实际地址）
const getCoverUrl = (coverKey) => {
    if (!coverKey) return DEFAULT_AVATAR;
};

// 拼接用户头像URL
const getAvatarUrl = (avatarKey) => {
    if (!avatarKey) return DEFAULT_AVATAR;
};

// 获取话题短名称（去掉#）
const getShortTopicName = (name) => {
    if (!name) return '';
    return name.replace(/#/g, '');
};

// 获取话题详情
const fetchTopicDetail = async () => {
    try {
        const topicId = route.params.id; // 从路由参数获取话题ID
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
        size: size.value,
        sortType: activeSort.value, // 传给后端的排序类型
        sortOrder: 'desc'
    };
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
        // 后端是POST接口，参数放请求体
        const response = await axios.post('/topicQuote/list', params);
        if (response.data.code === 200) {
            const { records, total: totalCount } = response.data.data; // 适配Page对象的字段
            total.value = totalCount;
            quoteList.value = reset ? records : [...quoteList.value, ...records];
            hasMore.value = quoteList.value.length < total.value;
        } else {
            showToast(response.data.message || '获取文案列表失败');
        }
    } catch (error) {
        console.error('获取文案列表失败:', error);
        showToast('获取文案列表失败，请重试');
    } finally {
        quoteLoading.value = false;
        loadingMore.value = false;
    }
};

// 切换关注状态
const toggleFollow = async () => {
    if (followLoading.value || !topicInfo.value?.id) return;
    followLoading.value = true;

    try {
        const api = topicInfo.value.followed
            ? `/topic/unfollow/${topicInfo.value.id}`
            : `/topic/follow/${topicInfo.value.id}`;

        const response = await axios.post(api);
        if (response.data.code === 200) {
            // 更新本地状态和计数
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

// 切换排序
const switchSort = (sortType) => {
    activeSort.value = sortType;
    fetchTopicQuotes(true); // 重置分页，重新加载
};

// 加载更多文案
const loadMoreQuotes = () => {
    if (loadingMore.value || !hasMore.value) return;
    loadingMore.value = true;
    page.value += 1;
    fetchTopicQuotes(false);
};

// 封面图加载失败兜底
const handleImgError = (e) => {
    e.target.src = DEFAULT_AVATAR;
};

// 跳转文案详情页
const goToQuoteDetail = (quoteId) => {
    router.push(`/quotes/${quoteId}`);
};

// 跳转到发布页（关联当前话题）
const goToPublish = () => {
    router.push({
        path: '/publish',
        query: {
            topicId: topicInfo.value?.id,
            topicName: topicInfo.value?.name
        }
    });
};

// 跳转到其他话题详情页
const goToTopicDetail = (topicId) => {
    router.push(`/topic/detail/${topicId}`);
};

// 返回上一页
const goBack = () => {
    router.go(-1);
};

// 页面挂载时加载数据
onMounted(async () => {
    await fetchTopicDetail(); // 先加载话题详情
    if (topicInfo.value) {
        await fetchTopicQuotes(true); // 再加载文案列表
    }
});
</script>

<style scoped>
/* 全局容器 */
.topic-page-container {
    min-height: 100vh;
    background-color: #f8f9fa;
    padding-top: 56px;
}

/* 页面加载状态 */
.page-loading, .loading-tip {
    text-align: center;
    padding: 40px 0;
    color: #888;
    font-size: 14px;
}

/* 移动端适配 */
@media (max-width: 768px) {
    .topic-page-container {
        padding-top: 88px;
    }

    .topic-cover .cover-img {
        height: 120px;
    }

    .topic-name {
        font-size: 20px;
    }

    .topic-stats {
        flex-wrap: wrap;
        gap: 10px;
    }

    .related-topics {
        margin-bottom: 60px;
    }
}

/* 话题主内容区 */
.topic-main {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 16px;
}

/* 话题头部 */
.topic-header {
    background-color: #fff;
    border-radius: 12px;
    overflow: hidden;
    margin: 16px 0;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.topic-cover {
    position: relative;
}

.topic-cover .cover-img {
    width: 100%;
    height: 200px;
    object-fit: cover;
}

/* 状态标签 */
.status-tag {
    position: absolute;
    top: 10px;
    right: 10px;
    background-color: #999;
    color: #fff;
    font-size: 12px;
    padding: 2px 8px;
    border-radius: 4px;
}

/* 官方推荐标签 */
.recommend-tag {
    position: absolute;
    top: 10px;
    left: 10px;
    background-color: #ff4d4f;
    color: #fff;
    font-size: 12px;
    padding: 2px 8px;
    border-radius: 4px;
}

.topic-info {
    padding: 20px;
}

.topic-name {
    font-size: 24px;
    font-weight: 600;
    color: #333;
    margin: 0 0 8px 0;
}

.topic-desc {
    font-size: 14px;
    color: #666;
    line-height: 1.5;
    margin: 0 0 16px 0;
}

/* 统计数据 */
.topic-stats {
    display: flex;
    gap: 20px;
    margin-bottom: 16px;
}

.stat-item {
    font-size: 14px;
    color: #888;
}

/* 关注按钮 */
.follow-btn {
    background-color: #ff4d4f;
    color: #fff;
    border: none;
    border-radius: 20px;
    padding: 8px 24px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.2s;
}

.follow-btn.followed {
    background-color: #e5e5e5;
    color: #666;
}

.follow-btn:disabled {
    background-color: #f5f5f5;
    color: #ccc;
    cursor: not-allowed;
}

.follow-btn:hover:not(:disabled) {
    opacity: 0.9;
}

/* 内容筛选区 */
.topic-content {
    margin-bottom: 20px;
}

.sort-bar {
    background-color: #fff;
    border-radius: 8px;
    padding: 12px;
    display: flex;
    gap: 20px;
    margin-bottom: 16px;
}

.sort-item {
    border: none;
    background: none;
    font-size: 16px;
    color: #666;
    cursor: pointer;
    padding: 4px 8px;
    border-radius: 4px;
}

.sort-item.active {
    color: #ff4d4f;
    font-weight: 600;
    background-color: #fff0f0;
}

.sort-item:disabled {
    color: #ccc;
    cursor: not-allowed;
}

/* 文案列表 */
.quote-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.quote-card {
    background-color: #fff;
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    cursor: pointer;
    transition: transform 0.2s;
}

.quote-card:hover {
    transform: translateY(-2px);
}

.card-header {
    display: flex;
    align-items: center;
    margin-bottom: 12px;
}

.avatar {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    margin-right: 12px;
}

.author-name {
    font-size: 14px;
    font-weight: 500;
    color: #333;
}

/* 原创标签 */
.original-tag {
    margin-left: 8px;
    background-color: #ff4d4f;
    color: #fff;
    font-size: 12px;
    padding: 1px 6px;
    border-radius: 4px;
}

.card-content {
    font-size: 16px;
    color: #333;
    line-height: 1.6;
    margin-bottom: 12px;
}

.card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 12px;
    color: #888;
}

.source-info {
    color: #666;
}

.topic-tag {
    color: #ff4d4f;
    font-weight: 500;
}

/* 空数据提示 */
.empty-tip {
    text-align: center;
    padding: 40px 0;
    color: #888;
}

.back-btn, .publish-btn {
    background-color: #ff4d4f;
    color: #fff;
    border: none;
    border-radius: 20px;
    padding: 8px 24px;
    margin-top: 16px;
    cursor: pointer;
}

/* 加载更多 */
.load-more, .no-more {
    text-align: center;
    padding: 20px 0;
    color: #888;
}

.load-btn {
    background-color: #f5f5f5;
    border: none;
    border-radius: 20px;
    padding: 8px 24px;
    color: #666;
    cursor: pointer;
}

.load-btn:hover:not(:disabled) {
    background-color: #e5e5e5;
}

.load-btn:disabled {
    color: #ccc;
    cursor: not-allowed;
}

/* 相关话题 */
.related-topics {
    background-color: #fff;
    border-radius: 12px;
    padding: 20px;
    margin-bottom: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.related-title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
    margin-bottom: 16px;
}

.related-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.related-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 0;
    border-bottom: 1px solid #f5f5f5;
    cursor: pointer;
}

.related-item:last-child {
    border-bottom: none;
}

.related-name {
    font-size: 14px;
    color: #333;
}

.related-count {
    font-size: 12px;
    color: #888;
}
</style>