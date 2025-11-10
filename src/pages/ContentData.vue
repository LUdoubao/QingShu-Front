<template>
    <div class="min-h-screen bg-gray-50 flex flex-col">
        <!-- 顶部导航 -->
        <NavBar class="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-none" />

        <!-- 主体内容 -->
        <div class="flex flex-1 overflow-hidden">
            <!-- 左侧导航 -->
            <Sidebar />

            <!-- 中间主内容区 -->
            <main class="flex-1 overflow-y-auto p-6">
                <h2 class="text-xl font-bold text-gray-900 mb-6">内容数据</h2>

                <!-- 数据类型标签 -->
                <div class="border-b border-gray-200 mb-6">
                    <div class="flex">
                        <button class="py-2 px-1 border-b-2 border-blue-600 text-blue-600 font-medium mr-6">
                            文章数据
                        </button>
                    </div>
                </div>

                <!-- 数据概览卡片 -->
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                    <!-- 加载状态 -->
                    <div v-if="loading" class="col-span-full sm:col-span-2 lg:col-span-3 flex justify-center py-10">
                        <div class="inline-block w-8 h-8 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
                    </div>

                    <!-- 错误状态 -->
                    <div v-else-if="errorMsg" class="col-span-full sm:col-span-2 lg:col-span-3 bg-red-50 border border-red-100 rounded-lg p-4 text-red-600">
                        {{ errorMsg }}
                        <button @click="loadData" class="text-blue-600 hover:underline ml-2">重试</button>
                    </div>

                    <!-- 数据卡片 - 正常状态 -->
                    <template v-else>
                        <!-- 总文章数 -->
                        <div class="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                            <p class="text-sm text-gray-500 mb-2">总文章数</p>
                            <div class="flex items-end gap-2">
                                <span class="text-2xl font-bold text-gray-900">{{ stats.totalArticles }}</span>
                            </div>
                        </div>

                        <!-- 文章浏览量 -->
                        <div class="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                            <p class="text-sm text-gray-500 mb-2">文章浏览量</p>
                            <div class="flex items-end gap-2">
                                <span class="text-2xl font-bold text-gray-900">{{ stats.views }}</span>
                            </div>
                        </div>

                        <!-- 文章点赞数 -->
                        <div class="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                            <p class="text-sm text-gray-500 mb-2">文章点赞数</p>
                            <div class="flex items-end gap-2">
                                <span class="text-2xl font-bold text-gray-900">{{ stats.likes }}</span>
                            </div>
                        </div>

                        <!-- 文章评论数 -->
                        <div class="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                            <p class="text-sm text-gray-500 mb-2">文章评论数</p>
                            <div class="flex items-end gap-2">
                                <span class="text-2xl font-bold text-gray-900">{{ stats.comments }}</span>
                            </div>
                        </div>

                        <!-- 文章收藏数 -->
                        <div class="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                            <p class="text-sm text-gray-500 mb-2">文章收藏数</p>
                            <div class="flex items-end gap-2">
                                <span class="text-2xl font-bold text-gray-900">{{ stats.collections }}</span>
                            </div>
                        </div>
                    </template>
                </div>

                <!-- 数据趋势区域 -->
                <div class="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden mb-6" v-if="!errorMsg">
                    <!-- 趋势分析标签 -->
                    <div class="border-b border-gray-200">
                        <div class="flex">
                            <button class="py-3 px-5 border-b-2 border-blue-600 text-blue-600 font-medium">
                                整体分析
                            </button>
                            <button class="py-3 px-5 border-b-2 border-transparent text-gray-500 hover:text-gray-700 font-medium">
                                单篇分析
                            </button>
                        </div>
                    </div>

                    <!-- 时间筛选与导出 -->
                    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center p-5 border-b border-gray-100 gap-3">
                        <div class="flex gap-2">
                            <button
                                :class="[{ 'bg-blue-50 text-blue-600': activeRange === '7' }, 'px-3 py-1 text-sm rounded']"
                                @click="handleRangeChange('7')"
                                :disabled="trendLoading"
                            >
                                最近7天
                            </button>
                            <button
                                :class="[{ 'bg-blue-50 text-blue-600': activeRange === '14' }, 'px-3 py-1 text-sm rounded']"
                                @click="handleRangeChange('14')"
                                :disabled="trendLoading"
                            >
                                最近14天
                            </button>
                            <button
                                :class="[{ 'bg-blue-50 text-blue-600': activeRange === '30' }, 'px-3 py-1 text-sm rounded']"
                                @click="handleRangeChange('30')"
                                :disabled="trendLoading"
                            >
                                最近30天
                            </button>
                        </div>
                        <div class="flex items-center gap-4">
                            <!-- 数据选择器 -->
                            <div class="flex flex-wrap gap-3">
                                <label class="flex items-center gap-1.5 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        v-model="checkedData.views"
                                        class="rounded text-blue-600 focus:ring-blue-500"
                                        @change="handleDataChange"
                                        :disabled="trendLoading"
                                    >
                                    <span class="text-xs text-gray-700">浏览量</span>
                                </label>
                                <label class="flex items-center gap-1.5 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        v-model="checkedData.likes"
                                        class="rounded text-blue-600 focus:ring-blue-500"
                                        @change="handleDataChange"
                                        :disabled="trendLoading"
                                    >
                                    <span class="text-xs text-gray-700">点赞数</span>
                                </label>
                                <label class="flex items-center gap-1.5 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        v-model="checkedData.comments"
                                        class="rounded text-blue-600 focus:ring-blue-500"
                                        @change="handleDataChange"
                                        :disabled="trendLoading"
                                    >
                                    <span class="text-xs text-gray-700">评论数</span>
                                </label>
                                <label class="flex items-center gap-1.5 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        v-model="checkedData.collections"
                                        class="rounded text-blue-600 focus:ring-blue-500"
                                        @change="handleDataChange"
                                        :disabled="trendLoading"
                                    >
                                    <span class="text-xs text-gray-700">收藏数</span>
                                </label>
                            </div>

                            <button class="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path>
                                </svg>
                                导出数据
                            </button>
                        </div>
                    </div>

                    <!-- 图表区域 -->
                    <div class="p-5">
                        <div v-if="trendLoading" class="h-80 flex items-center justify-center">
                            <div class="inline-block w-8 h-8 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
                        </div>
                        <div v-else-if="trendError" class="h-80 flex items-center justify-center text-red-500">
                            {{ trendError }}
                            <button @click="loadTrendData" class="text-blue-600 hover:underline ml-2">重试</button>
                        </div>
                        <div v-else class="h-80">
                            <LineChart
                                :key="chartKey"
                                :data="chartData"
                                :options="chartOptions"
                            />
                        </div>

                        <!-- 数据指标图例 -->
                        <div class="flex flex-wrap gap-4 mt-4">
                            <div class="flex items-center gap-1.5" :class="{ 'opacity-50': !checkedData.views }">
                                <span class="w-3 h-3 rounded-full bg-purple-600"></span>
                                <span class="text-xs text-gray-500">浏览量</span>
                            </div>
                            <div class="flex items-center gap-1.5" :class="{ 'opacity-50': !checkedData.likes }">
                                <span class="w-3 h-3 rounded-full bg-green-500"></span>
                                <span class="text-xs text-gray-500">点赞数</span>
                            </div>
                            <div class="flex items-center gap-1.5" :class="{ 'opacity-50': !checkedData.comments }">
                                <span class="w-3 h-3 rounded-full bg-amber-500"></span>
                                <span class="text-xs text-gray-500">评论数</span>
                            </div>
                            <div class="flex items-center gap-1.5" :class="{ 'opacity-50': !checkedData.collections }">
                                <span class="w-3 h-3 rounded-full bg-red-500"></span>
                                <span class="text-xs text-gray-500">收藏数</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 数据说明 -->
                <div class="bg-blue-50 border border-blue-100 rounded-lg p-4 text-sm" v-if="!errorMsg">
                    <p class="text-blue-800 flex items-start gap-2">
                        <svg class="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                        <span>数据说明：浏览量指内容被用户看到的次数。数据统计可能存在1-2小时延迟。</span>
                    </p>
                </div>
            </main>
        </div>
    </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue';
