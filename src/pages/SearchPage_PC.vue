<template>
    <div class="min-h-screen bg-gray-50 flex flex-col">
        <!-- 顶部导航栏 -->
        <NavBar class="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-none" />

        <!-- 主内容区 -->
        <main class="flex-1 pt-4 pb-8">
            <div class="max-w-4xl mx-auto px-4 md:px-6">
                <!-- 搜索类型选择器 -->
                <div v-if="searching" class="bg-white p-4 rounded-lg shadow-sm mb-6">
                    <div class="flex space-x-6">
                        <button
                            @click="changeType('quote')"
                            :class="currentType === 'quote' ? 'text-red-500 font-medium border-b-2 border-red-500' : 'text-gray-600 hover:text-gray-900'"
                            class="whitespace-nowrap pb-2 text-base transition-colors"
                        >
                            文案
                        </button>
                        <!-- 可根据需要添加其他搜索类型 -->
                    </div>
                </div>

                <!-- 搜索结果区 -->
                <div v-if="searching" class="space-y-6">
                    <!-- 加载状态 -->
                    <div v-if="loadingResults" class="bg-white rounded-lg shadow-sm p-10 text-center">
                        <div class="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-red-500"></div>
                        <p class="text-gray-500 mt-3">搜索中...</p>
                    </div>

                    <!-- 错误提示 -->
                    <div v-if="searchError" class="bg-white rounded-lg shadow-sm p-10 text-center">
                        <p class="text-red-500">{{ searchError }}</p>
                        <button
                            @click="retrySearch"
                            class="text-red-500 mt-3 hover:underline"
                        >
                            重试
                        </button>
                    </div>

                    <!-- 结果统计 -->
                    <div v-if="!loadingResults && !searchError" class="text-gray-500 mb-2">
                        找到 {{ searchResults.total }} 个结果
                    </div>

                    <!-- 结果列表 -->
                    <div v-if="!loadingResults && !searchError && searchResults.records.length">
                        <div
                            v-for="(item, index) in searchResults.records"
                            :key="item.id"
                            class="bg-white rounded-lg shadow-sm p-6 transform transition-all duration-200 hover:shadow-md"
                        >
                            <!-- 用户信息 -->
                            <div class="flex items-start">
                                <img
                                    :src="item.userInfo?.avatarUrl || `${ENV.API_FRONT}` + '/api/public/oss/files?fileKey=k2025-26i1q0Ga5wwxHKUkRW23xmb62PZgdFUl57v6O'"
                                    alt="用户头像"
                                    class="w-12 h-12 rounded-full mr-4 object-cover"
                                >

                                <div class="flex-1">
                                    <h3 class="font-medium text-gray-900 text-lg">{{ item.userInfo?.nickname || '未知用户' }}</h3>
                                    <p class="text-sm text-gray-500 mt-1">
                                        {{ formatTime(item.createdTime) }}
                                    </p>
                                </div>

                                <!-- 关注按钮 -->
                                <button
                                    v-if="store.state.user && store.state.user.id !== item.createdId"
                                    class="text-sm px-4 py-2 rounded-full transition-all text-white font-medium"
                                    :class="item.follow
                                        ? 'bg-gray-400 hover:bg-gray-500'
                                        : 'bg-amber-500 hover:bg-amber-600'"
                                    @click.stop="toggleFollow(item)"
                                    :disabled="followLoading[item.createdId]"
                                >
                                    <span v-if="followLoading[item.createdId]">
                                        <i class="iconfont icon-jiazai animate-spin mr-1 text-xs"></i>
                                    </span>
                                    <span v-else>{{ item.follow ? '已关注' : '关注' }}</span>
                                </button>
                            </div>

                            <!-- 文案内容 -->
                            <div v-if="item.content" class="mt-4 text-gray-900 leading-relaxed whitespace-pre-line text-base">
                                {{ item.content }}
                            </div>

                            <!-- 来源信息（如果有） -->
                            <div v-if="item.author || item.source" class="mt-3 text-sm text-gray-500 italic">
                                <span v-if="item.author">作者：{{ item.author }}</span>
                                <span v-if="item.author && item.source"> | </span>
                                <span v-if="item.source">来源：{{ item.source }}</span>
                            </div>

                            <!-- 标签和分类 -->
                            <div class="mt-3 flex flex-wrap gap-2">
                                <span v-if="item.categoryName" class="text-sm bg-gray-100 text-gray-700 px-3 py-1 rounded-full">
                                    {{ item.categoryName }}
                                </span>
                                <span
                                    v-for="tag in item.tags"
                                    :key="tag.id"
                                    class="text-sm bg-gray-100 text-gray-700 px-3 py-1 rounded-full"
                                >
                                    {{ tag.name }}
                                </span>
                            </div>
                        </div>
                    </div>

                    <!-- 加载更多 -->
                    <div v-if="!loadingResults && !searchError && searchResults.records.length < searchResults.total">
                        <div class="text-center py-6">
                            <button
                                @click="loadMoreResults"
                                class="text-red-500 px-6 py-2 border border-red-500 rounded-full hover:bg-red-50 transition-colors"
                                :disabled="loadingMore"
                            >
                                <span v-if="!loadingMore">加载更多</span>
                                <span v-if="loadingMore">
                                    <i class="iconfont icon-jiazai animate-spin mr-1"></i> 加载中...
                                </span>
                            </button>
                        </div>
                    </div>

                    <!-- 无结果提示 -->
                    <div v-if="!loadingResults && !searchError && searchResults.total === 0" class="bg-white rounded-lg shadow-sm p-12 text-center">
                        <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <i class="iconfont icon-kongshuju text-gray-400 text-3xl"></i>
                        </div>
                        <p class="text-gray-500">没有找到相关结果</p>
                    </div>
                </div>
            </div>
        </main>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useRoute } from 'vue-router'
