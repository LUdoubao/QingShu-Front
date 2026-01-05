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
                <!-- 筛选组件 -->
                <ArticleFilter
                    :status-count="statusCount"
                    @filter-change="handleFilterChange"
                />

                <!-- 加载状态 -->
                <div v-if="loading" class="py-16 text-center mt-4">
                    <div class="inline-block w-8 h-8 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
                    <p class="mt-2 text-gray-500">加载中...</p>
                </div>

                <!-- 错误状态 -->
                <div v-else-if="errorMsg" class="py-16 text-center text-red-500 mt-4">
                    {{ errorMsg }}
                    <button
                        class="mt-2 text-blue-600 hover:underline"
                        @click="loadArticles"
                    >
                        重试
                    </button>
                </div>

                <!-- 文章列表 -->
                <ArticleList v-else
                             :articles="articles"
                             @refresh="refresh()"
                             class="mt-4" />
                <!-- 分页控件 -->
                <div v-if="articles.length > 0 && pagination.pages > 1" class="mt-6 flex justify-center">
                    <div class="flex items-center gap-2">
                        <button
                            @click="handlePageChange(pagination.current - 1)"
                            :disabled="pagination.current <= 1"
                            class="px-3 py-1 border rounded disabled:opacity-50"
                        >
                            上一页
                        </button>
                        <span class="text-gray-600">
              第 {{ pagination.current }} / {{ pagination.pages }} 页
            </span>
                        <button
                            @click="handlePageChange(pagination.current + 1)"
                            :disabled="pagination.current >= pagination.pages"
                            class="px-3 py-1 border rounded disabled:opacity-50"
                        >
                            下一页
                        </button>
                    </div>
                </div>
            </main>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import NavBar from '@/components/NavBar.vue';
import Sidebar from '@/components/layout/Sidebar.vue';
import ArticleFilter from '@/components/article/ArticleFilter.vue';
import ArticleList from '@/components/article/ArticleList.vue';
import {goHome, queryQuoteData, queryStatusCount} from '@/api/quote';
import {isMobile} from "@/utils/device.js";

// 文章列表数据
const articles = ref([]);

// 分页信息（映射后端Page对象）
const pagination = ref({
    current: 1, // 当前页码
    size: 5,   // 每页条数
    total: 0,   // 总记录数
    pages: 0    // 总页数
});

// 加载状态管理
const loading = ref(false);
const errorMsg = ref('');
const statusCountLoading = ref(false); // 状态统计加载状态
// 筛选条件（对应QueryDataPageDto参数）
const filterParams = ref({
    status: 'all',      // 状态筛选：all/1/2/3
    keyword: '',        // 搜索关键词（映射quoteKeyword）
    original: null // 原创筛选：null(不筛选)/0(非原创)/1(原创)
});

// 状态值映射（前端展示状态 -> 后端接口状态值）
const STATUS_MAP = {
    'all': null,
    'auditPass': 1,
    'auditWait': 0,
    'auditReject': 4,
    'draft':  3,
    'block': 2,
    "offShelf": 5
};

// 状态统计数据（从接口获取）
const statusCountData = ref({
    allCount: 0,
    auditPassCount: 0,
    auditRejectCount: 0,
    auditWaitCount: 0,
    offShelfCount: 0,
    blockCount: 0,
    draftCount: 0
});

// 状态统计数据（映射接口返回的QuoteStatusCountVo到筛选组件需要的格式）
const statusCount = computed(() => ({
    allCount: statusCountData.value.allCount, // 总数量
    auditPassCount: statusCountData.value.auditPassCount, // 已发布 = 审核通过
    auditWaitCount: statusCountData.value.auditWaitCount, // 审核中 = 等待审核
    auditRejectCount: statusCountData.value.auditRejectCount, // 未通过 = 审核拒绝
    offShelfCount: statusCountData.value.offShelfCount, //下架
    block: statusCountData.value.blockCount, // 屏蔽
    draft: statusCountData.value.draftCount // 草稿
}));

// 加载状态统计数据
const loadStatusCount = async () => {
    try {
        statusCountLoading.value = true;
        const response = await queryStatusCount();
        if (response.data.success && response.data.code === 200) {
            statusCountData.value = response.data.data || statusCountData.value;
        } else {
            console.warn('状态统计获取失败：', response.data.message);
        }
    } catch (err) {
        console.error('状态统计接口请求失败：', err);
    } finally {
        statusCountLoading.value = false;
    }
};

// 加载文章数据
const loadArticles = async () => {
    try {
        loading.value = true;
        errorMsg.value = '';

        // 构造接口请求参数（严格映射QueryDataPageDto）
        const requestParams = {
            page: pagination.value.current,
            size: pagination.value.size,
            original: filterParams.value.original,
            quoteKeyword: filterParams.value.keyword || null, // 关键词为空时传null
            status: STATUS_MAP[filterParams.value.status] // 转换为后端状态值
        };

        // 调用后端接口
        const response = await queryQuoteData(requestParams);

        // 处理接口响应（假设后端返回Result<Page<QuoteDataVo>>结构）
        if (response.data.success && response.data.code === 200) {
            const pageData = response.data.data;
            articles.value = pageData.records || [];
            // 更新分页信息
            pagination.value = {
                current: pageData.current,
                size: pageData.size,
                total: pageData.total,
                pages: pageData.pages
            };
        } else {
            errorMsg.value = response.data.message || '获取数据失败';
            articles.value = [];
        }
    } catch (err) {
        errorMsg.value = '网络异常，请检查网络后重试';
        articles.value = [];
        console.error('接口请求失败：', err);
    } finally {
        loading.value = false;
    }
};

const refresh = () => {
    loadStatusCount();
    loadArticles();
};
// 初始化加载：先加载状态统计，再加载文章列表
onMounted(async () => {
    await loadStatusCount(); // 先获取状态统计
    await loadArticles(); // 再加载文章列表
});

// 处理筛选条件变化
const handleFilterChange = (newParams) => {
    // 更新筛选参数
    filterParams.value = { ...filterParams.value, ...newParams };
    // 重置到第一页
    pagination.value.current = 1;
    // 重新加载数据
    loadArticles();
};

// 处理分页切换
const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > pagination.value.pages) return;
    pagination.value.current = newPage;
    loadArticles();
};
</script>