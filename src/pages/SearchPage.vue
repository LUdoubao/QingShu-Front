<template>
    <div class="min-h-screen bg-gray-50">
        <!-- 顶部固定搜索栏 -->
        <header class="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm">
            <div class="flex items-center px-4 h-11">
                <!-- 返回按钮 -->
                <button @click="goBack" class="w-8 h-8 flex items-center justify-center">
                    <i class="iconfont icon-fanhui1 text-gray-900 text-xl"></i>
                </button>

                <!-- 搜索输入框 -->
                <div class="flex-1 mx-3 relative">
                    <input
                        v-model="keyword"
                        type="text"
                        placeholder="请输入搜索内容"
                        class="w-full h-11 bg-gray-100 rounded-full pl-10 pr-4 text-sm focus:outline-none"
                        @focus="showSearchPanel = true"
                        @input="handleInput"
                        @keydown.enter="performSearch"
                    >
                    <i class="iconfont icon-sousuo absolute left-3 top-1/2 -translate-y-1/2 text-gray-900"></i>

                    <!-- 清除按钮 -->
                    <button
                        v-if="keyword"
                        @click="clearKeyword"
                        class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-900"
                    >
                        <i class="iconfont icon-guanbi"></i>
                    </button>
                </div>

                <!-- 搜索按钮 -->
                <button
                    @click="performSearch"
                    class="text-red-500 font-medium text-base px-2"
                >
                    搜索
                </button>
            </div>

            <!-- 搜索类型选择器 -->
            <div v-if="searching" class="bg-white border-t border-gray-100 px-4">
                <div class="flex overflow-x-auto py-2 space-x-4 no-scrollbar">
                    <button
                        @click="changeType('quote')"
                        :class="currentType === 'quote' ? 'text-red-500 font-medium' : 'text-gray-500'"
                        class="whitespace-nowrap pb-1"
                    >
                        文案
                    </button>

