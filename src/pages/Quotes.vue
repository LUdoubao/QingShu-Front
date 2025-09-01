<template>
    <NavBar />
    <!-- 1. 主容器改为flex布局，确保上下占满屏幕（减去导航栏高度） -->
    <div class="min-h-[calc(100vh-56px)] flex flex-col">
        <div class="container bg-amber-50 mx-auto px-4 py-6 flex-1 mt-8">
            <!-- 主内容区 -->
            <div class="grid grid-cols-1 lg:grid-cols-4 gap-4">
                <!-- 筛选侧边栏：微调内边距减少占用空间 -->
                <div class="lg:col-span-1">
                    <div class="sticky top-20 space-y-4">
                        <!-- 分类筛选：减小内边距和间距 -->
                        <div class="bg-white/90 backdrop-blur-sm rounded-lg shadow-sm p-4 border border-amber-100">
                            <h3 class="text-amber-800 font-serif text-base mb-3 flex items-center">
                                <i class="iconfont icon-fenlei mr-2"></i>分类
                            </h3>
                            <div class="space-y-3">
                                <!-- 分类搜索：保持原有功能 -->
                                <div>
                                    <input
                                        v-model="categorySearch"
                                        type="text"
                                        placeholder="搜索分类..."
                                        @input="filterCategories"
                                        class="w-full px-3 py-1.5 rounded-md border border-amber-200 bg-amber-50/50 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-transparent transition-all text-sm"
                                    >
                                </div>
                                <!-- 分类列表：减小最大高度和间距 -->
                                <div class="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-amber-200">
                                    <div
                                        v-for="category in filteredCategories"
                                        :key="category.id"
                                        class="px-2.5 py-1 rounded-full text-xs cursor-pointer transition-all hover:bg-amber-100/50 hover:text-amber-700 border border-amber-100"
                                        :class="{ 'bg-amber-100 text-amber-800': selectedCategoryId === category.id }"
                                        @click="toggleCategory(category.id)"
                                    >
                                        {{ category.name }}
                                        <span v-if="selectedCategoryId === category.id" class="ml-1">✓</span>
                                    </div>
                                </div>
                                <!-- 已选分类：保持原有功能 -->
                                <div v-if="selectedCategoryId" class="pt-2 border-t border-amber-100">
                                    <div class="text-gray-500 text-xs">已选分类:</div>
                                    <div class="mt-1 inline-flex items-center bg-amber-100/30 text-amber-700 px-2.5 py-1 rounded-full text-xs">
                                        {{ getCategoryName(selectedCategoryId) }}
                                        <span
                                            class="ml-1.5 cursor-pointer hover:text-red-500 transition-colors"
                                            @click.stop="removeCategory"
                                        >×</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- 标签筛选：同分类筛选，减小内边距和间距 -->
                        <div class="bg-white/90 backdrop-blur-sm rounded-lg shadow-sm p-4 border border-amber-100">
                            <h3 class="text-amber-800 font-serif text-base mb-3 flex items-center">
                                <i class="iconfont icon-biaoqian mr-2"></i>标签
                            </h3>
                            <div class="space-y-3">
                                <div>
                                    <input
                                        v-model="tagSearch"
                                        type="text"
                                        placeholder="搜索标签..."
                                        @input="filterTags"
                                        class="w-full px-3 py-1.5 rounded-md border border-amber-200 bg-amber-50/50 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-transparent transition-all text-sm"
                                    >
                                </div>
                                <div class="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-amber-200">
                                    <div
                                        v-for="tag in filteredTags"
                                        :key="tag.id"
                                        class="px-2.5 py-1 rounded-full text-xs cursor-pointer transition-all hover:bg-amber-100/50 hover:text-amber-700 border border-amber-100"
                                        :class="{ 'bg-amber-100 text-amber-800': selectedTags.has(tag.id) }"
                                        @click="toggleTag(tag.id)"
                                    >
                                        {{ tag.name }}
                                        <span v-if="selectedTags.has(tag.id)" class="ml-1">✓</span>
                                    </div>
                                </div>
                                <div v-if="selectedTags.size > 0" class="pt-2 border-t border-amber-100">
                                    <div class="text-gray-500 text-xs mb-1.5">已选标签:</div>
                                    <div class="flex flex-wrap gap-1.5">
                                        <div
                                            v-for="tagId in selectedTags"
                                            :key="tagId"
                                            class="inline-flex items-center bg-amber-100/30 text-amber-700 px-2.5 py-1 rounded-full text-xs"
                                        >
                                            {{ getTagName(tagId) }}
                                            <span
                                                class="ml-1.5 cursor-pointer hover:text-red-500 transition-colors"
                                                @click.stop="removeTag(tagId)"
                                            >×</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 2. 引文列表：移除内部滚动容器，使用页面外部滚动 -->
                <div class="lg:col-span-2">
                    <!-- 加载状态：微调间距 -->
                    <div v-if="loading" class="flex flex-col items-center justify-center py-16">
                        <div class="w-10 h-10 border-4 border-amber-200 border-t-amber-600 rounded-full animate-spin mb-3"></div>
                        <p class="text-gray-500 text-sm">加载中，请稍候...</p>
                    </div>

                    <!-- 空状态：微调间距 -->
                    <div v-else-if="quotes.length === 0" class="flex flex-col items-center justify-center py-16 text-center">
                        <i class="iconfont icon-kongshuju text-5xl text-amber-200 mb-3"></i>
                        <h3 class="text-gray-700 text-base mb-1">未找到匹配的引文</h3>
                        <p class="text-gray-500 text-sm mb-4">请尝试其他分类或标签筛选条件</p>
                        <button
                            class="bg-amber-100 hover:bg-amber-200 text-amber-700 px-3 py-1.5 rounded-lg transition-all text-sm"
                            @click="resetFilters"
                        >
                            重置筛选条件
                        </button>
                    </div>

                    <!-- 3. 引文列表：移除内部滚动样式，减小卡片尺寸和间距 -->
                    <div v-else class="space-y-3">
                        <!-- 引文卡片：关键优化 - 减小内边距、字体、间距 -->
                        <div
                            v-for="quote in quotes"
                            :key="quote.id"
                            class="bg-white/90 backdrop-blur-sm rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-0.5"
                        >
                            <div class="p-4">
                                <!-- 创建者信息：减小间距和图片尺寸 -->
                                <div class="flex items-center justify-between mb-2">
                                    <div class="flex items-center gap-2" @click.stop="navigateToUserProfile(quote.createdId)">
                                        <img
                                            :src="quote.userInfo?.avatarUrl || '/images/default-avatar.jpg'"
                                            :alt="quote.userInfo?.nickname"
                                            class="w-8 h-8 rounded-full object-cover border border-amber-100"
                                        >
                                        <div>
                                            <span class="text-gray-800 font-medium text-sm">{{ quote.userInfo?.nickname || '未知用户' }}</span>
                                            <div v-if="quote.original == 1" class="inline-flex items-center ml-1.5">
                                                <span class="bg-green-100 text-green-700 text-[10px] px-1.5 py-0.25 rounded-full">原创</span>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- 关注按钮：减小尺寸 -->
                                    <button
                                        v-if="store.state.user && store.state.user.id !== quote.createdId"
                                        class="text-xs px-2.5 py-1 rounded-full transition-all text-white font-medium"
                                        :class="quote.follow
                    ? 'bg-gray-400 hover:bg-gray-500'
                    : 'bg-amber-500 hover:bg-amber-600'"
                                        @click.stop="toggleFollow(quote)"
                                        :disabled="followLoading[quote.createdId]"
                                    >
                  <span v-if="followLoading[quote.createdId]">
                    <i class="iconfont icon-jiazai animate-spin mr-0.5 text-xs"></i>
                  </span>
                                        <span v-else>{{ quote.follow ? '已关注' : '关注' }}</span>
                                    </button>
                                </div>

                                <!-- 分类和时间：减小间距和字体 -->
                                <div class="flex justify-between items-center mb-2">
                                    <div
                                        v-if="quote.category"
                                        class="bg-amber-100/50 text-amber-800 px-2.5 py-0.75 rounded-full text-[10px] font-medium"
                                        @click.stop
                                    >
                                        {{ quote.category }}
                                    </div>
                                    <div class="text-gray-500 text-xs">
                                        {{ formatDateTime(quote.createdTime) }}
                                    </div>
                                </div>

                                <!-- 引文内容：减小字体和行高 -->
                                <div class="text-gray-800 text-base md:text-lg italic mb-2 leading-tight font-serif whitespace-pre-wrap"
                                     @click="viewQuoteDetail(quote.id)"
                                >
                                    {{ quote.content }}
                                </div>

                                <!-- 作者和来源：减小间距和字体 -->
                                <div class="text-blue-700 mb-3 font-medium text-sm">
                                    - {{ quote.author || '佚名' }}
                                    <span v-if="quote.source" class="text-pink-600 italic ml-1.5">《{{ quote.source }}》</span>
                                </div>

                                <!-- 标签：减小尺寸和间距 -->
                                <div class="flex flex-wrap gap-1.5 mb-3">
                <span
                    v-for="tag in quote.tags"
                    :key="tag.id"
                    class="bg-amber-100/50 text-amber-800 px-2.5 py-0.75 rounded-full text-[10px]"
                    @click.stop
                >
                  {{ tag.name }}
                </span>
                                </div>

                                <!-- 操作按钮：减小间距和图标 -->
                                <div class="flex justify-between items-center pt-2 border-t border-amber-100">
                                    <div class="flex gap-3">
                                        <!-- 点赞按钮 -->
                                        <button
                                            class="flex items-center gap-1.5 text-gray-500 hover:text-red-500 transition-colors text-sm"
                                            :class="{ 'text-red-500': quote.isLiked }"
                                            @click.stop="toggleLike(quote)"
                                        >
                                            <i v-if="!quote.isLiked" class="iconfont icon-icon text-xs"></i>
                                            <i v-else class="iconfont icon-icon text-xs"></i>
                                            <span>{{ quote.likeCount || 0 }}</span>
                                        </button>

                                        <!-- 收藏按钮 -->
                                        <button
                                            class="flex items-center gap-1.5 text-gray-500 hover:text-amber-600 transition-colors text-sm"
                                            :class="[quote.isFavorited ? 'text-amber-600' : '', folderLoading ? 'opacity-70' : '']"
                                            @click.stop.prevent="handleFavoriteClick(quote)"
                                            title="收藏"
                                        >
                                            <i v-if="!quote.isFavorited" class="iconfont icon-shoucang text-xs"></i>
                                            <i v-else class="iconfont icon-shoucang1 text-amber-600 transition-colors text-xs"></i>
                                            <span v-if="!folderLoading">{{ quote.favoriteCount || 0 }}</span>
                                            <i v-else class="iconfont icon-jiazai animate-spin text-xs"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- 加载更多提示：微调样式 -->
                        <div v-if="isLoadingMore" class="text-center py-3 text-gray-500 text-sm">
                            <i class="iconfont icon-jiazai animate-spin mr-0.5"></i> 加载中...
                        </div>

                        <!-- 没有更多数据提示：微调样式 -->
                        <div v-if="pageNo >= totalPages && totalQuotes > 0" class="text-center py-3 text-gray-500 text-sm">
                            没有更多数据了
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
    <!-- 移动端底部导航：保持固定定位 -->
    <MobileBottomNav />
    <!-- 收藏面板：保持原有功能 -->
    <FavoritePanel
        v-show="showFavoritePanel"
        :favoriteFolders="favoriteFolders"
        :currentQuote="selectedQuote"
        :show="showFavoritePanel"
        @close="closeFavoritePanel"
        @confirm="handleFavoriteConfirm"
        @create="handleCreateFolder"
        @refresh="fetchFavoriteFolders"
    />
    <!--提示窗口-->
    <Tips />
