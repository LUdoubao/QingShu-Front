<template>
    <div class="topic-list-page-container">
        <!-- 复用现有顶部导航 -->
        <NavBar />

        <!-- 话题列表主内容区 -->
        <div class="topic-list-main">
            <!-- 1. 左侧筛选栏（仅保留搜索、排序、推荐筛选、热榜） -->
            <div class="topic-filter-sidebar">
                <!-- 关键词搜索 -->
                <div class="filter-search">
                    <input
                        v-model="keyword"
                        type="text"
                        placeholder="搜索话题名称/描述"
                        class="search-input"
                        @keyup.enter="fetchTopicList(true)"
                    >
                    <button class="search-btn" @click="fetchTopicList(true)">搜索</button>
                </div>

                <!-- 排序筛选 -->
                <div class="filter-sort">
                    <h3 class="filter-title">排序方式</h3>
                    <div class="sort-list">
                        <div
                            class="sort-item"
                            :class="{ active: activeSort === 'hot' }"
                            @click="switchSort('hot')"
                        >
                            热门（默认）
                        </div>
                        <div
                            class="sort-item"
                            :class="{ active: activeSort === 'new' }"
                            @click="switchSort('new')"
                        >
                            最新创建
                        </div>
                    </div>
                </div>

                <!-- 筛选：是否官方推荐 -->
                <div class="filter-recommend">
                    <h3 class="filter-title">推荐筛选</h3>
                    <div class="recommend-list">
                        <div
                            class="recommend-item"
                            :class="{ active: selectedRecommend === -1 }"
                            @click="switchRecommend(-1)"
                        >
                            全部
                        </div>
                        <div
                            class="recommend-item"
                            :class="{ active: selectedRecommend === 1 }"
                            @click="switchRecommend(1)"
                        >
                            仅看官方推荐
                        </div>
                    </div>
                </div>

                <!-- 热门榜单 -->
                <div class="hot-ranking">
                    <h3 class="filter-title">话题热榜</h3>
                    <div class="ranking-list" v-if="hotRankingLoading">
                        <div class="loading-tip">加载中...</div>
                    </div>
                    <div class="ranking-list" v-else>
                        <div
                            class="ranking-item"
                            v-for="(item, index) in hotRankingList"
                            :key="item.id"
                            @click="goToTopicDetail(item.id)"
                        >
                            <span class="rank-num" :class="{ top3: index < 3 }">
                                {{ index + 1 }}
                            </span>
                            <span class="rank-name">#{{ item.name }}</span>
                            <span class="rank-hot">{{ formatCount(item.quoteCount) }}篇</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 2. 右侧话题列表 -->
            <div class="topic-card-container">
                <!-- 列表顶部操作栏 -->
                <div class="list-header">
                    <h2 class="list-title">
                        全部话题
                        <span class="count-tip">共{{ formatCount(totalCount) }}个</span>
                    </h2>
                    <button class="create-topic-btn" @click="goToCreateTopic">
                        + 创建话题
                    </button>
                </div>

                <!-- 加载状态 -->
                <div class="loading-tip" v-if="topicListLoading && topicList.length === 0">
                    正在加载话题列表...
                </div>

                <!-- 话题卡片列表 -->
                <div class="topic-card-list" v-else>
                    <div
                        class="topic-card"
                        v-for="topic in topicList"
                        :key="topic.id"
                        @click="goToTopicDetail(topic.id)"
                    >
                        <!-- 话题封面 -->
                        <div class="card-cover">
                            <img
                                :src="getCoverUrl(topic.coverKey)"
                                alt="话题封面"
                                class="cover-img"
                                @error="handleImgError($event)"
                            >
                            <span class="recommend-tag" v-if="topic.isRecommend === 1">官方推荐</span>
                        </div>

                        <!-- 话题信息 -->
                        <div class="card-info">
                            <h4 class="card-name">#{{ topic.name }}</h4>
                            <p class="card-desc" :title="topic.description">
                                {{ topic.description?.length > 60 ? topic.description.slice(0, 60) + '...' : topic.description || '暂无描述' }}
                            </p>

                            <!-- 话题数据统计 -->
                            <div class="card-stats">
                                <span class="stat-item">{{ formatCount(topic.quoteCount) }} 文案</span>
                                <span class="stat-item">{{ formatCount(topic.followCount) }} 关注</span>
                                <span class="stat-item">{{ formatCount(topic.viewCount) }} 浏览</span>
                            </div>

                            <!-- 关注按钮 -->
                            <button
                                class="card-follow-btn"
                                :class="{ followed: topic.followed }"
                                @click.stop="toggleFollow(topic)"
                                :disabled="followLoading[topic.id]"
                            >
                                <span v-if="followLoading[topic.id]">处理中...</span>
                                <span v-else>{{ topic.followed ? '已关注' : '+ 关注' }}</span>
                            </button>
                        </div>
                    </div>
                </div>

                <!-- 空数据兜底 -->
                <div class="empty-tip" v-if="!topicListLoading && topicList.length === 0">
                    <p>该条件下暂无话题，快来创建第一个吧～</p>
                    <button class="create-btn" @click="goToCreateTopic">创建话题</button>
                </div>

                <!-- 加载更多 -->
                <div class="load-more" v-if="hasMore && !topicListLoading">
                    <button class="load-btn" @click="loadMoreTopics" :disabled="loadingMore">
                        {{ loadingMore ? '加载中...' : '加载更多' }}
                    </button>
                </div>
                <div class="no-more" v-if="!hasMore && topicList.length > 0">
                    已经到底啦～
                </div>
            </div>
        </div>

        <!-- 复用现有底部移动端导航 -->
        <MobileBottomNav />
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import axios from '@/api';
import { showToast } from '@/utils/toast';
import NavBar from "@/components/NavBar.vue";
import MobileBottomNav from "@/components/MobileBottomNav.vue";

