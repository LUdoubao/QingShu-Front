<template>
    <NavBar />
    <!-- 主容器：采用页面自然滚动布局 -->
    <div class="min-h-screen flex flex-col">
        <!-- 内容容器：居中布局，不设置固定高度 -->
        <div class="container mx-auto px-1.5 py-6 flex-1">
            <!-- 主内容区：推荐列表 -->
            <div class="grid grid-cols-1 lg:grid-cols-4 gap-6 pt-12">
                <div class="lg:col-span-1"></div>
                <!-- 推荐列表区：页面滚动加载核心区域 -->
                <div class="lg:col-span-2">
                    <!-- 通用加载状态 -->
                    <LoadingState v-if="loading" />

                    <!-- 通用空状态 -->
                    <EmptyState
                        v-else-if="quotes.length === 0"
                        title="暂无推荐内容"
                        desc="系统正在为您准备个性化推荐"
                        btn-text="刷新推荐"
                        @btnClick="resetRecommendations"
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
                            @viewDetail="viewDetail"
                            @showRelatedByTopic="showRelatedByTopic"
                        />

                        <!-- 通用加载更多 -->
                        <LoadMore v-if="isLoadingMore" />

                        <!-- 通用到底提示：通过实际加载数据量判断 -->
                        <NoMore v-if="quotes.length > 0 && quotes.length % pageSize !== 0" />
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
        ref="favoriteRef"
        :triggerFavorite="showFavoritePanel"
        :currentItem="selectedQuote"
        :favoriteFolders="favoriteFolders"
        @close="closeFavoritePanel"
        @addToFolder="handleAddToFolder"
        @createFolder="handleCreateFolder"
        @goToFavorites="goToFavorites"
        @updateTriggerFavorite="resetShowFavoritePanel"
    />
</template>

<script setup>
import { computed, nextTick, onMounted, onBeforeUnmount, ref, defineOptions } from 'vue'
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
import QuoteCard from '@/components/quote/QuoteCard.vue'
// 收藏组件
import FavoritePanel from '@/components/FavoritePanel.vue'

// 可复用Hooks
import { useInfiniteScroll } from '@/composables/useInfiniteScroll'
import { useQuoteInteract } from '@/composables/useQuoteInteract'
import { useScrollPosition } from '@/composables/useScrollPosition' // 新增导入

// API请求
import * as recommendApi from '@/api/recommend'
import * as favoriteApi from '@/api/favorite'
import * as quoteApi from '@/api/quote'
import * as userApi from '@/api/user'
import { useNavigation } from '@/composables/useNavigation'
const favoriteRef = ref(null)  // 用于调用子组件方法

const { viewQuoteDetail } = useNavigation()
// 设置组件名称，用于 keep-alive 缓存
defineOptions({
    name: 'QuoteList'
})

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
const pageSize = ref(20) // 推荐接口默认 20
const totalQuotes = ref(0)
const quotes = ref([])
const hasMoreData = ref(true) // 标记是否还有更多数据

// 标记是否正在恢复数据（防止恢复过程中触发无限滚动）
const isRestoring = ref(false)

// 使用滚动位置记忆功能
const {
    checkAndPrepareRestore,
    restoreScrollPosition,
    savedState
} = useScrollPosition({
    detailRouteName: 'QuoteDetail', // 指定详情页路由名称
    delay: 500, // 延迟 500ms 确保数据渲染完成
    onBeforeSave: () => ({
        // 保存当前页码，用于恢复时加载数据
        pageNo: pageNo.value,
        totalQuotes: totalQuotes.value
    }),
    onAfterRestore: () => {
        // 恢复完成后，重新启用无限滚动
        isRestoring.value = false
    }
})

// 收藏相关状态
const showFavoritePanel = ref(false)
const selectedQuote = ref(null)
const favoriteFolders = ref([])
const folderLoading = ref(false)
const defaultFolderId = ref('')
const followLoading = ref({})

// 计算属性
const totalPages = computed(() => {
    return Math.ceil(totalQuotes.value / pageSize.value)
})

// 无限滚动（复用Hooks）- 修改触发条件
const { disableScroll } = useInfiniteScroll({
    triggerDistance: 200,
    onLoad: async () => {
        // 如果正在恢复数据，不触发加载更多
        if (isRestoring.value) return
        
        // 如果没有更多数据，直接返回
        if (!hasMoreData.value) {
            console.log('已无更多数据，停止加载')
            return
        }
        
        // 检查是否已加载完所有数据：通过上次加载的数据量判断
        const lastLoadedCount = quotes.value.length % pageSize.value
        const isLastPage = lastLoadedCount !== 0 && lastLoadedCount < pageSize.value
        
        if (isLastPage) {
            console.log('已加载到最后一页，停止加载')
            hasMoreData.value = false
            disableScroll.value = true // 禁用滚动监听
            return
        }

        isLoadingMore.value = true
        pageNo.value += 1
        try {
            const hasMore = await fetchRecommendations(true)
            isLoadingMore.value = false
            
            // 如果没有更多数据，回退页码并标记
            if (!hasMore) {
                pageNo.value = Math.max(1, pageNo.value - 1)
                hasMoreData.value = false
                disableScroll.value = true // 禁用滚动监听
            }
            
            return hasMore
        } catch (error) {
            isLoadingMore.value = false
            pageNo.value = Math.max(1, pageNo.value - 1)
            throw error
        }
    }
})

// ********** 核心业务方法 **********

