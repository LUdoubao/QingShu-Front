<template>
    <div class="topic-list-page-container">
        <!-- 复用现有顶部导航 -->
        <NavBar />

        <!-- 话题列表主内容区 -->
        <div class="topic-list-main">
            <!-- 1. 左侧筛选栏（大厂分类筛选逻辑） -->
            <div class="topic-filter-sidebar">
                <!-- 话题分类（多级，参考小红书分类筛选） -->
                <div class="filter-category">
                    <h3 class="filter-title">话题分类</h3>
                    <div class="category-list">
                        <div
                            class="category-item"
                            v-for="category in categoryList"
                            :key="category.id"
                            :class="{ active: selectedCategoryId === category.id }"
                            @click="switchCategory(category.id)"
                        >
                            <!-- 一级分类 -->
                            <span class="category-name">{{ category.name }}</span>
                            <!-- 二级分类（展开/收起，大厂多级筛选） -->
                            <div class="sub-category-list" v-if="category.subCategories.length && expandSubId === category.id">
                                <div
                                    class="sub-category-item"
                                    v-for="sub in category.subCategories"
                                    :key="sub.id"
                                    :class="{ active: selectedSubId === sub.id }"
                                    @click.stop="switchSubCategory(sub.id)"
                                >
                                    {{ sub.name }}
                                </div>
                            </div>
                            <!-- 展开/收起箭头 -->
                            <i
                                class="expand-icon"
                                v-if="category.subCategories.length"
                                @click.stop="toggleSubCategory(category.id)"
                            >
                                {{ expandSubId === category.id ? '▲' : '▼' }}
                            </i>
                        </div>
                    </div>
                </div>

                <!-- 排序筛选（大厂常用：热门/最新/推荐） -->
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
                        <div
                            class="sort-item"
                            :class="{ active: activeSort === 'recommend' }"
                            @click="switchSort('recommend')"
                        >
                            官方推荐
                        </div>
                    </div>
                </div>

                <!-- 热门榜单（大厂引流设计） -->
                <div class="hot-ranking">
                    <h3 class="filter-title">话题热榜</h3>
                    <div class="ranking-list">
                        <div
                            class="ranking-item"
                            v-for="(item, index) in hotRankingList"
                            :key="item.id"
                            @click="goToTopicDetail(item.id)"
                        >
                            <!-- 排名标识（Top3特殊样式） -->
                            <span class="rank-num" :class="{ top3: index < 3 }">
                {{ index + 1 }}
              </span>
                            <span class="rank-name">#{{ item.name }}</span>
                            <span class="rank-hot">{{ formatCount(item.quoteCount) }}篇</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 2. 右侧话题列表（卡片式，大厂主流布局） -->
            <div class="topic-card-container">
                <!-- 列表顶部操作栏 -->
                <div class="list-header">
                    <h2 class="list-title">
                        {{ getCategoryName }}话题
                        <span class="count-tip">共{{ formatCount(topicList.length) }}个</span>
                    </h2>
                    <!-- 发布话题按钮（管理员/普通用户区分） -->
                    <button class="create-topic-btn" @click="goToCreateTopic">
                        + 创建话题
                    </button>
                </div>

                <!-- 话题卡片列表（栅格布局，适配PC/移动端） -->
                <div class="topic-card-list">
                    <div
                        class="topic-card"
                        v-for="topic in topicList"
                        :key="topic.id"
                        @click="goToTopicDetail(topic.id)"
                    >
                        <!-- 话题封面 -->
                        <div class="card-cover">
                            <img
                                :src="topic.coverUrl"
                                alt="话题封面"
                                class="cover-img"
                                @error="handleImgError($event)"
                            >
                            <!-- 官方推荐标识（大厂运营设计） -->
                            <span class="recommend-tag" v-if="topic.isRecommend">官方推荐</span>
                        </div>

                        <!-- 话题信息 -->
                        <div class="card-info">
                            <h4 class="card-name">#{{ topic.name }}</h4>
                            <p class="card-desc" :title="topic.description">
                                {{ topic.description.length > 60 ? topic.description.slice(0, 60) + '...' : topic.description }}
                            </p>

                            <!-- 话题数据统计 -->
                            <div class="card-stats">
                                <span class="stat-item">{{ formatCount(topic.quoteCount) }} 文案</span>
                                <span class="stat-item">{{ formatCount(topic.followCount) }} 关注</span>
                            </div>

                            <!-- 操作按钮（关注/已关注） -->
                            <button
                                class="card-follow-btn"
                                :class="{ followed: topic.isFollowed }"
                                @click.stop="toggleFollow(topic)"
                            >
                                {{ topic.isFollowed ? '已关注' : '+ 关注' }}
                            </button>
                        </div>
                    </div>
                </div>

                <!-- 空数据兜底 -->
                <div class="empty-tip" v-if="topicList.length === 0">
                    <p>该分类下暂无话题，快来创建第一个吧～</p>
                    <button class="create-btn" @click="goToCreateTopic">创建话题</button>
                </div>

                <!-- 加载更多（大厂分页设计） -->
                <div class="load-more" v-if="hasMore">
                    <button class="load-btn" @click="loadMoreTopics">加载更多</button>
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
import { ref, reactive, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import NavBar from "@/components/NavBar.vue";
import MobileBottomNav from "@/components/MobileBottomNav.vue";

// 路由实例
const router = useRouter();
const defaultAvatar = '/images/default-avatar.jpg'

// 话题分类列表（对接topic_category表）
const categoryList = reactive([
    {
        id: 0,
        name: '全部话题',
        subCategories: []
    },
    {
        id: 1,
        name: '情感文案',
        subCategories: [
            { id: 101, name: '治愈' },
            { id: 102, name: '伤感' },
            { id: 103, name: '浪漫' }
        ]
    },
    {
        id: 2,
        name: '生活感悟',
        subCategories: [
            { id: 201, name: '日常' },
            { id: 202, name: '成长' },
            { id: 203, name: '职场' }
        ]
    },
    {
        id: 3,
        name: '文艺创作',
        subCategories: [
            { id: 301, name: '诗歌' },
            { id: 302, name: '短句' },
            { id: 303, name: '故事' }
        ]
    }
]);

// 筛选状态
const selectedCategoryId = ref(0); // 选中的一级分类
const selectedSubId = ref(0); // 选中的二级分类
const expandSubId = ref(-1); // 展开的二级分类ID
const activeSort = ref('hot'); // 排序类型：hot-热门 new-最新 recommend-推荐

// 话题列表数据（对接topic+topic_statistics表）
const topicList = ref([
    {
        id: 1001,
        name: '治愈系文案',
        description: '分享那些温柔治愈的文案，在疲惫的生活里给你一点甜～',
        coverUrl: defaultAvatar,
        quoteCount: 12580,
        followCount: 89650,
        isRecommend: true,
        isFollowed: false
    },
    {
        id: 1002,
        name: '浪漫告白文案',
        description: '适合表白、纪念日、情人节的浪漫文案，甜度超标～',
        coverUrl: defaultAvatar,
        quoteCount: 8960,
        followCount: 65420,
        isRecommend: false,
        isFollowed: true
    },
    {
        id: 1003,
        name: '职场感悟',
        description: '记录职场中的成长与思考，愿你乘风破浪，前程似锦。',
        coverUrl: defaultAvatar,
        quoteCount: 7580,
        followCount: 45210,
        isRecommend: true,
        isFollowed: false
    },
    {
        id: 1004,
        name: '每日一句短句',
        description: '每日更新一句走心短句，治愈你的每一天。',
        coverUrl: defaultAvatar,
        quoteCount: 6320,
        followCount: 38900,
        isRecommend: false,
        isFollowed: false
    },
    {
        id: 1005,
        name: '成长语录',
        description: '关于成长、关于独立、关于成为更好的自己。',
        coverUrl:defaultAvatar,
        quoteCount: 5890,
        followCount: 32150,
        isRecommend: false,
        isFollowed: false
    },
    {
        id: 1006,
        name: '伤感文案',
        description: '那些说不出口的难过，都藏在这些文案里。',
        coverUrl: defaultAvatar,
        quoteCount: 4560,
        followCount: 28790,
        isRecommend: false,
        isFollowed: false
    }
]);

// 热榜数据
const hotRankingList = ref([
    { id: 1001, name: '治愈系文案', quoteCount: 12580 },
    { id: 1002, name: '浪漫告白文案', quoteCount: 8960 },
    { id: 1003, name: '职场感悟', quoteCount: 7580 },
    { id: 1004, name: '每日一句短句', quoteCount: 6320 },
    { id: 1005, name: '成长语录', quoteCount: 5890 }
]);

// 分页状态
const hasMore = ref(true);
const pageNum = ref(1);
const pageSize = ref(6);

// 格式化数字（统一大厂风格）
const formatCount = (count) => {
    if (count >= 10000) {
        return (count / 10000).toFixed(1) + '万';
    }
    return count;
};

// 获取选中分类名称（用于标题展示）
const getCategoryName = computed(() => {
    if (selectedSubId.value !== 0) {
        // 找到二级分类名称
        const parent = categoryList.find(item => item.subCategories.some(sub => sub.id === selectedSubId.value));
        const sub = parent?.subCategories.find(sub => sub.id === selectedSubId.value);
        return sub?.name || '';
    }
    const category = categoryList.find(item => item.id === selectedCategoryId.value);
    return category?.name || '全部';
});

// 切换一级分类
const switchCategory = (id) => {
    selectedCategoryId.value = id;
    selectedSubId.value = 0; // 切换一级分类时重置二级分类
    // 实际项目中调用接口：get /api/topic/list { categoryId: id, subId: 0, sort: activeSort }
    // 清空现有列表，重新加载
    // topicList.value = [];
    // pageNum.value = 1;
    // loadMoreTopics();
};

// 展开/收起二级分类
const toggleSubCategory = (id) => {
    expandSubId.value = expandSubId.value === id ? -1 : id;
};

// 切换二级分类
const switchSubCategory = (id) => {
    selectedSubId.value = id;
    // 实际项目中调用接口：get /api/topic/list { categoryId: selectedCategoryId, subId: id, sort: activeSort }
    // topicList.value = [];
    // pageNum.value = 1;
    // loadMoreTopics();
};

// 切换排序方式
const switchSort = (sortType) => {
    activeSort.value = sortType;
    // 实际项目中调用接口：get /api/topic/list { categoryId: selectedCategoryId, subId: selectedSubId, sort: sortType }
    // topicList.value = [];
    // pageNum.value = 1;
    // loadMoreTopics();
};

// 关注/取消关注话题
const toggleFollow = (topic) => {
    topic.isFollowed = !topic.isFollowed;
    // 实际项目中调用接口：
    // if (topic.isFollowed) {
    //   post /api/topic/follow { topicId: topic.id }
    //   topic.followCount += 1;
    // } else {
    //   post /api/topic/unfollow { topicId: topic.id }
    //   topic.followCount -= 1;
    // }
};

// 加载更多话题
const loadMoreTopics = () => {
    pageNum.value += 1;
    // 实际项目中调用分页接口：get /api/topic/list { pageNum, pageSize, ...筛选条件 }
    // 模拟加载更多（仅演示）
    setTimeout(() => {
        if (pageNum.value > 2) {
            hasMore.value = false;
            return;
        }
        // 模拟新增数据
        const newTopics = [
            {
                id: 1007 + pageNum.value,
                name: `新话题${pageNum.value}`,
                description: `这是分页加载的新话题${pageNum.value}，测试加载更多功能～`,
                coverUrl: defaultAvatar,
                quoteCount: 1200 + pageNum.value * 100,
                followCount: 8000 + pageNum.value * 500,
                isRecommend: false,
                isFollowed: false
            }
        ];
        topicList.value.push(...newTopics);
    }, 500);
};

// 封面图加载失败兜底
const handleImgError = (e) => {
    e.target.src = 'https://p3-flow-imagex-sign.byteimg.com/default-topic-cover.jpg'; // 默认封面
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
    // 实际项目中调用接口加载分类、话题列表、热榜数据
    // get /api/topic/category
    // get /api/topic/list { pageNum: 1, pageSize: 6, sort: 'hot' }
    // get /api/topic/hot-ranking
});
</script>

