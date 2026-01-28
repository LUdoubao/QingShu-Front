<template>
    <NavBar />
    <!-- 主容器：采用页面自然滚动布局 -->
    <div class="min-h-screen flex flex-col">
        <!-- 内容容器：居中布局，不设置固定高度 -->
        <div class="container mx-auto px-1.5 py-6 flex-1">
            <!-- 主内容区：保持网格布局 -->
            <div class="grid grid-cols-1 lg:grid-cols-4 gap-6 pt-12">
                <!-- 筛选侧边栏：复用通用组件 -->
                <FilterSidebar
                    :filtered-tags="filteredTags"
                    :selected-tags="selectedTags"
                    :all-tags="tags"
                    :is-mobile="isMobile"
                    @toggleTag="handleToggleTag"
                    @removeTag="handleRemoveTag"
                    @filterTags="handleFilterTags"
                />

                <!-- 引文列表区：页面滚动加载核心区域 -->
                <div class="lg:col-span-2">
                    <!-- 通用加载状态 -->
                    <LoadingState v-if="loading" />

                    <!-- 通用空状态 -->
                    <EmptyState
                        v-else-if="quotes.length === 0"
                        title="未找到匹配的引文"
                        desc="请尝试其他分类或标签筛选条件"
                        btn-text="重置筛选条件"
                        @btnClick="resetFilters"
                    />

                    <!-- 引文列表：自然流布局，随页面滚动 -->
                    <div v-else class="space-y-1">
                        <!-- 引文卡片：复用通用组件 -->
                        <QuoteCard
                            v-for="quote in quotes"
                            :key="quote.id"
                            :quote="quote"
                            :follow-loading="followLoading"
                            :folder-loading="folderLoading"
                            @like="handleLike"
                            @favorite="handleFavorite"
                            @follow="handleFollow"
                            @viewDetail="viewQuoteDetail"
                            @showRelatedByTopic="showRelatedByTopic"
                        />

                        <!-- 通用加载更多 -->
                        <LoadMore v-if="isLoadingMore" />

                        <!-- 通用到底提示 -->
                        <NoMore v-if="pageNo >= totalPages && totalQuotes > 0" />
                    </div>
                </div>
            </div>
        </div>

        <!-- 底部间距：避免内容被底部导航遮挡 -->
        <div v-if="isMobile" class="mobile-bottom-gap"></div>
    </div>

    <!-- 移动端底部导航：固定定位 -->
    <MobileBottomNav />
    <!-- 收藏组件 - 适配重构后的组件 -->
    <FavoritePanel
        :triggerFavorite="showFavoritePanel"
        :currentItem="selectedQuote"
        :favoriteFolders="favoriteFolders"
        :successAddToFolder="successAddToFolder"
        @close="closeFavoritePanel"
        @addToFolder="handleAddToFolder"
        @createFolder="handleCreateFolder"
        @goToFavorites="goToFavorites"
        @updateTriggerFavorite="resetShowFavoritePanel"
    />
    <!-- 提示窗口 -->
    <Tips />
</template>