</template>


<script setup>
import NavBar from '@/components/NavBar.vue'
import MobileBottomNav from '@/components/MobileBottomNav.vue'
import FavoritePanel from '@/components/FavoritePanel.vue'
import Tips from '@/components/Tips.vue'
import { ref, computed, watch, onMounted, nextTick, onBeforeUnmount } from 'vue'
import axios from '@/api'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { showToast } from '@/utils/toast'

const router = useRouter()
const store = useStore()

// 核心：滚动容器相关（修复关键）
const quotesContainer = ref(null)
const isLoadingMore = ref(false)
const containerHeight = ref(0) // 动态计算容器高度
const scrollDebounceTimer = ref(null) // 滚动防抖计时器

// 原有状态数据
const showFavoritePanel = ref(false)
const selectedQuote = ref(null)
const favoriteFolders = ref([])
const folderLoading = ref(false)
const followLoading = ref({})
const quotes = ref([])
const categories = ref([])
const tags = ref([])
const categorySearch = ref('')
const tagSearch = ref('')
const selectedCategoryId = ref(null)
const selectedTags = ref(new Set())
const loading = ref(true)
const pageNo = ref(1)
const pageSize = ref(10)
const totalQuotes = ref(0)

// 防抖相关状态
let categoryDebounceTimer = null
let tagDebounceTimer = null