// 路由实例
const router = useRouter();
// 默认封面图
const DEFAULT_COVER = '/images/default-avatar.jpg';

// 筛选状态（移除分类相关后仅保留以下）
const keyword = ref(''); // 关键词
const activeSort = ref('hot'); // 排序类型：hot-热门 new-最新 recommend-推荐
const selectedRecommend = ref(-1); // 是否推荐：-1=全部 0=否 1=是
const status = ref(1); // 状态：默认只看已发布（1）

// 分页状态
const pageNum = ref(1);
const pageSize = ref(6);
const totalCount = ref(0); // 总数量
const hasMore = ref(true);
const loadingMore = ref(false); // 加载更多中

// 加载状态
const topicListLoading = ref(false);
const hotRankingLoading = ref(false);
const followLoading = ref({}); // 关注操作加载状态

// 话题列表数据
const topicList = ref([]);
// 热榜数据
const hotRankingList = ref([]);

// 格式化数字
const formatCount = (count) => {
    if (!count) return 0;
    if (count >= 10000) {
        return (count / 10000).toFixed(1) + '万';
    }
    return count;
};

// 拼接封面图URL
const getCoverUrl = (coverKey) => {
    if (!coverKey) return DEFAULT_COVER;
};

// 构建查询参数（移除分类ID相关逻辑）
const buildQueryParams = () => {
    // 是否推荐：-1=全部则不传
    let isRecommend = selectedRecommend.value === -1 ? undefined : selectedRecommend.value;

    return {
        keyword: keyword.value.trim() || undefined,
        status: status.value,
        isRecommend,
        page: pageNum.value,
        size: pageSize.value
    };
};

// 获取排序参数
const getSortParams = () => {
    return {
        sortType: activeSort.value
    };
};

// 调用话题列表接口
const fetchTopicList = async (reset = false) => {
    if (reset) {
        pageNum.value = 1;
        topicList.value = [];
        hasMore.value = true;
    }

    if (topicListLoading.value && !reset) return;
    topicListLoading.value = true;

    try {
        const params = {
            ...buildQueryParams(),
            ...getSortParams()
        };

        const response = await axios.post('/topic/list', { ...params });
        if (response.data.code === 200) {
            const { records, total } = response.data.data;
            totalCount.value = total || 0;

            topicList.value = reset ? records : [...topicList.value, ...records];
            hasMore.value = topicList.value.length < totalCount.value;
        } else {
            showToast(response.data.message || '加载话题列表失败');
        }
    } catch (error) {
        console.error('获取话题列表失败:', error);
        showToast('加载话题列表失败，请重试');
    } finally {
        topicListLoading.value = false;
        loadingMore.value = false;
    }
};

// 获取热榜数据
const fetchHotRanking = async () => {
    hotRankingLoading.value = true;
    try {
        // const response = await axios.get('/topic/hot-ranking');
        // if (response.data.code === 200) {
        //     hotRankingList.value = response.data.data || [];
        // }
        hotRankingList.value = [];
    } catch (error) {
        console.error('获取热榜失败:', error);
        hotRankingList.value = [];
    } finally {
        hotRankingLoading.value = false;
    }
};

// 切换排序方式
const switchSort = (sortType) => {
    activeSort.value = sortType;
    fetchTopicList(true);
};

// 切换推荐筛选
const switchRecommend = (value) => {
    selectedRecommend.value = value;
    fetchTopicList(true);
};