<!--                    <button-->
<!--                        @click="changeType('tag')"-->
<!--                        :class="currentType === 'tag' ? 'text-red-500 font-medium' : 'text-gray-500'"-->
<!--                        class="whitespace-nowrap pb-1"-->
<!--                    >-->
<!--                        标签-->
<!--                    </button>-->
                </div>
            </div>
        </header>

        <!-- 主内容区 -->
        <main class="pt-11 md:pt-22 pb-4">
            <!-- 搜索历史区 -->
            <div v-if="showSearchPanel && !searching && !hasSuggestions" class="p-4">
                <div class="flex justify-between items-center mb-4">
                    <h2 class="text-base font-bold text-gray-900">搜索历史</h2>

                    <!-- 一键删除按钮 -->
                    <button
                        @click="showClearHistoryConfirm = true"
                        class="text-red-500 text-sm flex items-center"
                    >
                        <i class="fa fa-trash-o mr-1"></i>
                        一键删除
                    </button>
                </div>

                <!-- 历史记录列表 -->
                <div v-if="searchHistory.length > 0" class="grid grid-cols-2 gap-2 px-2">
                    <div
                        v-for="(item, index) in searchHistory"
                        :key="index"
                        @click="searchWithKeyword(item.keyword)"
                        class="h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm text-gray-900 cursor-pointer"
                        :title="item.keyword"
                    >
                        {{ item.keyword }}
                    </div>
                </div>

                <!-- 无历史记录提示 -->
                <div v-else class="text-center py-8">
                    <p class="text-gray-400 text-sm">暂无搜索历史</p>
                </div>
            </div>

            <!-- 搜索建议区 -->
            <div v-if="showSearchPanel && hasSuggestions && !searching" class="bg-white">
                <div
                    v-for="(item, index) in suggestions"
                    :key="index"
                    class="border-b border-gray-100 last:border-0"
                >
                    <button
                        @click="searchWithKeyword(item.content)"
                        class="w-full flex items-center justify-between p-4"
                    >
                        <div class="flex items-center">
                            <!-- 类型标签 -->
                            <span
                                class="text-xs px-2 py-1 rounded mr-3"
                                :class="getTagClass(item.type)"
                            >
                            {{ item.typeText }}
                          </span>

                            <!-- 建议内容（带高亮） -->
                            <span class="text-sm text-gray-900 flex-1">
                                <span
                                    v-for="(part, i) in item.highlightedContent"
                                    :key="i"
                                    :class="part.highlight ? 'text-red-500' : ''"
                                >
                                  {{ part.text }}
                                </span>
                            </span>
                        </div>

                        <!-- 右侧图标 -->
                        <div class="flex items-center text-gray-400">
                            <i class="fa fa-search mr-3"></i>
                            <i class="fa fa-angle-right"></i>
                        </div>
                    </button>
                </div>
            </div>

            <!-- 搜索结果区 -->
            <div v-if="searching" class="p-4">
                <!-- 加载状态 -->
                <div v-if="loadingResults" class="text-center py-10">
                    <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
                    <p class="text-gray-500 text-sm mt-2">搜索中...</p>
                </div>

                <!-- 错误提示 -->
                <div v-if="searchError" class="text-center py-10">
                    <p class="text-red-500 text-sm">{{ searchError }}</p>
                    <button
                        @click="retrySearch"
                        class="text-red-500 text-sm mt-2"
                    >
                        重试
                    </button>
                </div>

                <!-- 结果统计 -->
                <div v-if="!loadingResults && !searchError" class="text-sm text-gray-500 mb-4">
                    找到 {{ searchResults.total }} 个结果
                </div>

                <!-- 结果列表 -->
                <div v-if="!loadingResults && !searchError && searchResults.records.length">
                    <div
                        v-for="(item, index) in searchResults.records"
                        :key="item.id"
                        class="bg-white rounded-lg shadow-sm mb-4 p-4 transform transition-all duration-200 hover:shadow-md"
                    >
                        <!-- 用户信息 -->
                        <div class="flex items-start">
                            <img
                                :src="item.userInfo?.avatarUrl ||`${ENV.API_FRONT}` + '/api/public/oss/files?fileKey=k2025-26i1q0Ga5wwxHKUkRW23xmb62PZgdFUl57v6O'"
                                alt="用户头像"
                                class="w-10 h-10 rounded-full mr-3 object-cover"
                            >

                            <div class="flex-1">
                                <h3 class="font-medium text-gray-900 text-base">{{ item.userInfo?.nickname || '未知用户' }}</h3>
                                <p class="text-xs text-gray-500 mt-1">
                                    {{ formatTime(item.createdTime) }}
                                </p>
                            </div>

                            <!-- 关注按钮 -->
                            <button
                                v-if="store.state.user && store.state.user.id !== item.createdId"
                                class="text-xs px-2.5 py-1 rounded-full transition-all text-white font-medium"
                                :class="item.follow
                                            ? 'bg-gray-400 hover:bg-gray-500'
                                            : 'bg-amber-500 hover:bg-amber-600'"
                                @click.stop="toggleFollow(item)"
                                :disabled="followLoading[item.createdId]"
                            >
                                        <span v-if="followLoading[item.createdId]">
                                            <i class="iconfont icon-jiazai animate-spin mr-0.5 text-xs"></i>
                                        </span>
                                <span v-else>{{ item.follow ? '已关注' : '关注' }}</span>
                            </button>
                        </div>

                        <!-- 文案内容 -->
                        <div v-if="item.content" class="mt-3 text-sm text-gray-900 leading-relaxed whitespace-pre-line">
                            {{ item.content }}
                        </div>

                        <!-- 来源信息（如果有） -->
                        <div v-if="item.author || item.source" class="mt-2 text-xs text-gray-500 italic">
                            <span v-if="item.author">作者：{{ item.author }}</span>
                            <span v-if="item.author && item.source"> | </span>
                            <span v-if="item.source">来源：{{ item.source }}</span>
                        </div>

                        <!-- 标签和分类 -->
                        <div class="mt-2 flex flex-wrap gap-2">
                            <span v-if="item.categoryName" class="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                                {{ item.categoryName }}
                            </span>
                            <span
                                v-for="tag in item.tags"
                                :key="tag.id"
                                class="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded"
                            >
                                {{ tag.name }}
                            </span>
                        </div>

                        <!-- 操作按钮 -->
                    </div>
                </div>

                <!-- 加载更多 -->
                <div v-if="!loadingResults && !searchError && searchResults.records.length < searchResults.total">
                    <div class="text-center py-4">
                        <button
                            @click="loadMoreResults"
                            class="text-sm text-red-500"
                            :disabled="loadingMore"
                        >
                            <span v-if="!loadingMore">加载更多</span>
                            <span v-if="loadingMore">加载中...</span>
                        </button>
                    </div>
                </div>

                <!-- 无结果提示 -->
                <div v-if="!loadingResults && !searchError && searchResults.total === 0" class="text-center py-12">
                    <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i class="iconfont icon-kongshuju text-gray-400 text-2xl"></i>
                    </div>
                    <p class="text-gray-500 text-sm">没有找到相关结果</p>
                </div>
            </div>
        </main>

        <!-- 清空历史确认弹窗 -->
        <div v-if="showClearHistoryConfirm" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div class="bg-white rounded-lg w-full max-w-xs transform transition-all duration-300 scale-100">
                <div class="p-6 text-center">
                    <p class="text-gray-900 text-base">确定清空所有搜索历史？</p>
                </div>

                <div class="flex border-t border-gray-100">
                    <button
                        @click="showClearHistoryConfirm = false"
                        class="flex-1 py-3 text-gray-900 text-base hover:bg-gray-50 transition-colors"
                    >
                        取消
                    </button>

                    <button
                        @click="clearSearchHistory"
                        class="flex-1 py-3 text-red-500 text-base border-l border-gray-100 hover:bg-gray-50 transition-colors"
                    >
                        确定
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useRoute } from 'vue-router'
import axios from "@/api/index.js";
import {showToast} from "@/utils/toast.js";
import {useStore} from "vuex";
import { ENV } from '@/config/env'