// 计算属性
const filteredCategories = computed(() => {
    return categories.value.filter(category =>
        category.name.toLowerCase().includes(categorySearch.value.toLowerCase())
    )
})

const filteredTags = computed(() => {
    return tags.value.filter(tag =>
        tag.name.toLowerCase().includes(tagSearch.value.toLowerCase())
    )
})

const totalPages = computed(() => {
    return Math.ceil(totalQuotes.value / pageSize.value)
})

// 新增：动态计算滚动容器高度（关键修复）
const calculateContainerHeight = () => {
    if (!quotesContainer.value) return

    // 获取页面关键元素高度
    const headerHeight = document.querySelector('.container')?.offsetTop || 80 // 顶部偏移
    const bottomNavHeight = document.querySelector('.mobile-bottom-nav')?.offsetHeight || 56 // 底部导航高度
    const windowHeight = window.innerHeight // 视口高度

    // 计算可用高度 = 视口高度 - 顶部偏移 - 底部导航高度 - 边距
    const availableHeight = windowHeight - headerHeight - bottomNavHeight - 32
    containerHeight.value = Math.max(availableHeight, 300) // 最小高度300px
}

// 导航到用户个人主页方法
const navigateToUserProfile = async (userId) => {
    try {
        if (!store.state.user) {
            showToast('请先登录查看个人主页')
            return router.push('/login')
        }
        if (!userId) {
            showToast('用户信息不存在')
            return
        }
        const hasPermission = await checkUserProfilePermission(userId)
        if (hasPermission) {
            router.push(`/user/profile/${userId}`)
        } else {
            showToast('无权限')
        }
    } catch (error) {
        console.error('导航到个人主页失败:', error)
        showToast('无法访问该用户主页')
    }
}