// 关注/取消关注话题
const toggleFollow = async (topic) => {
    if (followLoading.value[topic.id]) return;
    followLoading.value = { ...followLoading.value, [topic.id]: true };

    try {
        const api = topic.followed ? `/topic/unfollow/${topic.id}` : `/topic/follow/${topic.id}`;
        const response = await axios.post(api, null);

        if (response.data.code === 200) {
            topic.followed = !topic.followed;
            topic.followCount = topic.followed
                ? (topic.followCount || 0) + 1
                : Math.max(0, (topic.followCount || 0) - 1);
            showToast(topic.followed ? '关注成功' : '取消关注成功');
        } else {
            showToast(response.data.message || '操作失败');
        }
    } catch (error) {
        console.error('关注/取消关注失败:', error);
        showToast('操作失败，请重试');
    } finally {
        followLoading.value = { ...followLoading.value, [topic.id]: false };
    }
};

// 加载更多话题
const loadMoreTopics = () => {
    if (loadingMore.value || !hasMore.value) return;
    loadingMore.value = true;
    pageNum.value += 1;
    fetchTopicList(false);
};

// 封面图加载失败兜底
const handleImgError = (e) => {
    e.target.src = DEFAULT_COVER;
};

// 跳转话题详情页
const goToTopicDetail = (topicId) => {
    router.push(`/topic/detail/${topicId}`);
};

// 跳转创建话题页
const goToCreateTopic = () => {
    router.push('/topic/create');
};

// 页面挂载时加载初始数据
onMounted(() => {
    Promise.all([
        fetchTopicList(true),
        fetchHotRanking()
    ]);
});
</script>

<style scoped>
/* 全局容器 */
.topic-list-page-container {
    min-height: 100vh;
    background-color: #f8f9fa;
    padding-top: 56px;
}

@media (max-width: 768px) {
    .topic-list-page-container {
        padding-top: 88px;
    }
}

/* 主内容区 */
.topic-list-main {
    max-width: 1200px;
    margin: 0 auto;
    padding: 16px;
    display: flex;
    gap: 20px;
}

/* 左侧筛选栏 */
.topic-filter-sidebar {
    width: 240px;
    flex-shrink: 0;
}

/* 搜索框样式：核心优化 - 解决PC端按钮溢出+移动端兼容 + 按钮文字居中 */
.filter-search {
    background-color: #fff;
    border-radius: 12px;
    padding: 0; /* 移除原有padding，避免子元素溢出 */
    margin-bottom: 16px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    display: flex; /* flex布局让输入框和按钮高度一致 */
    align-items: stretch; /* 拉伸子元素高度 */
    overflow: hidden; /* 防止子元素溢出容器 */
    width: 100%;
}

.search-input {
    flex: 1; /* 自适应剩余宽度，核心解决溢出 */
    padding: 12px 16px;
    border: none; /* 取消独立边框 */
    border-radius: 0; /* 取消圆角，由外层容器统一控制 */
    font-size: 14px;
    outline: none;
    background-color: transparent; /* 透明背景 */
    line-height: 1.5; /* 统一输入框行高，保证和按钮对齐 */
    /* 新增：确保输入框高度和按钮一致 */
    height: 44px;
    box-sizing: border-box;
}

.search-input:focus {
    color: #333; /* 聚焦仅改文字色，避免边框冲突 */
    box-shadow: none;
}

.search-btn {
    background-color: #ff4d4f;
    color: #fff;
    border: none;
    border-radius: 0; /* 取消圆角 */
    padding: 0 10px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 500;
    transition: background-color 0.2s ease;
    /* 核心居中样式：确保文字绝对居中 */
    display: flex;
    justify-content: center; /* 水平居中 */
    align-items: center; /* 垂直居中 */
    /* 关键修复：明确高度和盒模型，和输入框高度一致 */
    height: 44px;
    box-sizing: border-box;
    /* 移除可能干扰的样式 */
    line-height: normal; /* 恢复默认行高，避免垂直偏移 */
    text-align: center; /* 兜底：文本水平居中 */
    white-space: nowrap; /* 防止文字换行导致偏移 */
    margin: 0;
}

.search-btn:hover {
    background-color: #e64343; /* hover加深色，提升交互 */
}

.filter-title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
    margin: 0 0 16px 0;
    padding-bottom: 8px;
    border-bottom: 1px solid #eee;
}