// 路由相关
const router = useRouter()
const route = useRoute()
const store = useStore()
// 状态管理
const keyword = ref('')
const searchHistory = ref([])
const suggestions = ref([])
const searchResults = ref({ total: 0, records: [], current: 1, size: 10, pages: 0 })
const showSearchPanel = ref(true)
const searching = ref(false)
const showClearHistoryConfirm = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const debounceTimer = ref(null)
const loadingMore = ref(false)
const loadingResults = ref(false)
const searchError = ref('')
const currentType = ref('quote') // 搜索类型：all, quote, user, tag
// 计算属性
const hasSuggestions = computed(() => suggestions.value.length > 0)
const followLoading = ref({})

// 初始化
onMounted(() => {
    // 从本地存储加载搜索历史
    const savedHistory = localStorage.getItem('searchHistory')
    if (savedHistory) {
        try {
            searchHistory.value = JSON.parse(savedHistory)
        } catch (e) {
            console.error('Failed to parse search history', e)
            localStorage.removeItem('searchHistory')
        }
    } else if (route.query.keyword) {
        keyword.value = route.query.keyword
        // 如果有类型参数则使用，否则默认all
        currentType.value = route.query.type || 'quote'
        performSearch()
    } else {
        // 从接口获取搜索历史
        getSearchHistory()
    }

    // 自动聚焦搜索框
    setTimeout(() => {
        const input = document.querySelector('input[placeholder="请输入搜索内容"]')
        input?.focus()
    }, 100)
})
const getSearchHistory = async () => {
    try {
        const response = await axios.get('/search/history')
        if (response.data.code === 200) {
            searchHistory.value = response.data.data
            console.log('获取搜索历史成功', response.data.data)
        } else {
            showToast('获取搜索历史失败')
        }
    } catch (error) {
        console.error('获取搜索历史失败:', error)
        showToast('获取搜索历史失败')
    }
}
// 返回上一页
const goBack = () => {
    router.push('/quotes')
}

// 处理输入事件（带防抖）
const handleInput = (e) => {
    // 清除之前的定时器
    if (debounceTimer.value) {
        clearTimeout(debounceTimer.value)
    }

    // 设置新的定时器（300ms防抖）
    debounceTimer.value = setTimeout(() => {
        const value = e.target.value.trim()
        if (value) {
            // fetchSuggestions(value)
        } else {
            suggestions.value = []
        }
    }, 300)
}

// 清除关键词
const clearKeyword = () => {
    keyword.value = ''
    suggestions.value = []
    // 清除防抖定时器
    if (debounceTimer.value) {
        clearTimeout(debounceTimer.value)
    }
}

// 获取搜索建议
const fetchSuggestions = async (keyword) => {
    try {
        // 模拟API请求延迟
        await new Promise(resolve => setTimeout(resolve, 100))

        // 模拟返回数据
        const mockData = {
            code: 200,
            data: {
                user: [
                    { id: 1, nickname: `用户${keyword}` },
                    { id: 2, nickname: `创作者${keyword}` },
                    { id: 3, nickname: `${keyword}达人` }
                ],
                quote: [
                    { id: 101, content: `这是包含${keyword}的文案内容，非常精彩` },
                    { id: 102, content: `${keyword}相关的示例引文，值得一读` },
                    { id: 103, content: `关于${keyword}的经典句子，广为流传` }
                ],
                tag: [
                    { id: 201, name: `${keyword}标签` },
                    { id: 202, name: `热门${keyword}` },
                    { id: 203, name: `精选${keyword}` }
                ],
                category: [
                    { id: 301, name: `${keyword}分类` },
                    { id: 302, name: `${keyword}合集` }
                ]
            }
        }

        // 处理建议数据，添加高亮和类型信息
        const processedSuggestions = []

        // 处理用户建议
        mockData.data.user.forEach(item => {
            processedSuggestions.push({
                type: 'user',
                typeText: '用户',
                content: item.nickname,
                highlightedContent: getHighlightedParts(item.nickname, keyword)
            })
        })

        // 处理文案建议
        mockData.data.quote.forEach(item => {
            processedSuggestions.push({
                type: 'quote',
                typeText: '文案',
                content: item.content,
                highlightedContent: getHighlightedParts(item.content, keyword)
            })
        })

        // 处理标签建议
        mockData.data.tag.forEach(item => {
            processedSuggestions.push({
                type: 'tag',
                typeText: '标签',
                content: item.name,
                highlightedContent: getHighlightedParts(item.name, keyword)
            })
        })

        // 处理分类建议
        mockData.data.category.forEach(item => {
            processedSuggestions.push({
                type: 'category',
                typeText: '分类',
                content: item.name,
                highlightedContent: getHighlightedParts(item.name, keyword)
            })
        })

        // 限制最多10条建议
        suggestions.value = processedSuggestions.slice(0, 10)
    } catch (error) {
        console.error('Error fetching suggestions:', error)
    }
}