import axios from "@/api/index.js";
import { showToast } from "@/utils/toast.js";
import { useStore } from "vuex";
import NavBar from "@/components/NavBar.vue";
import { ENV } from '@/config/env'

// 路由相关
const router = useRouter()
const route = useRoute()
const store = useStore()

// 状态管理
const keyword = ref('')
const searchResults = ref({ total: 0, records: [], current: 1, size: 10, pages: 0 })
const searching = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const loadingMore = ref(false)
const loadingResults = ref(false)
const searchError = ref('')
const currentType = ref('quote') // 搜索类型：all, quote, user, tag
const followLoading = ref({})

// 初始化
onMounted(() => {
    // 如果路由中有关键词参数，则自动执行搜索
    if (route.query.keyword) {
        keyword.value = route.query.keyword
        // 如果有类型参数则使用，否则默认quote
        currentType.value = route.query.type || 'quote'
        performSearch()
    }
})

// 执行搜索
const performSearch = async () => {
    const searchWord = keyword.value.trim()
    if (!searchWord) return

    // 重置状态
    searchError.value = ''
    loadingResults.value = true
    searching.value = true
    currentPage.value = 1

    try {
        // 更新路由
        await router.push({
            path: route.path,
            query: { ...route.query, keyword: searchWord, type: currentType.value }
        })

        // 调用搜索接口
        await fetchSearchResults(searchWord, currentPage.value)
    } catch (error) {
        console.error('Search error:', error)
        searchError.value = error.message || '搜索失败，请稍后重试'
        searching.value = false
    } finally {
        loadingResults.value = false
    }
}

// 重试搜索
const retrySearch = () => {
    if (keyword.value.trim()) {
        performSearch()
    }
}

// 改变搜索类型
const changeType = (type) => {
    if (currentType.value === type) return

    currentType.value = type
    performSearch()
}

// 获取搜索结果 - 适配后端接口
const fetchSearchResults = async (keyword, page) => {
    try {
        // 调用后端API
        const response = await axios.get(`/search/results`, {
            params: {
                keyword,
                page,
                size: pageSize.value,
                type: currentType.value
            }
        })

        const result = response.data
        // 检查接口返回状态
        if (result.code !== 200) {
            throw new Error(result.message || '搜索失败')
        }

        // 更新搜索结果
        if (page === 1) {
            searchResults.value = result.data
        } else {
            // 加载更多时合并记录
            searchResults.value.records = [...searchResults.value.records, ...result.data.records]
        }
    } catch (error) {
        console.error('Error fetching search results:', error)
        throw error
    } finally {
        loadingMore.value = false
        loadingResults.value = false
    }
}

// 加载更多结果
const loadMoreResults = async () => {
    if (loadingMore.value || loadingResults.value) return

    // 检查是否还有更多页
    if (currentPage.value >= searchResults.value.pages) return

    loadingMore.value = true
    currentPage.value += 1
    await fetchSearchResults(keyword.value, currentPage.value)
}

// 切换关注状态
const toggleFollow = async (quote) => {
    if (!store.state.user) {
        showToast('请先登录')
        return router.push('/login')
    }

    const targetUserId = quote.createdId
    followLoading.value = { ...followLoading.value, [targetUserId]: true }
    try {
        const wasFollowing = quote.follow
        quote.follow = !wasFollowing
        searchResults.value.records.forEach(item => {
            if (item.createdId === targetUserId) item.follow = !wasFollowing
        })
        let response
        if (wasFollowing) {
            response = await axios.post(`/user/relations/unfollow?targetUserId=${Number(targetUserId)}`)
        } else {
            response = await axios.post(`/user/relations/follow?targetUserId=${Number(targetUserId)}`)
        }
        if (response.data.code !== 200) {
            quote.follow = wasFollowing
            searchResults.value.records.forEach(item => {
                if (item.createdId === targetUserId) item.follow = wasFollowing
            })
            showToast(response.data.message || '操作失败')
        } else {
            showToast(quote.follow ? '关注成功' : '已取消关注')
        }
    } catch (error) {
        console.error('关注操作失败:', error)
        quote.follow = !quote.follow
        searchResults.value.records.forEach(item => {
            if (item.createdId === targetUserId) item.follow = !item.follow
        })
        showToast(error.response?.data?.message || '操作失败，请重试')
    } finally {
        followLoading.value = { ...followLoading.value, [targetUserId]: false }
    }
}

// 格式化时间
const formatTime = (timeString) => {
    if (!timeString) return ''

    const date = new Date(timeString)
    const now = new Date()
    const diffMs = now - date
    const diffMinutes = Math.floor(diffMs / (1000 * 60))
    const diffHours = Math.floor(diffMinutes / 60)
    const diffDays = Math.floor(diffHours / 24)

    if (diffMinutes < 60) {
        return `${diffMinutes}分钟前`
    } else if (diffHours < 24) {
        return `${diffHours}小时前`
    } else if (diffDays < 30) {
        return `${diffDays}天前`
    } else {
        return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`
    }
}
</script>

<style scoped>
/* 基础动画样式 */
@keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}

.animate-spin {
    animation: spin 1s linear infinite;
}

/* 滚动条样式优化 */
::-webkit-scrollbar {
    width: 8px;
    height: 8px;
}

::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 4px;
}

::-webkit-scrollbar-thumb {
    background: #c1c1c1;
    border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
    background: #a8a8a8;
}
</style>