/* 排序筛选、推荐筛选、热榜通用样式 */
.filter-sort, .filter-recommend, .hot-ranking {
    background-color: #fff;
    border-radius: 12px;
    padding: 20px;
    margin-bottom: 16px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

/* 排序筛选 */
.sort-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.sort-item {
    padding: 8px 12px;
    border-radius: 8px;
    cursor: pointer;
    transition: background-color 0.2s;
}

.sort-item.active {
    background-color: #fff0f0;
    color: #ff4d4f;
    font-weight: 500;
}

.sort-item:hover {
    background-color: #f5f5f5;
}

/* 推荐筛选 */
.recommend-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.recommend-item {
    padding: 8px 12px;
    border-radius: 8px;
    cursor: pointer;
    transition: background-color 0.2s;
}

.recommend-item.active {
    background-color: #fff0f0;
    color: #ff4d4f;
    font-weight: 500;
}

.recommend-item:hover {
    background-color: #f5f5f5;
}

/* 热榜 */
.ranking-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.loading-tip {
    text-align: center;
    padding: 10px 0;
    color: #888;
    font-size: 14px;
}

.ranking-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 0;
    cursor: pointer;
}

.rank-num {
    width: 20px;
    height: 20px;
    line-height: 20px;
    text-align: center;
    background-color: #f5f5f5;
    color: #888;
    border-radius: 4px;
    font-size: 12px;
}

.rank-num.top3 {
    background-color: #ff4d4f;
    color: #fff;
}

.rank-name {
    flex: 1;
    font-size: 14px;
    color: #333;
}

.rank-hot {
    font-size: 12px;
    color: #888;
}

/* 右侧话题列表 */
.topic-card-container {
    flex: 1;
}

.list-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
}

@media (max-width: 768px) {
    /* 移动端整体适配 */
    .list-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
    }
    .topic-list-main {
        flex-direction: column;
        gap: 16px;
    }
    .topic-filter-sidebar {
        width: 100%;
    }
    .topic-card-list {
        grid-template-columns: 1fr;
    }
    .topic-card-container {
        margin-bottom: 60px;
    }

    /* 搜索框移动端适配 */
    .filter-search {
        border-radius: 8px; /* 移动端圆角稍小 */
    }
    .search-input {
        padding: 10px 12px; /* 内边距更紧凑 */
        font-size: 13px;
        line-height: 1.5; /* 同步行高 */
        height: 40px; /* 移动端输入框高度适配 */
    }
    .search-btn {
        min-width: 70px; /* 按钮稍窄 */
        padding: 0 16px;
        font-size: 13px;
        /* 移动端按钮高度和输入框一致 */
        height: 40px;
        /* 保持全套居中样式 */
        display: flex;
        justify-content: center;
        align-items: center;
        text-align: center;
        line-height: normal;
        white-space: nowrap;
        margin: 0;
    }
}

.list-title {
    font-size: 20px;
    font-weight: 600;
    color: #333;
    margin: 0;
}

.count-tip {
    font-size: 14px;
    color: #888;
    font-weight: 400;
    margin-left: 8px;
}

.create-topic-btn {
    background-color: #ff4d4f;
    color: #fff;
    border: none;
    border-radius: 20px;
    padding: 8px 20px;
    font-size: 14px;
    cursor: pointer;
    transition: opacity 0.2s;
}

.create-topic-btn:hover {
    opacity: 0.9;
}

/* 话题卡片列表 */
.topic-card-list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 20px;
    margin-bottom: 20px;
}

/* 话题卡片 */
.topic-card {
    background-color: #fff;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    cursor: pointer;
    transition: transform 0.2s, box-shadow 0.2s;
}

.topic-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.card-cover {
    position: relative;
    height: 160px;
}

.cover-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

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

/* 状态标签样式 */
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

.card-info {
    padding: 16px;
}

.card-name {
    font-size: 16px;
    font-weight: 600;
    color: #333;
    margin: 0 0 8px 0;
}

.card-desc {
    font-size: 14px;
    color: #666;
    line-height: 1.5;
    margin: 0 0 12px 0;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.card-stats {
    display: flex;
    gap: 16px;
    margin-bottom: 12px;
}

.stat-item {
    font-size: 12px;
    color: #888;
}

.card-follow-btn {
    width: 100%;
    background-color: #fff;
    border: 1px solid #ff4d4f;
    color: #ff4d4f;
    border-radius: 20px;
    padding: 6px 0;
    font-size: 14px;
    cursor: pointer;
    transition: background-color 0.2s, color 0.2s;
}

.card-follow-btn.followed {
    background-color: #f5f5f5;
    border-color: #e5e5e5;
    color: #888;
}

.card-follow-btn:hover:not(.followed) {
    background-color: #fff0f0;
}

.card-follow-btn:disabled {
    background-color: #f5f5f5;
    border-color: #e5e5e5;
    color: #ccc;
    cursor: not-allowed;
}

/* 空数据提示 */
.empty-tip {
    text-align: center;
    padding: 60px 0;
    color: #888;
}

.create-btn {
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
</style>