// 恢复数据到指定页码（用于返回时恢复状态）
const restoreDataToPage = async (targetPage) => {
    isRestoring.value = true
    const allQuotes = []

    try {
        // 逐页加载数据直到目标页码
        for (let currentPage = 1; currentPage <= targetPage; currentPage++) {
            const requestData = {
                page: currentPage,
                pageSize: pageSize.value
            }
            if (store.state.user?.id) requestData.userId = store.state.user.id
            if (store.state.user?.username) requestData.userIdentity = store.state.user.username

            const res = await recommendApi.getRecommendHome(requestData)
            if (res.data.code === 200) {
                const newRecommendItems = res.data.data.map(item => convertRecommendToQuote(item))
                allQuotes.push(...newRecommendItems)
            }
        }

        // 更新状态
        quotes.value = allQuotes
        pageNo.value = targetPage

        // 获取互动状态
        await Promise.all([
            fetchLikeStatus(),
            fetchFavoriteStatus(),
            fetchFavoriteCounts()
        ])

    } catch (error) {
        console.error('恢复数据失败:', error)
        showToast('恢复阅读位置失败，请手动刷新')
    } finally {
        loading.value = false
    }
}

// 转换推荐数据为 QuoteCard 兼容格式
const convertRecommendToQuote = (item) => {
    return {
        id: item.contentId,
        content: item.content,
        title: item.title,
        author: item.author,
        source: item.source,
        dynasty: item.dynasty,
        poetryCategory: item.poetryCategory,
        createdId: item.userInfo?.id,
        userInfo: item.userInfo,
        tags: (item.tagVos || []).filter(t => t), // 过滤 null 值
        topics: (item.topicNameVos || []).filter(t => t), // 过滤 null 值
        original: item.original || false,
        createdTime: item.createdTime,
        isLiked: false,
        likeCount: 0,
        isFavorited: false,
        favoriteCount: 0,
        justLiked: false,
        // 推荐特有字段
        score: item.score,
        hotScore: item.hotScore,
        qualityScore: item.qualityScore,
        freshnessScore: item.freshnessScore,
        recallSource: item.recallSource
    }
}

// 获取推荐列表（初始加载/加载更多）
const fetchRecommendations = async (isLoadMore = false) => {
    try {
        const requestData = {
            page: pageNo.value,
            pageSize: pageSize.value
        }
        if (store.state.user?.id) requestData.userId = store.state.user.id
        if (store.state.user?.username) requestData.userIdentity = store.state.user.username

        const res = await recommendApi.getRecommendHome(requestData)
        if (res.data.code === 200) {
            const responseData = res.data.data
            
            // 判断返回数据结构：如果是数组直接处理，如果是对象则取 list 属性
            const newData = Array.isArray(responseData) ? responseData : (responseData.list || responseData)
            const newRecommendItems = (newData || []).map(item => convertRecommendToQuote(item))
            
            // 关键修复：如果返回数据为空，说明没有更多数据了
            if (newRecommendItems.length === 0) {
                console.log('后端返回空数据，已无更多内容')
                loading.value = false
                isLoadingMore.value = false
                hasMoreData.value = false
                return false
            }
            
            // 处理数据拼接（去重）
            if (isLoadMore) {
                const existingIds = new Set(quotes.value.map(q => q.id))
                quotes.value = quotes.value.concat(newRecommendItems.filter(q => !existingIds.has(q.id)))
            } else {
                quotes.value = newRecommendItems
            }

            // 关键修复：通过实际加载的数据量判断是否还有更多
            // 后端使用内存分页，如果返回数量等于 pageSize，说明可能还有下一页
            const hasMore = newRecommendItems.length === pageSize.value
            totalQuotes.value = responseData.total || quotes.value.length

            console.log('获取推荐列表成功，总数：', totalQuotes.value, '当前页数量：', newRecommendItems.length, '是否有更多：', hasMore)
            console.log('获取推荐列表', quotes)
            // 并行获取状态数据
            await Promise.all([
                fetchLikeStatus(),
                fetchFavoriteStatus(),
                fetchFavoriteCounts()
            ])
            
            // 返回是否有更多数据，供无限滚动使用
            return hasMore
        }
    } catch (error) {
        console.error('加载推荐失败:', error)
        if (isLoadMore) pageNo.value = Math.max(1, pageNo.value - 1)
        showToast('推荐加载失败，请稍后重试')
        throw error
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
        }
    } catch (error) {
        quote.isLiked = wasLiked
        throw error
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
            favoriteRef.value.onFolderCreated(res.data.data.id, folderName)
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
const viewDetail = (quoteId) => {
    viewQuoteDetail(quoteId, { newTab: true })  // 新标签页
}

const showRelatedByTopic = (topicId) => {
    router.push(`/topic/detail/${topicId}`)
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

// 推荐页面专属方法：重置推荐
const resetRecommendations = () => {
    pageNo.value = 1
    fetchRecommendations()
}

// ********** 生命周期 **********
onMounted(async () => {
    // 检查是否需要恢复滚动位置
    const needRestore = checkAndPrepareRestore()

    // 初始化屏幕状态
    const screenState = checkScreenSize()
    isMobile.value = screenState.isMobile

    // 监听窗口大小变化
    resizeListener = debounce(() => {
        const state = checkScreenSize()
        isMobile.value = state.isMobile
    }, 300)
    window.addEventListener('resize', resizeListener)

    // 加载基础数据（推荐页面不需要分类和标签）
    const loadBasicData = async () => {
        await fetchFavoriteFolders()
    }
    
    if (needRestore && savedState.value?.pageNo > 1) {
        // 需要恢复且页码大于 1，恢复数据到之前的状态
        await loadBasicData()
        await restoreDataToPage(savedState.value.pageNo)
        // 数据恢复完成后，恢复滚动位置
        await restoreScrollPosition()
    } else {
        // 正常初始化或只需要恢复第一页
        await Promise.all([
            fetchRecommendations(),
            loadBasicData()
        ])
    
        if (needRestore) {
            await restoreScrollPosition()
        }
    }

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