// 获取带高亮的文本片段
const getHighlightedParts = (text, keyword) => {
    if (!keyword) return [{ text, highlight: false }]

    const parts = []
    let remainingText = text
    let index = remainingText.indexOf(keyword)

    while (index !== -1) {
        // 关键词前的部分
        if (index > 0) {
            parts.push({ text: remainingText.substring(0, index), highlight: false })
        }

        // 关键词部分
        parts.push({
            text: remainingText.substring(index, index + keyword.length),
            highlight: true
        })

        // 更新剩余文本，继续查找
        remainingText = remainingText.substring(index + keyword.length)
        index = remainingText.indexOf(keyword)
    }

    // 添加剩余的文本
    if (remainingText.length > 0) {
        parts.push({ text: remainingText, highlight: false })
    }

    return parts
}

// 获取标签样式类
const getTagClass = (type) => {
    const baseClasses = 'text-white'
    switch (type) {
        case 'user':
            return `${baseClasses} bg-blue-500`
        case 'quote':
            return `${baseClasses} bg-green-500`
        case 'tag':
            return `${baseClasses} bg-purple-500`
        case 'category':
            return `${baseClasses} bg-yellow-500`
        default:
            return `${baseClasses} bg-gray-500`
    }
}

// 执行搜索
const performSearch = async () => {
    const searchWord = keyword.value.trim()
    if (!searchWord) return

    // 重置状态
    searchError.value = ''
    loadingResults.value = true

    // 隐藏搜索面板，显示搜索结果
    showSearchPanel.value = false
    searching.value = true
    currentPage.value = 1

    try {
        // 更新路由
        await router.push({
            path: route.path,
            query: { ...route.query, keyword: searchWord, type: currentType.value }
        })

        // 保存搜索历史
        saveSearchHistory(searchWord)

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

// 使用指定关键词搜索
const searchWithKeyword = (keywordVal) => {
    keyword.value = keywordVal
    performSearch()
}

// 保存搜索历史
const saveSearchHistory = (keyword) => {
    // 去重 - 如果已存在则移除旧的
    const existingIndex = searchHistory.value.findIndex(
        item => item.keyword === keyword
    )

    if (existingIndex !== -1) {
        searchHistory.value.splice(existingIndex, 1)
    }

    // 添加新的搜索记录到最前面
    searchHistory.value.unshift({
        keyword,
        timestamp: new Date().getTime()
    })

    // 限制历史记录数量为20条
    if (searchHistory.value.length > 20) {
        searchHistory.value = searchHistory.value.slice(0, 20)
    }

    // 保存到本地存储
    localStorage.setItem('searchHistory', JSON.stringify(searchHistory.value))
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


        // 首次搜索时重置记录
        if (page === 1) {
            searchResults.value = result.data
            console.log(searchResults.value.records)
        } else {
            // 加载更多时合并记录
            searchResults.value.records = [...searchResults.value.records, ...result.data.records]
            console.log(searchResults.value.records)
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

// 清空搜索历史
const clearSearchHistory = async () => {
    try {
        const response = await axios.post(`/search/clear`)
        if (response.data.code === 200) {
            showToast('清空成功')
            searchHistory.value = []
            localStorage.removeItem('searchHistory')
            showClearHistoryConfirm.value = false
        } else {
            console.log('清空失败')
            showToast(response.data.message || '清空失败，请稍后重试')
        }
    } catch ( error) {
        console.error('Error clearing search history:', error)
        showToast(error.response.data.message || '清空失败，请稍后重试')
    }
}

// 切换关注状态
// 关注/取消关注
const toggleFollow = async (quote) => {
    if (!store.state.user) {
        showToast('请先登录')
        return router.push('/login')
    }

    console.log()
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