import NavBar from '@/components/NavBar.vue';
import Sidebar from '@/components/layout/Sidebar.vue';
import LineChart from "@/components/LineChart.vue";
import { getContentOverview, getContentTrend } from '@/api/quote';

// 数据统计
const stats = ref({
    totalArticles: 0,
    views: 0,
    likes: 0,
    comments: 0,
    collections: 0
});

// 加载状态管理
const loading = ref(false);
const errorMsg = ref('');
const trendLoading = ref(false);
const trendError = ref('');

// 时间范围选择
const activeRange = ref('7'); // 默认最近7天

// 选中的数据项
const checkedData = reactive({
    views: true,
    likes: true,
    comments: true,
    collections: true
});

// 用于强制图表重新渲染的key
const chartKey = ref(0);

// 图表数据
const chartData = ref({
    labels: [],
    datasets: [
        {
            label: '浏览量',
            data: [],
            borderColor: '#9333ea', // 紫色
            backgroundColor: 'rgba(147, 51, 234, 0.1)',
            tension: 0.4,
            fill: true,
            pointRadius: 2,
            pointHoverRadius: 4,
            visible: true
        },
        {
            label: '点赞数',
            data: [],
            borderColor: '#10b981', // 绿色
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            tension: 0.4,
            fill: true,
            pointRadius: 2,
            pointHoverRadius: 4,
            visible: true
        },
        {
            label: '评论数',
            data: [],
            borderColor: '#f59e0b', // 琥珀色
            backgroundColor: 'rgba(245, 158, 11, 0.1)',
            tension: 0.4,
            fill: true,
            pointRadius: 2,
            pointHoverRadius: 4,
            visible: true
        },
        {
            label: '收藏数',
            data: [],
            borderColor: '#ef4444', // 红色
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            tension: 0.4,
            fill: true,
            pointRadius: 2,
            pointHoverRadius: 4,
            visible: true
        }
    ]
});