// 检查访问个人主页的权限
const checkUserProfilePermission = async (targetUserId) => {
    try {
        if (store.state.user.id == targetUserId) return true
        const response = await axios.get('/user/privacy/profile', {
            params: { targetUserId }
        })
        return response.data.code === 200 && response.data.data
    } catch (error) {
        console.error('检查个人主页权限失败:', error)
        return false
    }
}

// 查看引文详情方法
const viewQuoteDetail = (quoteId) => {
    router.push(`/quotes/${quoteId}`)
}

// 关闭面板方法
const closeFavoritePanel = () => {
    showFavoritePanel.value = false
    selectedQuote.value = null
}

// 收藏点击处理
const handleFavoriteClick = async (quote) => {
    if (!store.state.user) {
        showToast('请先登录')
        return router.push('/login')
    }
    try {
        if (quote.isFavorited) {
            await removeFavorite(quote)
            showToast('已取消收藏')
        } else {
            selectedQuote.value = quote
            showFavoritePanel.value = true
        }
    } catch (error) {
        console.error('收藏操作异常:', error)
        showToast(error.response?.data?.message || '操作失败，请重试')
    }
}

// 处理收藏确认
const handleFavoriteConfirm = ({ quoteId, folderId }) => {
    addToFavorite(quoteId, folderId)
}

