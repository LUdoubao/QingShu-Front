<template>
    <div class="topic-page-container">
        <!-- 顶部导航（复用现有组件） -->
        <NavBar />

        <!-- 话题核心内容区 -->
        <div class="topic-main">
            <!-- 1. 话题头部（大厂核心设计：封面+关键信息+操作按钮） -->
            <div class="topic-header">
                <!-- 话题封面图 -->
                <div class="topic-cover">
                    <img
                        :src="topicInfo.coverUrl"
                        alt="话题封面"
                        class="cover-img"
                        @error="handleImgError"
                    >
                </div>

                <!-- 话题基础信息 -->
                <div class="topic-info">
                    <h1 class="topic-name">{{ topicInfo.name }}</h1>
                    <p class="topic-desc">{{ topicInfo.description }}</p>

                    <!-- 话题统计数据（大厂标配：直观展示热度） -->
                    <div class="topic-stats">
                        <span class="stat-item">{{ formatCount(topicInfo.quoteCount) }} 篇文案</span>
                        <span class="stat-item">{{ formatCount(topicInfo.followCount) }} 人关注</span>
                        <span class="stat-item">{{ formatCount(topicInfo.viewCount) }} 次浏览</span>
                    </div>

                    <!-- 关注/取消关注按钮（交互核心，样式突出） -->
                    <button
                        class="follow-btn"
                        :class="{ 'followed': isFollowed }"
                        @click="toggleFollow"
                    >
                        {{ isFollowed ? '已关注' : '+ 关注话题' }}
                    </button>
                </div>
            </div>

            <!-- 2. 内容筛选+列表区（与现有列表页风格统一） -->
            <div class="topic-content">
                <!-- 排序选项（大厂常用：最新/最热，默认最热） -->
                <div class="sort-bar">
                    <button
                        class="sort-item"
                        :class="{ active: activeSort === 'hot' }"
                        @click="switchSort('hot')"
                    >
                        最热
                    </button>
                    <button
                        class="sort-item"
                        :class="{ active: activeSort === 'new' }"
                        @click="switchSort('new')"
                    >
                        最新
                    </button>
                </div>

                <!-- 话题下的文案列表（复用现有内容卡片组件） -->
                <div class="quote-list">
                    <div
                        class="quote-card"
                        v-for="item in quoteList"
                        :key="item.id"
                        @click="goToQuoteDetail(item.id)"
                    >
                        <div class="card-header">
                            <img :src="item.authorAvatar" alt="作者头像" class="avatar">
                            <span class="author-name">{{ item.authorName }}</span>
                        </div>
                        <div class="card-content">{{ item.content }}</div>
                        <div class="card-footer">
                            <span class="like-count">{{ item.likeCount }} 赞</span>
                            <span class="topic-tag">#{{ topicInfo.shortName }}</span>
                        </div>
                    </div>
                </div>

                <!-- 空数据兜底（大厂友好设计） -->
                <div class="empty-tip" v-if="quoteList.length === 0">
                    <p>该话题下暂无文案，快来发布第一条吧～</p>
                    <button class="publish-btn" @click="goToPublish">发布文案</button>
                </div>
            </div>

            <!-- 3. 相关话题推荐（侧边栏/移动端底部，大厂扩展设计） -->
            <div class="related-topics">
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

        <!-- 底部移动端导航（复用现有组件） -->
        <MobileBottomNav />
    </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import NavBar from "@/components/NavBar.vue";
import MobileBottomNav from "@/components/MobileBottomNav.vue";

// 路由实例
const router = useRouter();
const defaultAvatar = '/images/default-avatar.jpg'

// 模拟话题基础信息（对接后端topic+topic_statistics表）
const topicInfo = reactive({
    id: 1001,
    name: '#治愈系文案#',
    shortName: '治愈系文案',
    description: '分享那些温柔治愈的文案，在疲惫的生活里给你一点甜～',
    coverUrl: defaultAvatar, // 替换为实际封面地址
    quoteCount: 12580, // 关联文案数
    followCount: 89650, // 关注人数
    viewCount: 1258960 // 浏览量
});

// 关注状态
const isFollowed = ref(false);

// 排序状态（hot-最热，new-最新）
const activeSort = ref('hot');

