<template>
    <div class="min-h-screen bg-gray-50 flex flex-col">
        <!-- 顶部导航 -->
        <NavBar :visible="!isMobile()" class="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-none" />

        <!-- 1. 移动端顶部导航栏-->
        <div v-if="isMobile()" class="fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200">
            <!-- 返回按钮（功能与编辑主页一致） -->
            <button
                class="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-800 hover:bg-gray-200 transition-colors"
                @click="goHome()"
            >
                <i class="iconfont icon-fanhui1 text-lg"></i>
            </button>

            <!-- 页面标题 -->
            <h1 class="text-gray-900 text-lg font-medium">创作者中心</h1>

            <!-- 右侧占位（与返回按钮对称，保持布局平衡） -->
            <div class="w-10 h-10"></div>
        </div>

        <!-- 主体内容 -->
        <div class="flex flex-1 overflow-hidden" :class="isMobile() ? 'pt-16' : ''">
            <!-- 左侧导航 -->
            <Sidebar />

            <!-- 中间主内容区 -->
            <main class="flex-1 overflow-y-auto p-6 ml-16 md:ml-56">
                <!-- 数据概览 -->
                <div class="bg-white rounded-lg border border-gray-200 mb-6 overflow-hidden shadow-sm">
                    <div class="flex items-center justify-between px-5 py-3 border-b border-gray-100">
                        <h3 class="font-medium text-gray-900">数据概览</h3>
                        <a href="/content/data" class="text-sm text-blue-600 hover:text-blue-700 transition-colors">查看更多</a>
                    </div>
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-0">
                        <div class="p-4 border-b md:border-b-0 md:border-r border-gray-100">
                            <p class="text-xs text-gray-500 mb-1">文章发布数</p>
                            <p class="text-lg font-bold text-gray-900">{{ stats.totalArticles }}</p>
                        </div>
                        <div class="p-4">
                            <p class="text-xs text-gray-500 mb-1">总浏览量</p>
                            <p class="text-lg font-bold text-gray-900">{{ stats.views }}</p>
                        </div>
                        <div class="p-4 border-b md:border-b-0 md:border-r border-gray-100">
                            <p class="text-xs text-gray-500 mb-1">文章评论数</p>
                            <p class="text-lg font-bold text-gray-900">{{ stats.comments }}</p>
                        </div>
                        <div class="p-4">
                            <p class="text-xs text-gray-500 mb-1">文章获赞数</p>
                            <p class="text-lg font-bold text-gray-900">{{ stats.likes }}</p>
                        </div>
                    </div>
                </div>

                <!-- 近期发布 -->
                <div class="bg-white rounded-lg border border-gray-200 mb-6 overflow-hidden shadow-sm">
                    <div class="flex items-center justify-between px-5 py-3 border-b border-gray-100">
                        <h3 class="font-medium text-gray-900">近期发布</h3>
                        <div class="flex gap-2">
                            <button class="text-sm text-blue-600 border border-blue-600 rounded px-3 py-1 hover:bg-blue-50 transition-colors">
                                文章
                            </button>
                        </div>
                    </div>

                    <!-- 发布内容列表 -->
                    <div v-if="recentArticles.length > 0">
                        <div v-for="article in recentArticles" :key="article.id" class="border-b border-gray-100 last:border-0">
                            <div class="p-4 md:p-5 hover:bg-gray-50 transition-colors">
                                <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
                                    <div>
                                        <div class="flex items-center gap-2">
                                          <span
                                              :class="statusLabelClass(article.status)"
                                              class="text-xs px-2 py-0.5 rounded-full"
                                          >
                                            {{ statusText(article.status) }}
                                          </span>
                                            <h3 class="font-medium text-gray-900 hover:text-blue-600 transition-colors cursor-pointer">
                                                {{ article.title || '无标题' }}
                                            </h3>
                                        </div>
                                        <!-- 内容预览 -->
                                        <div class="mt-2 text-gray-700">
                                            <p class="line-clamp-2">{{ article.content || '无内容' }}</p>
                                        </div>
                                        <div class="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm text-gray-500">
                                            <span>{{ formatTime(article.createdTime) }}</span>
                                            <span>{{ article.viewCount }} 浏览</span>
                                            <span>{{ article.likeCount }} 点赞</span>
                                            <span>{{ article.commentCount }} 评论</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- 空状态 -->
                    <div v-else class="py-16 px-4 text-center">
                        <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                            <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                            </svg>
                        </div>
                        <h3 class="text-lg font-medium text-gray-900 mb-2">还没有发布过内容</h3>
                        <p class="text-gray-500 mb-4">发布第一篇内容，开启你的创作之旅吧</p>
                        <button class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors">
                            开始创作
                        </button>
                    </div>
                </div>
            </main>

            <!-- 右侧边栏 -->
            <RightSidebar />
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import NavBar from '@/components/NavBar.vue';
import Sidebar from '@/components/layout/Sidebar.vue';
import RightSidebar from '@/components/layout/RightSidebar.vue';
import {getContentOverview, goHome, queryQuoteData} from '@/api/quote';
import {isMobile} from "@/utils/device.js";

// 状态定义
const loading = ref(false);
const recentArticles = ref([]);
// 数据统计
const stats = ref({
    totalArticles: 0,
    views: 0,
    likes: 0,
    comments: 0,
    collections: 0
});
// 状态文本映射
const statusText = (status) => {
    const map = {
        0: '审核中',
        1: '已发布',
        2: '屏蔽',
        3: '草稿',
        4: '未通过',
        5: '下架'
    };
    return map[status] || '未知';
};

// 状态标签样式
const statusLabelClass = (status) => {
    const map = {
        0: 'bg-orange-100 text-orange-800',  // 审核中：橙色
        1: 'bg-green-100 text-green-800',    // 已发布：绿色
        2: 'bg-gray-300 text-gray-800',      // 屏蔽：灰色
        3: 'bg-blue-100 text-blue-800',      // 草稿：蓝色
        4: 'bg-red-100 text-red-800',        // 未通过：红色
        5: 'bg-purple-100 text-purple-800'   // 下架：紫色
    };
    return map[status] || 'bg-gray-100 text-gray-800'; // 未知状态：灰色
};

// 时间格式化
const formatTime = (time) => {
    const date = new Date(time);
    return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    }).replace(',', '');
};

// 获取用户文章列表及统计数据
const fetchUserArticles = async () => {
    try {
        // 1. 获取用户近期发布的文章列表
        const requestParams = {
            page: 1,
            size: 5,
        };

        const axiosResponse = await getContentOverview();
        if (axiosResponse.data.success && axiosResponse.data.code === 200) {
            const data = axiosResponse.data.data;
            stats.value = {
                totalArticles: data.totalArticles,
                views: data.totalViews,
                likes: data.totalLikes,
                comments: data.totalComments,
                collections: data.totalFavorites,
            };
        }

        const response = await queryQuoteData(requestParams);
        const articles = response.data.data.records || [];
        recentArticles.value = articles;

        if (articles.length === 0) {
            loading.value = false;
        }

    } catch (error) {
        console.error('获取数据失败:', error);
    } finally {
        loading.value = false;
    }
};

// 页面加载时获取数据
onMounted(() => {
    fetchUserArticles();
});
</script>

<style scoped>
/* 基础样式补充 */
::-webkit-scrollbar {
    width: 6px;
    height: 6px;
}
::-webkit-scrollbar-track {
    background: transparent;
}
::-webkit-scrollbar-thumb {
    background: #e2e8f0;
    border-radius: 3px;
}
::-webkit-scrollbar-thumb:hover {
    background: #cbd5e1;
}
</style>