// 创建新收藏夹
const handleCreateFolder = async (folderName) => {
    if (!folderName?.trim()) {
        showToast('收藏夹名称不能为空')
        return
    }
    if (folderName.length > 20) {
        showToast('收藏夹名称不能超过20个字符')
        return
    }
    folderLoading.value = true
    try {
        const response = await axios.post('/favorite/folder/create', null, {
            params: {
                userId: store.state.user.id,
                folderName: folderName.trim()
            }
        })
        if (response.data.code === 200) {
            showToast('收藏夹创建成功')
            await fetchFavoriteFolders()
        }
    } catch (error) {
        console.error('创建收藏夹失败:', error)
        showToast('创建失败，请重试')
    } finally {
        folderLoading.value = false
    }
}

// 收藏API调用
const addToFavorite = async (quoteId, folderId) => {
    try {
        const response = await axios.post('/favorite/add', null, {
            params: {
                userId: store.state.user.id,
                quoteId: quoteId,
                folderId: folderId
            }
        })
        if (response.data.code === 200) {
            const quote = quotes.value.find(q => q.id === quoteId)
            if (quote) {
                quote.isFavorited = true
                await fetchFavoriteCountsForQuote(quoteId)
            }
            showToast('收藏成功')
            closeFavoritePanel()
        }
    } catch (error) {
        console.error('收藏失败:', error)
        showToast('收藏失败，请重试')
    }
}

// 取消收藏方法
const removeFavorite = async (quote) => {
    try {
        const response = await axios.post('/favorite/remove', null, {
            params: {
                quoteId: quote.id,
                userId: store.state.user.id
            }
        })
        if (response.data.code === 200) {
            quote.isFavorited = false
            await fetchFavoriteCountsForQuote(quote.id)
            showToast('已取消收藏')
        }
    } catch (error) {
        console.error('取消收藏失败:', error)
        throw error
    }
}

// 获取单个引文的收藏数量
const fetchFavoriteCountsForQuote = async (quoteId) => {
    try {
        const response = await axios.post('/favorite/quote/count', [quoteId])
        if (response.data.code === 200) {
            const count = response.data.data[quoteId] || 0
            const quote = quotes.value.find(q => q.id === quoteId)
            if (quote) {
                quote.favoriteCount = count
            }
        }
    } catch (error) {
        console.error('获取收藏数量失败:', error)
    }
}

// 获取用户收藏夹
const fetchFavoriteFolders = async () => {
    try {
        const userId = store.state.user?.id
        const response = await axios.get('/favorite/folder/list', {
            params: { userId }
        })
        if (response.data.code === 200) {
            favoriteFolders.value = response.data.data
        }
    } catch (error) {
        console.error('获取收藏夹失败:', error)
    }
}