// 图表配置
const chartOptions = ref({
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
        mode: 'index',
        intersect: false
    },
    plugins: {
        tooltip: {
            padding: 10,
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            titleColor: '#1e293b',
            bodyColor: '#64748b',
            borderColor: '#e2e8f0',
            borderWidth: 1,
            boxPadding: 4,
            usePointStyle: true,
            callbacks: {
                label: function(context) {
                    return `${context.dataset.label}: ${context.raw}`;
                }
            }
        },
        legend: {
            display: false
        }
    },
    scales: {
        x: {
            type: 'category',
            grid: {
                display: false
            },
            ticks: {
                color: '#94a3b8'
            }
        },
        y: {
            type: 'linear',
            beginAtZero: true,
            grid: {
                color: 'rgba(226, 232, 240, 0.5)'
            },
            ticks: {
                color: '#94a3b8',
                padding: 10
            }
        }
    }
});

// 获取选中的指标列表
const getSelectedMetrics = computed(() => {
    return Object.entries(checkedData)
        .filter(([_, value]) => value)
        .map(([key, _]) => key);
});

// 加载数据概览
const loadOverviewData = async () => {
    try {
        loading.value = true;
        const response = await getContentOverview();
        if (response.data.success && response.data.code === 200) {
            const data = response.data.data;
            stats.value = {
                totalArticles: data.totalArticles,
                views: data.totalViews,
                likes: data.totalLikes,
                comments: data.totalComments,
                collections: data.totalFavorites,
            };
        } else {
            errorMsg.value = response.data.message || '获取数据概览失败';
        }
    } catch (err) {
        errorMsg.value = '网络异常，获取数据概览失败';
        console.error('获取数据概览失败：', err);
    } finally {
        loading.value = false;
    }
};

// 加载趋势数据
const loadTrendData = async () => {
    try {
        trendLoading.value = true;
        trendError.value = '';

        const days = parseInt(activeRange.value);
        const metrics = getSelectedMetrics.value;

        const response = await getContentTrend(days, metrics);

        if (response.data.success && response.data.code === 200) {
            const trendData = response.data.data || [];

            // 处理日期标签
            chartData.value.labels = trendData.map(item => {
                const date = new Date(item.date);
                return date.toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' });
            });

            // 更新数据集
            chartData.value.datasets = chartData.value.datasets.map(dataset => {
                // 映射标签到字段名
                const fieldMap = {
                    '浏览量': 'views',
                    '点赞数': 'likes',
                    '评论数': 'comments',
                    '收藏数': 'collections'
                };

                const field = fieldMap[dataset.label];
                return {
                    ...dataset,
                    data: trendData.map(item => item[field] || 0),
                    visible: checkedData[field]
                };
            });

            chartKey.value++;
        } else {
            trendError.value = response.message || '获取趋势数据失败';
        }
    } catch (err) {
        trendError.value = '网络异常，获取趋势数据失败';
        console.error('获取趋势数据失败：', err);
    } finally {
        trendLoading.value = false;
    }
};

// 处理时间范围变化
const handleRangeChange = (days) => {
    activeRange.value = days;
    loadTrendData();
};

// 处理数据选择变化
const handleDataChange = () => {
    // 确保至少选中一个指标
    const checkedCount = Object.values(checkedData).filter(Boolean).length;
    if (checkedCount === 0) {
        // 如果全部取消，默认选中浏览量
        checkedData.views = true;
    }

    // 更新数据集可见性
    chartData.value.datasets = chartData.value.datasets.map(dataset => {
        const fieldMap = {
            '浏览量': 'views',
            '点赞数': 'likes',
            '评论数': 'comments',
            '收藏数': 'collections'
        };
        const field = fieldMap[dataset.label];
        return {
            ...dataset,
            visible: checkedData[field]
        };
    });

    chartKey.value++;
};

// 重新加载所有数据
const loadData = () => {
    errorMsg.value = '';
    loadOverviewData();
    loadTrendData();
};

// 初始化加载数据
onMounted(() => {
    loadOverviewData();
    loadTrendData();
});

defineExpose({ LineChart });
</script>

<style scoped>
/* 滚动条样式保持一致 */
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