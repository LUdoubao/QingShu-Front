<template>
    <div class="hot-ranking-page min-h-screen flex flex-col">
        <!-- 1. 顶部导航栏（与编辑主页风格统一，保留返回按钮） -->
        <div class="fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200">
            <!-- 返回按钮（功能与编辑主页一致） -->
            <button
                class="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-800 hover:bg-gray-200 transition-colors"
                @click="handleGoBack"
            >
                <i class="iconfont icon-fanhui text-lg"></i>
            </button>

            <!-- 右侧占位（与返回按钮对称，保持布局平衡） -->
            <div class="w-10 h-10"></div>
        </div>

        <!-- 主内容区域 - 可滚动 -->
        <div class="flex-1 w-full max-w-4xl mx-auto bg-white shadow-sm  pt-14 pb-16"> <!-- 顶部预留导航栏高度，底部预留底部导航高度 -->
            <!-- 标题栏 -->
            <div class="header-bar py-4 px-6 border-b border-gray-100">
                <h1 class="text-xl font-bold text-gray-900">热门排行</h1>
                <p class="text-gray-500 text-sm mt-1">基于点赞数排序 · 每小时更新</p>
            </div>

            <!-- 加载状态 -->
            <div v-if="loading" class="loading-state py-16 flex flex-col items-center justify-center">
                <div class="w-8 h-8 border-3 border-gray-200 border-t-red-500 rounded-full animate-spin mb-3"></div>
                <p class="text-gray-500 text-sm">加载中...</p>
            </div>

            <!-- 错误状态 -->
            <div v-else-if="error" class="error-state py-16 flex flex-col items-center justify-center">
                <i class="iconfont icon-cuowutishi text-4xl text-red-400 mb-4"></i>
                <p class="text-gray-600 mb-4">{{ error }}</p>
                <button
                    @click="fetchHotContents"
                    class="text-red-500 text-sm py-1.5 px-3 border border-red-200 rounded-full hover:bg-red-50 transition-colors"
                >
                    重试
                </button>
            </div>

            <!-- 空状态 -->
            <div v-else-if="hotContents.length === 0" class="empty-state py-16 flex flex-col items-center justify-center">
                <i class="iconfont icon-kongshuju text-4xl text-gray-200 mb-4"></i>
                <p class="text-gray-400">暂无热门内容</p>
            </div>

            <!-- 排行榜列表 -->
            <div v-else class="ranking-list">
                <div
                    v-for="(item, index) in hotContents"
                    :key="item.id"
                    class="ranking-item flex items-center px-6 py-4 border-b border-gray-50 hover:bg-gray-50 transition-colors"
                >
                    <!-- 排名 -->
                    <div class="rank-number w-8 h-8 flex items-center justify-center text-lg font-bold mr-4"
                         :class="{
                           'text-yellow-500': index === 0,
                           'text-gray-400': index === 1,
                           'text-amber-700': index === 2,
                           'text-gray-500': index >= 3
                         }">
                        {{ index + 1 }}
                    </div>

                    <!-- 内容 -->
                    <div class="content flex-1 min-w-0">
                        <h3 class="content-text text-gray-900 text-sm sm:text-base line-clamp-2 mb-1">
                            <router-link :to="`/quotes/${item.id}`" class="hover:text-red-500 transition-colors">
                                {{ item.content.length > 20 ? item.content.substring(0, 30) + '...' : item.content }}
                            </router-link>
                        </h3>

                        <div class="content-meta flex items-center gap-2 text-xs text-gray-500">
                            <span v-if="item.author" class="author">- {{ item.author }}</span>
                            <span v-if="item.source" class="source">《{{ item.source }}》</span>
                        </div>
                    </div>

                    <!-- 右侧信息 -->
                    <div class="right-info flex flex-col items-end ml-4">
                        <div class="like-count flex items-center text-red-500 text-sm">
                            <i class="iconfont icon-dianzanshu mr-1"></i>
                            <span>{{ formatNumber(item.likeCount) }}</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 已加载全部 -->
            <div v-if="hotContents.length > 0 && !hasMore && !loading" class="py-8 flex flex-col items-center justify-center">
                <p class="text-gray-500 dark:text-gray-400 text-sm">已经到底啦~</p>
            </div>
        </div>

        <!-- 移动端底部导航 - 固定定位 -->
        <MobileBottomNav class="fixed bottom-0 left-0 right-0 z-30" />
    </div>
</template>

<script setup>
import { ref, onMounted as onMountedVue } from 'vue'
import axios from '@/api'
import MobileBottomNav from '@/components/MobileBottomNav.vue'
import {useRouter} from "vue-router";
const router = useRouter()

// 格式化数字（如1.2w）
const formatNumber = (num) => {
    if (num >= 10000) {
        return (num / 10000).toFixed(1) + 'w'
    }
    return num.toString()
}

const limit = ref(10)
const page = ref(1)
const hotContents = ref([])
const loading = ref(false)
const error = ref(null)
const hasMore = ref(true)
// 2. 返回上一页（与编辑主页逻辑一致）
const handleGoBack = () => {
    router.back()
}
const fetchHotContents = async (loadMore = false) => {
    try {
        if (!loadMore) {
            page.value = 1
            hotContents.value = []
        }

        loading.value = true
        error.value = null

        const response = await axios.get('/like/hot', {
            params: {
                limit: limit.value,
                page: page.value
            }
        })

        if (response.data.code === 200 && response.data.data) {
            // 获取原始数据
            const rawData = response.data.data[0]?.hotContents || []

            // 按照likeCount降序排序
            const sortedData = rawData.sort((a, b) => b.likeCount - a.likeCount)

            if (loadMore) {
                hotContents.value = [...hotContents.value, ...sortedData]
                hasMore.value = sortedData.length >= limit.value
            } else {
                hotContents.value = sortedData
                hasMore.value = sortedData.length >= limit.value
            }

            page.value++
        } else {
            throw new Error(response.data.message || '获取数据失败')
        }
    } catch (err) {
        error.value = '加载失败，请重试'
        console.error('获取热门排行榜失败:', err)
    } finally {
        loading.value = false
    }
}

const loadMore = () => {
    if (!loading.value && hasMore.value) {
        fetchHotContents(true)
    }
}

// 监听滚动事件，实现滚动到底部自动加载更多
const handleScroll = (e) => {
    const scrollContainer = e.target
    // 滚动到底部附近时加载更多
    if (scrollContainer.scrollHeight - scrollContainer.scrollTop - scrollContainer.clientHeight < 100) {
        loadMore()
    }
}

onMountedVue(() => {
    fetchHotContents()
})
</script>

<style scoped>
.animate-spin {
    animation: spin 1s linear infinite;
}

@keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}

/* 滚动条美化 - 抖音风格 */
::-webkit-scrollbar {
    width: 4px;
}

::-webkit-scrollbar-track {
    background: transparent;
}

::-webkit-scrollbar-thumb {
    background-color: rgba(156, 163, 175, 0.3);
    border-radius: 2px;
}

/* 确保页面占满全屏高度 */
.hot-ranking-page {
    height: 100vh;
}

/* 下拉刷新提示（模拟） */
.pull-refresh-hint {
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #8e8e8e;
    font-size: 12px;
}
</style>