// 初始化时获取收藏状态
const fetchFavoriteStatus = async () => {
    if (!store.state.user) return
    try {
        const contentIds = quotes.value.map(q => q.id)
        if (contentIds.length === 0) return
        const response = await axios.post('/favorite/status',
            contentIds,
            {
                params: { userId: store.state.user.id }
            }
        )
        if (response.data.code === 200) {
            const statusMap = new Map(
                Object.entries(response.data.data).map(([quoteId, favorited]) => [
                    Number(quoteId),
                    Boolean(favorited)
                ])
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

// 关注/取消关注用户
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
        quotes.value.forEach(item => {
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
            quotes.value.forEach(item => {
                if (item.createdId === targetUserId) item.follow = wasFollowing
            })
            showToast(response.data.message || '操作失败')
        } else {
            showToast(quote.follow ? '关注成功' : '已取消关注')
        }
    } catch (error) {
        console.error('关注操作失败:', error)
        quote.follow = !quote.follow
        quotes.value.forEach(item => {
            if (item.createdId === targetUserId) item.follow = !item.follow
        })
        showToast(error.response?.data?.message || '操作失败，请重试')
    } finally {
        followLoading.value = { ...followLoading.value, [targetUserId]: false }
    }
}

// 批量获取收藏数量
const fetchFavoriteCounts = async () => {
    try {
        const quoteIds = quotes.value.map(q => q.id)
        if (quoteIds.length === 0) return
        const response = await axios.post('/favorite/quote/count', quoteIds)
        if (response.data.code === 200) {
            const countsMap = new Map(
                Object.entries(response.data.data).map(([quoteId, count]) => [
                    Number(quoteId),
                    Number(count)
                ])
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

// 点赞方法
const toggleLike = async (quote) => {
    try {
        const wasLiked = quote.isLiked
        quote.isLiked = !wasLiked
        quote.likeCount = wasLiked ? quote.likeCount - 1 : quote.likeCount + 1
        const operatorUserId = store.state.user?.id
        const response = await axios.post('/like/toggle', {
            userId: quote.createdId,
            operatorUserId: operatorUserId,
            entityType: 0,
            entityId: String(quote.id),
            content: quote.content
        })
        if (response.data.code !== 200) {
            quote.isLiked = wasLiked
            quote.likeCount = wasLiked ? quote.likeCount + 1 : quote.likeCount - 1
            showToast(response.data.message || '操作失败')
        }
        quote.likeCount = response.data.data.currentCount
    } catch (error) {
        console.error('点赞操作失败:', error)
        showToast(error.message || '点赞失败，请重试')
    }
}

// 初始化时批量获取点赞状态
const fetchLikeStatus = async () => {
    try {
        const contentIds = quotes.value.map(q => q.id)
        if (contentIds.length === 0) return
        const operatorUserId = store.state.user?.id
        const response = await axios.post('/like/status', {
            userId: operatorUserId,
            entities: contentIds.map(id => ({
                entityType: 0,
                entityId: String(id)
            }))
        })
        if (response.data.code === 200) {
            const statusMap = new Map(
                response.data.data.results.map(item => [
                    item.entityId,
                    { liked: item.liked, count: item.count }
                ])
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

// 引文获取（支持初始加载和滚动加载）
const fetchQuotes = async (isLoadMore = false) => {


    // 区分加载状态
    if (!isLoadMore) {
        loading.value = true
    } else {
        isLoadingMore.value = true
    }

    try {
        const requestData = {
            page: pageNo.value,
            size: pageSize.value
        }
        // 添加筛选条件
        if (selectedCategoryId.value) {
            requestData.categoryId = selectedCategoryId.value
        }
        if (selectedTags.value.size > 0) {
            requestData.tagIds = Array.from(selectedTags.value)
        }

        const response = await axios.post('/quote/page', requestData)
        if (response.data.code === 200) {
            const newQuotes = response.data.data.records.map(quote => ({
                ...quote,
                isLiked: false,
                likeCount: 0,
                isFavorited: false,
                favoriteCount: 0,
                category: quote.categoryName || '',
                tags: Array.isArray(quote.tags) ? quote.tags : Object.values(quote.tags || {})
            }))

            // 处理数据拼接/替换
            if (isLoadMore) {
                // 去重处理（防止重复加载）
                const existingIds = new Set(quotes.value.map(q => q.id))
                const uniqueQuotes = newQuotes.filter(q => !existingIds.has(q.id))
                quotes.value = quotes.value.concat(uniqueQuotes)
            } else {
                quotes.value = newQuotes
            }

            totalQuotes.value = response.data.data.total
            // 并行获取状态
            await Promise.all([
                fetchLikeStatus(),
                fetchFavoriteStatus(),
                fetchFavoriteCounts()
            ])

            // 数据加载后重置滚动监听（确保能正确识别新高度）
            await nextTick()
            setupScrollListener()
        }
    } catch (error) {
        console.error('加载引文列表失败:', error)
        // 加载失败回滚页码
        if (isLoadMore) {
            pageNo.value = Math.max(1, pageNo.value - 1)
        }
        showToast('数据加载失败，请稍后重试')
    } finally {
        // 恢复加载状态
        if (!isLoadMore) {
            loading.value = false
        } else {
            isLoadingMore.value = false
        }
    }
}

// 分类获取函数
const fetchCategories = async (searchText = '') => {
    try {
        const response = await axios.get('/category/list', {
            params: { categoryName: searchText || undefined }
        })
        if (response.data.code === 200) {
            categories.value = response.data.data
        }
    } catch (error) {
        console.error('加载分类失败:', error)
    }
}

// 标签获取函数
const fetchTags = async (searchText = '') => {
    try {
        const response = await axios.get('/tag/list', {
            params: { tagName: searchText || undefined }
        })
        if (response.data.code === 200) {
            tags.value = response.data.data
        }
    } catch (error) {
        console.error('加载标签失败:', error)
    }
}

// 分类操作
const toggleCategory = (categoryId) => {
    selectedCategoryId.value = selectedCategoryId.value === categoryId ? null : categoryId
    refreshQuotes()
}

const removeCategory = () => {
    selectedCategoryId.value = null
    refreshQuotes()
}

const getCategoryName = (categoryId) => {
    const category = categories.value.find(c => c.id === categoryId)
    return category ? category.name : '未知分类'
}

// 标签操作
const toggleTag = (tagId) => {
    selectedTags.value.has(tagId) ? selectedTags.value.delete(tagId) : selectedTags.value.add(tagId)
    refreshQuotes()
}

const removeTag = (tagId) => {
    selectedTags.value.delete(tagId)
    refreshQuotes()
}

const getTagName = (tagId) => {
    const tag = tags.value.find(t => t.id === tagId)
    return tag ? tag.name : '未知标签'
}

// 筛选和分页（修复：重置滚动位置）
const refreshQuotes = () => {
    pageNo.value = 1
    // 重置滚动位置
    if (quotesContainer.value) {
        quotesContainer.value.scrollTop = 0
    }
    fetchQuotes()
}

const resetFilters = () => {
    selectedCategoryId.value = null
    selectedTags.value.clear()
    categorySearch.value = ''
    tagSearch.value = ''
    refreshQuotes()
}

// 分类搜索防抖
const handleCategorySearch = () => {
    clearTimeout(categoryDebounceTimer)
    categoryDebounceTimer = setTimeout(() => {
        fetchCategories(categorySearch.value)
    }, 500)
}

// 标签搜索防抖
const handleTagSearch = () => {
    clearTimeout(tagDebounceTimer)
    tagDebounceTimer = setTimeout(() => {
        fetchTags(tagSearch.value)
    }, 500)
}

// 核心：滚动监听处理（修复触发条件）
const handleScroll = () => {
    // 防抖处理（避免频繁触发）
    if (scrollDebounceTimer.value) {
        clearTimeout(scrollDebounceTimer.value)
    }

    scrollDebounceTimer.value = setTimeout(() => {
        if (!quotesContainer.value || isLoadingMore.value || pageNo.value >= totalPages.value) {
            return
        }

        const { scrollTop, clientHeight, scrollHeight } = quotesContainer.value
        // 修复触发阈值：滚动到距离底部50px时触发（原200px过大）
        const distanceToBottom = scrollHeight - (scrollTop + clientHeight)

        // 调试用：查看滚动参数（可删除）
        console.log('滚动参数:', { scrollTop, clientHeight, scrollHeight, distanceToBottom })

        if (distanceToBottom <= 50) { // 阈值从200改为50，更灵敏
            pageNo.value += 1
            fetchQuotes(true)
        }
    }, 100) // 100ms防抖
}

// 移除滚动监听（防止内存泄漏）
const removeScrollListener = () => {
    if (quotesContainer.value) {
        quotesContainer.value.removeEventListener('scroll', handleScroll)
    }
    if (scrollDebounceTimer.value) {
        clearTimeout(scrollDebounceTimer.value)
    }
}

// 设置滚动监听
const setupScrollListener = () => {
    // 先移除旧监听，避免重复绑定
    removeScrollListener()
    // 绑定新监听
    if (quotesContainer.value) {
        quotesContainer.value.addEventListener('scroll', handleScroll)
    }
}

// 监听搜索输入变化
watch(categorySearch, () => {
    handleCategorySearch()
})

watch(tagSearch, () => {
    handleTagSearch()
})

// 监听筛选条件变化
watch([selectedCategoryId, () => Array.from(selectedTags.value)], () => {
    refreshQuotes()
}, { deep: true })

// 监听窗口大小变化，重新计算容器高度
watch(containerHeight, () => {
    // 高度变化后重新设置滚动监听
    setupScrollListener()
})

// 初始化和清理
onMounted(async () => {
    console.log('页面加载完成')
    // 1. 初始化数据
    await Promise.all([
        fetchQuotes(),
        fetchCategories(),
        fetchTags(),
        fetchFavoriteFolders()
    ])

    // 2. 计算容器高度（关键）
    calculateContainerHeight()
    // 窗口大小变化时重新计算高度
    window.addEventListener('resize', calculateContainerHeight)

    // 3. 设置滚动监听（确保DOM已渲染）
    await nextTick()
    setupScrollListener()

    // 4. 初始化滚动位置
    if (quotesContainer.value) {
        quotesContainer.value.scrollTop = 0
    }
})

// 组件卸载前清理
onBeforeUnmount(() => {
    // 移除滚动监听
    removeScrollListener()
    // 移除窗口大小监听
    window.removeEventListener('resize', calculateContainerHeight)
    // 清理防抖计时器
    clearTimeout(categoryDebounceTimer)
    clearTimeout(tagDebounceTimer)
})

// 日期格式化
const formatDateTime = (dateString) => {
    const options = {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    }
    return new Date(dateString).toLocaleString('zh-CN', options).replace(/\//g, '-')
}
</script>

<style scoped>
/* 核心修复：滚动容器样式优化 */
.quotes-scroll-container {
    overflow-y: auto;
    overflow-x: hidden; /* 防止横向滚动 */
    scroll-behavior: smooth; /* 平滑滚动 */
    transition: height 0.3s ease; /* 高度变化过渡 */
}

/* 滚动条美化 */
.quotes-scroll-container::-webkit-scrollbar {
    width: 6px; /* 增加滚动条宽度，更容易点击 */
}
.quotes-scroll-container::-webkit-scrollbar-thumb {
    background-color: #fcd34d;
    border-radius: 3px;
    transition: background-color 0.2s ease;
}
.quotes-scroll-container::-webkit-scrollbar-thumb:hover {
    background-color: #fbbf24; /*  hover时加深颜色 */
}
.quotes-scroll-container::-webkit-scrollbar-track {
    background-color: #fffbeb;
    border-radius: 3px;
}

/* 加载更多提示样式优化 */
.quotes-scroll-container > div:last-child {
    margin-bottom: 16px; /* 底部留空，确保提示可见 */
}

/* 原有样式保持不变 */
.quotes-container {
    overflow: visible;
}

:deep(body), :deep(html) {
    overflow: auto !important;
    height: auto !important;
}

.cursor-pointer {
    cursor: pointer;
}

:deep(.user-info-hover:hover) {
    color: #d97706;
    transition: color 0.2s ease;
}

/* 适配小屏幕 */
@screen md {
    .quotes-scroll-container {
        margin-bottom: 16px; /* 底部留空，避免被底部导航遮挡 */
    }
}
</style>