// 模拟文案列表数据
const quoteList = ref([
    {
        id: 10001,
        authorAvatar: defaultAvatar,
        authorName: '温柔贩卖机',
        content: '慢慢来，谁还没有一个努力的过程。✨',
        likeCount: 2580
    },
    {
        id: 10002,
        authorAvatar: defaultAvatar,
        authorName: '文案收藏家',
        content: '生活细碎，万物成诗，今晚的月亮分你一半。🌙',
        likeCount: 1890
    },
    {
        id: 10003,
        authorAvatar:defaultAvatar,
        authorName: '人间美好记录员',
        content: '愿你遍历山河，觉得人间值得。💛',
        likeCount: 1560
    }
]);

// 模拟相关话题数据
const relatedTopics = ref([
    { id: 1002, name: '温柔文案', quoteCount: 8960 },
    { id: 1003, name: '生活感悟', quoteCount: 7580 },
    { id: 1004, name: '治愈语录', quoteCount: 6320 },
    { id: 1005, name: '每日一句', quoteCount: 5890 }
]);

// 格式化数字（大厂风格：1万+、10万+）
const formatCount = (count) => {
    if (count >= 10000) {
        return (count / 10000).toFixed(1) + '万';
    }
    return count;
};

// 封面图加载失败兜底
const handleImgError = (e) => {
    e.target.src = defaultAvatar; // 默认封面
};

// 切换关注状态
const toggleFollow = () => {
    isFollowed.value = !isFollowed.value;
    // 实际项目中对接后端接口：关注/取消关注
    if (isFollowed.value) {
        topicInfo.followCount += 1;
        // 调用关注接口：post /api/topic/follow { topicId: xxx }
    } else {
        topicInfo.followCount -= 1;
        // 调用取消关注接口：post /api/topic/unfollow { topicId: xxx }
    }
};

// 切换排序
const switchSort = (sortType) => {
    activeSort.value = sortType;
    // 实际项目中对接后端接口：获取对应排序的文案列表
    // get /api/topic/quotes { topicId: xxx, sort: sortType }
};

// 跳转到文案详情页
const goToQuoteDetail = (quoteId) => {
    router.push(`/quote/detail/${quoteId}`);
};

// 跳转到发布页（自动关联当前话题）
const goToPublish = () => {
    router.push(`/publish?topicId=${topicInfo.id}&topicName=${topicInfo.name}`);
};

// 跳转到其他话题详情页
const goToTopicDetail = (topicId) => {
    router.push(`/topic/detail/${topicId}`);
};

// 页面挂载时可请求实际数据
onMounted(() => {
    // 调用接口获取话题详情：get /api/topic/detail { topicId: xxx }
    // 调用接口获取话题下的文案列表：get /api/topic/quotes { topicId: xxx, sort: hot }
    // 调用接口获取用户关注状态：get /api/topic/follow/status { topicId: xxx, userId: xxx }
});
</script>

<style scoped>
/* 全局容器 - 核心修改：适配顶部fixed导航的高度 */
.topic-page-container {
    min-height: 100vh;
    background-color: #f8f9fa;
    /* PC端：适配NavBar的h-12（48px）+ 额外8px间距，避免内容被导航遮挡 */
    padding-top: 56px;
}

/* 适配移动端导航高度（NavBar移动端有双层布局：菜单+标签栏，总高度约80px） */
@media (max-width: 768px) {
    .topic-page-container {
        padding-top: 88px; /* 80px导航高度 + 8px间距，保证不紧贴导航 */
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
        margin-bottom: 60px; /* 避开底部导航 */
    }
}

/* 话题主内容区 */
.topic-main {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 16px;
}

/* 话题头部（大厂风格：封面+信息分层） */
.topic-header {
    background-color: #fff;
    border-radius: 12px;
    overflow: hidden;
    margin: 16px 0;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.topic-cover .cover-img {
    width: 100%;
    height: 200px;
    object-fit: cover;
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

/* 关注按钮（大厂突出设计：主色+圆角） */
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

.follow-btn:hover {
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

.empty-icon {
    width: 80px;
    height: 80px;
    margin-bottom: 16px;
    opacity: 0.5;
}

.publish-btn {
    background-color: #ff4d4f;
    color: #fff;
    border: none;
    border-radius: 20px;
    padding: 8px 24px;
    margin-top: 16px;
    cursor: pointer;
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