<style scoped>
/* 全局容器 - 核心修改：适配顶部fixed导航的高度 */
.topic-list-page-container {
    min-height: 100vh;
    background-color: #f8f9fa;
    /* PC端：适配NavBar的h-12（48px）+ 额外8px间距 */
    padding-top: 56px;
    /* 移动端适配：NavBar移动端总高度约80px，这里用媒体查询覆盖 */
}

/* 适配移动端导航高度（NavBar移动端有双层布局） */
@media (max-width: 768px) {
    .topic-list-page-container {
        padding-top: 88px; /* 适配移动端导航高度 + 8px间距 */
    }
}

/* 主内容区（左侧筛选+右侧列表） */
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

.filter-title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
    margin: 0 0 16px 0;
    padding-bottom: 8px;
    border-bottom: 1px solid #eee;
}

/* 分类筛选 */
.filter-category, .filter-sort, .hot-ranking {
    background-color: #fff;
    border-radius: 12px;
    padding: 20px;
    margin-bottom: 16px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.category-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.category-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 12px;
    border-radius: 8px;
    cursor: pointer;
    transition: background-color 0.2s;
}

.category-item.active {
    background-color: #fff0f0;
    color: #ff4d4f;
    font-weight: 500;
}

.category-item:hover {
    background-color: #f5f5f5;
}

.sub-category-list {
    margin-top: 8px;
    margin-left: 16px;
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.sub-category-item {
    padding: 6px 8px;
    border-radius: 6px;
    cursor: pointer;
    font-size: 14px;
}

.sub-category-item.active {
    background-color: #fff0f0;
    color: #ff4d4f;
}

.expand-icon {
    font-size: 12px;
    color: #999;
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

/* 热榜 */
.ranking-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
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

/* 适配移动端的列表头部布局 */
@media (max-width: 768px) {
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
        margin-bottom: 60px; /* 避开底部导航 */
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

/* 话题卡片列表（栅格布局） */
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

/* 空数据提示 */
.empty-tip {
    text-align: center;
    padding: 60px 0;
    color: #888;
}

.empty-icon {
    width: 100px;
    height: 100px;
    margin-bottom: 16px;
    opacity: 0.5;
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

.load-btn:hover {
    background-color: #e5e5e5;
}
</style>