<script setup>
import { computed, nextTick, onMounted, onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { showToast } from '@/utils/toast'
import { debounce, checkScreenSize } from '@/utils/common'
import '@/styles/quote.scss'
// 布局组件
import NavBar from '@/components/NavBar.vue'
import MobileBottomNav from '@/components/MobileBottomNav.vue'
// 通用基础组件
import LoadingState from '@/components/common/LoadingState.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadMore from '@/components/common/LoadMore.vue'
import NoMore from '@/components/common/NoMore.vue'
// 引文业务组件
import FilterSidebar from '@/components/quote/FilterSidebar.vue'
import QuoteCard from '@/components/quote/QuoteCard.vue'
// 收藏组件
import FavoritePanel from '@/components/FavoritePanel.vue'
import Tips from '@/components/Tips.vue'

// 可复用Hooks
import { useInfiniteScroll } from '@/composables/useInfiniteScroll'
import { useQuoteFilter } from '@/composables/useQuoteFilter'
import { useQuoteInteract } from '@/composables/useQuoteInteract'

// API请求
import * as quoteApi from '@/api/quote'
import * as favoriteApi from '@/api/favorite'
import * as userApi from '@/api/user'

// 全局实例
const router = useRouter()
const store = useStore()
const { beforeLike, beforeFavorite, beforeFollow } = useQuoteInteract()

// 屏幕状态
const isMobile = ref(false)
let resizeListener = null

// 分页核心状态
const loading = ref(true)
const isLoadingMore = ref(false)
const pageNo = ref(1)
const pageSize = ref(10)
const totalQuotes = ref(0)
const quotes = ref([])
const tags = ref([])
const categories = ref([])

// 筛选逻辑（复用Hooks）
const {
    selectedCategoryId,
    selectedTags,
    categorySearch,
    tagSearch,
    resetFilters,
    refreshQuotes
} = useQuoteFilter({
    onRefresh: () => fetchQuotes()
})

// 收藏相关状态
const showFavoritePanel = ref(false)
const selectedQuote = ref(null)
const favoriteFolders = ref([])
const folderLoading = ref(false)
const defaultFolderId = ref('')
const successAddToFolder = ref(false)
const followLoading = ref({})

// 计算属性
const filteredTags = computed(() => {
    return tags.value.filter(tag =>
        tag.name.toLowerCase().includes(tagSearch.value.toLowerCase())
    )
})
const totalPages = computed(() => {
    return Math.ceil(totalQuotes.value / pageSize.value)
})

// 无限滚动（复用Hooks）
useInfiniteScroll({
    triggerDistance: 200,
    onLoad: async () => {
        if (pageNo.value >= totalPages.value) return
        isLoadingMore.value = true
        pageNo.value += 1
        await fetchQuotes(true)
        isLoadingMore.value = false
    }
})

// ********** 核心业务方法 **********
// 获取引文列表（初始加载/加载更多）
const fetchQuotes = async (isLoadMore = false) => {
    try {
        const requestData = {
            page: pageNo.value,
            size: pageSize.value
        }
        if (selectedCategoryId.value) requestData.categoryId = selectedCategoryId.value
        if (selectedTags.value.size > 0) requestData.tagIds = Array.from(selectedTags.value)

        const res = await quoteApi.getQuotePage(requestData)
        if (res.data.code === 200) {
            const newQuotes = res.data.data.records.map(item => ({
                ...item,
                isLiked: false,
                likeCount: 0,
                isFavorited: false,
                favoriteCount: 0,
                tags: Array.isArray(item.tags) ? item.tags : Object.values(item.tags || {}),
                topics: item.topic ? Array.of(item.topic) : null,
                justLiked: false
            }))

            // 处理数据拼接（去重）
            if (isLoadMore) {
                const existingIds = new Set(quotes.value.map(q => q.id))
                quotes.value = quotes.value.concat(newQuotes.filter(q => !existingIds.has(q.id)))
            } else {
                quotes.value = newQuotes
            }

            totalQuotes.value = res.data.data.total
            // 并行获取状态数据
            await Promise.all([
                fetchLikeStatus(),
                fetchFavoriteStatus(),
                fetchFavoriteCounts()
            ])
        }
    } catch (error) {
        console.error('加载引文失败:', error)
        if (isLoadMore) pageNo.value = Math.max(1, pageNo.value - 1)
        showToast('数据加载失败，请稍后重试')
    } finally {
        loading.value = false
        isLoadingMore.value = false
    }
}

// 获取点赞状态
const fetchLikeStatus = async () => {
    try {
        const contentIds = quotes.value.map(q => q.id)
        if (contentIds.length === 0) return
        const res = await quoteApi.getLikeStatus({
            userId: store.state.user?.id,
            entities: contentIds.map(id => ({ entityType: 0, entityId: String(id) }))
        })
        if (res.data.code === 200) {
            const statusMap = new Map(
                res.data.data.results.map(item => [item.entityId, { liked: item.liked, count: item.count }])
            )
            quotes.value = quotes.value.map(quote => ({
                ...quote,
                isLiked: statusMap.get(String(quote.id))?.liked || false,
                likeCount: statusMap.get(String(quote.id))?.count || 0
            }))
        }
    } catch (error) {
        console.error('获取点赞状态失败:', error)
    }
}

// 获取收藏状态
const fetchFavoriteStatus = async () => {
    try {
        if (!store.state.user) return
        const contentIds = quotes.value.map(q => q.id)
        if (contentIds.length === 0) return
        const res = await favoriteApi.getFavoriteStatus(store.state.user.id, contentIds)
        if (res.data.code === 200) {
            const statusMap = new Map(
                Object.entries(res.data.data).map(([quoteId, favorited]) => [Number(quoteId), Boolean(favorited)])
            )
            quotes.value = quotes.value.map(quote => ({
                ...quote,
                isFavorited: statusMap.get(quote.id) || false
            }))
        }
    } catch (error) {
        console.error('获取收藏状态失败:', error)
    }
}

// 获取收藏数量
const fetchFavoriteCounts = async () => {
    try {
        const quoteIds = quotes.value.map(q => q.id)
        if (quoteIds.length === 0) return
        const res = await quoteApi.getFavoriteCount(quoteIds)
        if (res.data.code === 200) {
            const countsMap = new Map(
                Object.entries(res.data.data).map(([quoteId, count]) => [Number(quoteId), Number(count)])
            )
            quotes.value = quotes.value.map(quote => ({
                ...quote,
                favoriteCount: countsMap.get(quote.id) || 0
            }))
        }
    } catch (error) {
        console.error('获取收藏数量失败:', error)
    }
}

// 获取收藏夹列表
const fetchFavoriteFolders = async () => {
    folderLoading.value = true
    try {
        if (!store.state.user) return
        const res = await favoriteApi.getFavoriteFolders(store.state.user.id, 0)
        if (res.data.code === 200) {
            const data = res.data.data
            const defaultFolder = data.find(f => f.isDefault === 1)
            if (defaultFolder) defaultFolderId.value = defaultFolder.id
            favoriteFolders.value = data.filter(f => f.isDefault !== 1)
        }
    } catch (error) {
        console.error('获取收藏夹失败:', error)
        showToast('获取收藏夹失败')
    } finally {
        folderLoading.value = false
    }
}

// ********** 事件处理方法 **********
// 筛选标签事件
const handleToggleTag = (tagId) => {
    selectedTags.value.has(tagId) ? selectedTags.value.delete(tagId) : selectedTags.value.add(tagId)
    pageNo.value = 1
    refreshQuotes()
}
const handleRemoveTag = (tagId) => {
    selectedTags.value.delete(tagId)
    pageNo.value = 1
    refreshQuotes()
}
const handleFilterTags = debounce(async (searchText) => {
    const res = await quoteApi.getTagList(searchText)
    if (res.data.code === 200) tags.value = res.data.data
}, 500)

// 引文互动事件
const handleLike = async (quote) => {
    if (!beforeLike()) return
    const wasLiked = quote.isLiked
    quote.justLiked = !wasLiked
    try {
        quote.isLiked = !wasLiked
        const res = await quoteApi.toggleLike({
            userId: quote.createdId,
            operatorUserId: store.state.user.id,
            entityType: 0,
            entityId: String(quote.id),
            content: quote.content
        })
        if (res.data.code === 200) {
            quote.likeCount = res.data.data.currentCount
        } else {
            quote.isLiked = wasLiked
            showToast(res.data.message || '点赞失败')
        }
    } catch (error) {
        quote.isLiked = wasLiked
        console.error('点赞失败:', error)
        showToast('点赞失败，请重试')
    }
}

const handleFavorite = async (quote) => {
    if (!beforeFavorite()) return
    if (quote.isFavorited) {
        await cancelFavorite(quote)
    } else {
        await fetchFavoriteFolders()
        await handleAddToFolder(quote, defaultFolderId.value, true)
    }
}

const handleFollow = async (quote) => {
    if (!beforeFollow()) return
    const targetUserId = quote.createdId
    followLoading.value = { ...followLoading.value, [targetUserId]: true }
    try {
        const wasFollowing = quote.follow
        quote.follow = !wasFollowing
        // 批量更新同作者的关注状态
        quotes.value.forEach(item => {
            if (item.createdId === targetUserId) item.follow = !wasFollowing
        })
        const res = wasFollowing
            ? await userApi.unfollowUser(targetUserId)
            : await userApi.followUser(targetUserId)
        if (res.data.code !== 200) {
            quote.follow = wasFollowing
            quotes.value.forEach(item => {
                if (item.createdId === targetUserId) item.follow = wasFollowing
            })
            showToast(res.data.message || '操作失败')
        } else {
            showToast(quote.follow ? '关注成功' : '取消关注成功')
        }
    } catch (error) {
        quote.follow = !quote.follow
        quotes.value.forEach(item => {
            if (item.createdId === targetUserId) item.follow = !item.follow
        })
        console.error('关注失败:', error)
        showToast('操作失败，请重试')
    } finally {
        followLoading.value = { ...followLoading.value, [targetUserId]: false }
    }
}

// 收藏相关事件
const cancelFavorite = async (quote) => {
    try {
        const res = await favoriteApi.cancelFavorite({
            userId: Number(store.state.user.id),
            quoteId: quote.id
        })
        if (res.data.code === 200) {
            quote.isFavorited = false
            quote.favoriteCount = Math.max(0, quote.favoriteCount - 1)
            showToast('已取消收藏')
        } else {
            showToast(res.data.message || '取消收藏失败')
        }
    } catch (error) {
        console.error('取消收藏失败:', error)
        showToast('取消收藏失败，请重试')
    } finally {
        showFavoritePanel.value = false
    }
}

const handleAddToFolder = async (quote, folderId, isDefault = false) => {
    try {
        if (isDefault) {
            quote.isFavorited = true
            quote.favoriteCount += 1
            showFavoritePanel.value = true
        }
        const res = await favoriteApi.addFavorite({
            userId: Number(store.state.user.id),
            type: 0,
            folderId,
            quoteId: quote.id
        })
        if (res.data.code === 200) {
            selectedQuote.value = quote
        } else {
            if (isDefault) {
                quote.isFavorited = false
                quote.favoriteCount -= 1
            }
            showToast(res.data.message || '收藏失败')
        }
    } catch (error) {
        if (isDefault) {
            quote.isFavorited = false
            quote.favoriteCount -= 1
        }
        console.error('收藏失败:', error)
        showToast('收藏失败，请重试')
    }
}

const handleCreateFolder = async (quote, folderName) => {
    folderLoading.value = true
    try {
        const res = await favoriteApi.createFavoriteFolder({
            userId: Number(store.state.user.id),
            folderName
        })
        if (res.data.code === 200) {
            await handleAddToFolder(quote, res.data.data.id)
            successAddToFolder.value = true
            await fetchFavoriteFolders()
        } else {
            showToast(res.data.message || '创建收藏夹失败')
        }
    } catch (error) {
        console.error('创建收藏夹失败:', error)
        showToast('创建收藏夹失败，请重试')
    } finally {
        folderLoading.value = false
    }
}

// 其他页面跳转事件
const viewQuoteDetail = (quoteId) => {
    router.push(`/quotes/${quoteId}`)
}

const showRelatedByTopic = (topicId) => {
    router.push({ path: '/topicDetail', query: { topicId } })
}

const goToFavorites = (folderId) => {
    router.push(`/folder/manage/${folderId}`)
}

const closeFavoritePanel = () => {
    showFavoritePanel.value = false
}

const resetShowFavoritePanel = () => {
    showFavoritePanel.value = false
}

// ********** 生命周期 **********
onMounted(async () => {
    // 初始化屏幕状态
    const screenState = checkScreenSize()
    isMobile.value = screenState.isMobile
    // 监听窗口大小变化
    resizeListener = debounce(() => {
        const state = checkScreenSize()
        isMobile.value = state.isMobile
    }, 300)
    window.addEventListener('resize', resizeListener)

    // 初始化数据
    await Promise.all([
        fetchQuotes(),
        quoteApi.getCategoryList().then(res => {
            if (res.data.code === 200) categories.value = res.data.data
        }),
        quoteApi.getTagList().then(res => {
            if (res.data.code === 200) tags.value = res.data.data
        }),
        fetchFavoriteFolders()
    ])

    // 确保DOM渲染完成
    await nextTick()
})

onBeforeUnmount(() => {
    // 移除窗口大小监听
    if (resizeListener) window.removeEventListener('resize', resizeListener)
})
</script>

<style scoped>
/* 仅保留页面专属样式，通用样式已提取到全局/业务样式文件 */
</style>