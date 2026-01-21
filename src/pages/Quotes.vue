<template>
    <NavBar />
    <!-- 主容器：采用页面自然滚动布局 -->
    <div class="min-h-screen flex flex-col">
        <!-- 内容容器：居中布局，不设置固定高度 -->
        <div class="container bg-gray-700 mx-auto px-1.5 py-6 flex-1">
            <!-- 主内容区：保持网格布局 -->
            <div class="grid grid-cols-1 lg:grid-cols-4 gap-6 pt-12">
                <!-- 筛选侧边栏：固定在左侧（大屏幕） -->
                <div class="lg:col-span-1" v-if="!isMobile">
                    <div class="sticky top-20 space-y-4">
                        <!-- 标签筛选：保持原有样式 -->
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

                <!-- 引文列表区：页面滚动加载核心区域 -->
                <div class="lg:col-span-2">
                    <!-- 加载状态 -->
                    <div v-if="loading" class="flex flex-col items-center justify-center py-20">
                        <div class="w-10 h-10 border-4 border-amber-200 border-t-amber-600 rounded-full animate-spin mb-3"></div>
                        <p class="text-gray-500 text-sm">加载中，请稍候...</p>
                    </div>

                    <!-- 空状态 -->
                    <div v-else-if="quotes.length === 0" class="flex flex-col items-center justify-center py-20 text-center">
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

                    <!-- 引文列表：自然流布局，随页面滚动 -->
                    <div v-else class="space-y-1">
                        <!-- 引文卡片 -->
                        <div
                            v-for="quote in quotes"
                            :key="quote.id"
                            class="bg-white/90 backdrop-blur-sm rounded-lg overflow-hidden shadow-sm hover:shadow-md
                            transition-all duration-300 transform hover:-translate-y-0.5"
                        >
                            <div class="p-4">
                                <!-- 创建者信息 + 时间 布局优化【关键修改1】 -->
                                <div class="flex items-center justify-between mb-3">
                                    <div class="flex items-center gap-2">
                                        <img
                                            :src="quote.userInfo?.avatarUrl || '/images/default-avatar.jpg'"
                                            :alt="quote.userInfo?.nickname"
                                            class="w-8 h-8 rounded-full object-cover border border-amber-100"
                                        >
                                        <div class="flex flex-col">
                                            <div class="flex items-center gap-1.5">
                                                <span class="text-gray-800 font-medium text-sm">{{ quote.userInfo?.nickname || '未知用户' }}</span>
                                                <div v-if="quote.original == 1" class="inline-flex items-center">
                                                    <span class="bg-green-100 text-green-700 text-[10px] px-1.5 py-0.25 rounded-full">原创</span>
                                                </div>
                                            </div>
                                            <!-- 时间移至用户名下方，样式优化【关键修改2】 -->
                                            <span class="text-gray-400 text-xs leading-tight">
                                                {{ formatDateTime(quote.createdTime) }}
                                            </span>
                                        </div>
                                    </div>

                                    <!-- 关注按钮 -->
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

                                <!-- 移除原独立的时间容器【关键修改3】 -->

                                <!-- 引文内容：优化排版，区分诗句/普通文本 -->
                                <div
                                    class="mb-4"
                                    @click="viewQuoteDetail(quote.id)"
                                >
                                    <!-- 核心文案内容区：参照详情页优化排版 -->
                                    <div
                                        class="relative pl-4 md:pl-6 border-l-2 border-gray-300 mb-3"
                                        :class="{ 'pl-0': isPoetry(quote.content) }"
                                    >
                                        <div
                                            class="text-gray-800 text-lg md:text-xl leading-normal md:leading-relaxed lg:leading-[1.8]
                                                    whitespace-pre-wrap font-normal prose prose-sm max-w-none font-serif"
                                            :class="{
                                                'space-y-2 md:space-y-3 text-center': isPoetry(quote.content), // 诗句居中
                                                'max-w-3xl text-left': !isPoetry(quote.content) // 散文左对齐+限宽
                                            }"
                                        >
                                            {{ quote.content }}
                                        </div>
                                    </div>

                                    <!-- 作者/来源信息：参照详情页优化（右对齐+视觉层级） -->
                                    <div class="text-sm flex items-center flex-wrap gap-1.5 justify-end">
                                        <span>——</span>
                                        <span v-if="quote.author" class="font-medium text-gray-600">{{ quote.author || '佚名' }}</span>
                                        <span v-if="quote.author && quote.source" class="text-gray-400 mx-0.5">|</span>
                                        <span v-if="quote.source" class="italic text-gray-500">《{{ quote.source }}》</span>
                                    </div>
                                </div>

                                <!-- 标签和话题统一容器：修复单行截断不生效问题 -->
                                <div v-if="(quote.tags && quote.tags.length > 0) || (quote.topics && quote.topics.length > 0)" class="mb-4">
                                    <!-- 核心修复：确保单行截断生效的容器 -->
                                    <div class="w-full overflow-hidden text-ellipsis whitespace-nowrap text-xs leading-6">
                                        <!-- 移除flex-wrap: wrap，确保内容不换行 -->
                                        <span class="inline-flex items-center">
                                            <!-- 标签区域 -->
                                            <template v-if="quote.tags && quote.tags.length > 0">
                                                <span
                                                    v-for="(tag, index) in quote.tags"
                                                    :key="tag.id"
                                                    class="inline-flex items-center gap-0.5 text-gray-600 px-2 py-0.5 rounded-full bg-gray-50 border border-gray-100 hover:bg-gray-100 transition-colors cursor-pointer mr-1"
                                                    @click.stop
                                                >
                                                    <i class="iconfont icon-biaoqian_o text-[10px] text-gray-400"></i>
                                                    {{ tag.name }}
                                                </span>
                                            </template>

                                            <!-- 话题区域 -->
                                            <template v-if="quote.topics && quote.topics.length > 0">
                                                <span v-if="quote.tags && quote.tags.length > 0" class="text-gray-300 mx-1">|</span>
                                                <span
                                                    v-for="(topic, index) in quote.topics"
                                                    :key="topic.id"
                                                    class="inline-flex items-center gap-0.5 text-gray-600 px-2 py-0.5 rounded-full bg-gray-50 border border-gray-100 hover:bg-gray-100 transition-all cursor-pointer mr-1"
                                                    @click.stop="showRelatedByTopic(topic.id)"
                                                >
                                                    <i class="iconfont icon-huati text-[10px] text-gray-400"></i>
                                                    {{ topic.name }}
                                                </span>
                                            </template>
                                        </span>
                                        <!-- 原生title提示，确保完整内容可见 -->
                                        <span class="absolute invisible" :title="getTagsTopicsText(quote)">{{ getTagsTopicsText(quote) }}</span>
                                    </div>
                                </div>

                                <!-- 操作按钮 -->
                                <div class="flex justify-between items-center pt-2 border-t ">
                                    <div class="flex gap-3">
                                        <!-- 点赞按钮 -->
                                        <button
                                            class="flex items-center gap-1.5 text-gray-500 hover:text-red-600 transition-colors text-[15px]"
                                            @click.stop="toggleLike(quote)"
                                        >
                                            <i v-if="!quote.isLiked"
                                               class="iconfont icon-dianzan text-[15px] transition-all duration-300"></i>
                                            <i v-else
                                               class="iconfont icon-dianzan1 text-[15px] text-red-600 transition-all duration-300"
                                               :class="{ 'like-animation': quote.justLiked }"
                                               @animationend="quote.justLiked = false">
                                            </i>
                                            <span class="transition-all duration-300 text-[15px]"
                                                  :class="{ 'text-red-600': quote.isLiked }"
                                            >{{ quote.likeCount || 0 }}</span>
                                        </button>

                                        <!-- 收藏按钮 -->
                                        <button
                                            class="flex items-center gap-1.5 text-gray-500 transition-colors text-[15px]"
                                            :class="[quote.isFavorited ? 'text-amber-600' : '', folderLoading ? 'opacity-70' : '']"
                                            @click.stop.prevent="handleFavoriteClick(quote)"
                                            title="收藏"
                                        >
                                            <i v-if="!quote.isFavorited" class="iconfont icon-shoucang text-[15px]"></i>
                                            <i v-else class="iconfont icon-shoucang1 text-amber-600 transition-colors text-[15px]"></i>
                                            <span v-if="!folderLoading">{{ quote.favoriteCount || 0 }}</span>
                                            <i v-else class="iconfont icon-jiazai animate-spin text-[15px]"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- 加载更多提示：固定在列表底部，随页面滚动 -->
                        <div v-if="isLoadingMore" class="text-center py-4 text-gray-500 text-sm">
                            <i class="iconfont icon-jiazai animate-spin mr-0.5"></i> 加载更多内容...
                        </div>

                        <!-- 没有更多数据提示 -->
                        <div v-if="pageNo >= totalPages && totalQuotes > 0" class="text-center py-6 text-gray-500 text-sm border-t border-amber-100 mt-4">
                            已经到底啦，没有更多内容了
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- 底部间距：避免内容被底部导航遮挡 -->
        <div v-if="isMobile" class="pb-16 lg:pb-8"></div>
    </div>

    <!-- 移动端底部导航：固定定位 -->
    <MobileBottomNav />
    <!-- 收藏组件 - 适配重构后的组件 -->
    <FavoritePanel
        :triggerFavorite="showFavoritePanel"
        :currentItem="selectedQuote"
        :favoriteFolders = "favoriteFolders"
        :successAddToFolder = "successAddToFolder"
        @close="closeFavoritePanel"
        @addToFolder="handleAddToFolder"
        @createFolder="handleCreateFolder"
        @goToFavorites="goToFavorites"
        @updateTriggerFavorite="resetShowFavoritePanel"
    />
    <!-- 提示窗口 -->
    <Tips />
</template>


<style scoped>
/* 全局滚动优化（知乎式流畅滚动） */
:deep(html) {
    scroll-behavior: smooth; /* 平滑滚动 */
}

:deep(body) {
    overflow-x: hidden;
    background-color: #fffbeb; /* 统一背景色 */
}

/* 滚动条美化（知乎风格） */
:deep(::-webkit-scrollbar) {
    width: 8px;
    height: 8px;
}

:deep(::-webkit-scrollbar-track) {
    background: #f9fafb;
    border-radius: 4px;
}

:deep(::-webkit-scrollbar-thumb) {
    background: #e5e7eb;
    border-radius: 4px;
    transition: background 0.2s ease;
}

:deep(::-webkit-scrollbar-thumb:hover) {
    background: #d1d5db; /*  hover时加深 */
}

/* 移动端适配：底部导航遮挡问题 */
@screen md {
    .pb-16 {
        padding-bottom: 4rem; /* 适配移动端底部导航高度 */
    }
}

/* 筛选侧边栏固定优化 */
@screen lg {
    .sticky.top-20 {
        top: 5rem; /* 适配大屏幕导航栏高度 */
    }
}

/* 加载更多提示样式优化 */
.text-center.py-4 {
    color: #6b7280;
    font-size: 0.875rem;
    border-top: 1px solid #fef3c7;
    margin-top: 1rem;
}

/* 空状态样式优化 */
.py-20 {
    min-height: 300px;
    display: flex;
    align-items: center;
    justify-content: center;
}

/* 点赞动画效果 */
.like-animation {
    animation: likeEffect 0.6s cubic-bezier(0.17, 0.89, 0.32, 1.49);
}

@keyframes likeEffect {
    0% {
        transform: scale(1);
    }
    50% {
        transform: scale(1.5);
    }
    100% {
        transform: scale(1);
    }
}

/* 新增：诗句类文本特殊排版（参照详情页） */
:deep(.space-y-2 > br) {
    display: block;
    content: "";
    margin-bottom: 0.5rem;
}
:deep(.space-y-3 > br) {
    display: block;
    content: "";
    margin-bottom: 0.75rem;
}

/* 新增：长文本行宽限制（符合阅读心理学） */
:deep(.max-w-3xl) {
    max-width: 48rem;
}

/* 新增：响应式行高适配 */
:deep(.leading-normal) {
    line-height: 1.5;
}
:deep(.leading-relaxed) {
    line-height: 1.625;
}

/* 标签/话题图标样式优化（更小更低调） */
:deep(.icon-biaoqian_o), :deep(.icon-huati) {
    font-size: 10px;
}

/* 响应式调整：适配移动端 */
@media (max-width: 1023px) {
    :deep(.p-4) {
        padding: 1rem !important;
    }
    :deep(.gap-3) {
        gap: 1rem !important;
    }
    :deep(.text-lg) {
        font-size: 1rem !important;
    }
    /* 移动端标签/话题间距优化 */
    :deep(.mr-1) {
        margin-right: 0.2rem !important;
    }
}

/* 确保单行截断生效的关键样式 */
.overflow-hidden.text-ellipsis.whitespace-nowrap {
    display: block !important; /* 强制块级元素 */
    white-space: nowrap !important; /* 强制单行 */
    overflow: hidden !important; /* 隐藏溢出 */
    text-overflow: ellipsis !important; /* 显示省略号 */
}

/* 【关键修改5】时间显示样式优化（大厂规范） */
.text-gray-400.text-xs {
    font-size: 11px !important; /* 更精细的字号 */
    color: #9ca3af !important; /* 大厂常用浅灰色，不刺眼 */
    letter-spacing: 0.2px; /* 增加细微字间距，提升可读性 */
}

/* 用户名+时间区域间距优化 */
:deep(.flex-col) {
    gap: 1px !important; /* 缩小间距，排版更紧凑 */
}
</style>

<script setup>
import NavBar from '@/components/NavBar.vue'
import MobileBottomNav from '@/components/MobileBottomNav.vue'
import FavoritePanel from '@/components/FavoritePanel.vue'
import Tips from '@/components/Tips.vue'
import {computed, nextTick, onBeforeUnmount, onMounted, ref, watch} from 'vue'
import axios from '@/api'
import {useRouter} from 'vue-router'
import {useStore} from 'vuex'
import {showToast} from '@/utils/toast'

const router = useRouter()
const store = useStore()
const isMobile = ref(false)
// 滚动分页核心状态（知乎式页面滚动）
const isLoadingMore = ref(false)
const scrollDebounceTimer = ref(null) // 滚动防抖计时器
const isScrollEnabled = ref(true) // 滚动加载开关（避免重复触发）

// 原有业务状态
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
const defaultFolderId = ref('')
const successAddToFolder = ref(false)
// 防抖计时器
let categoryDebounceTimer = null
let tagDebounceTimer = null

// 收藏相关
const resetShowFavoritePanel = () => {
    showFavoritePanel.value = false
}
const getTagsTopicsText = (quote) => {
    let text = '';
    // 拼接标签
    if (quote.tags && quote.tags.length > 0) {
        text += `标签：${quote.tags.map(tag => tag.name).join('、')}`;
    }
    // 拼接话题
    if (quote.topics && quote.topics.length > 0) {
        text += `${text ? ' | ' : ''}话题：${quote.topics.map(topic => topic.name).join('、')}`;
    }
    return text;
}
const handleFavoriteClick = async (quote) => {
    if (!store.state.user) {
        showToast('请先登录')
        return router.push('/login')
    }
    console.log('quote', quote)
    if (quote.isFavorited) {
        // 取消收藏
        await cancelFavorite(quote)
    } else {
        await fetchFavoriteFolders();
        await handleAddToFolder(quote,defaultFolderId.value, true)
    }
}

const fetchFavoriteFolders = async () => {
    folderLoading.value = true
    try {
        const response = await axios.get(`/favorite/folder/list`, {
            params: {
                userId: store.state.user.id,
                type: 0  // 引文
            }
        })
        if (response.data.code === 200) {
            const data = response.data.data
            // 获取默认收藏夹对象
            const d = data.find(f => f.isDefault === 1)
            defaultFolderId.value = d.id
            // 移除默认收藏夹
            favoriteFolders.value = data.filter(f => f.isDefault !== 1)
        } else {
            showToast('获取收藏夹失败')
        }
    } catch (error) {
        console.error('获取收藏夹失败:', error)
        showToast('获取收藏夹失败，请重试')
    } finally {
        folderLoading.value = false
    }
}

const fetchFavoriteStatus = async () => {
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

const handleAddToFolder = async (quote,folderId, isDefault = false) => {
    try {
        // 乐观更新
        if (isDefault) {
            quote.isFavorited = true
            quote.favoriteCount = (quote.favoriteCount || 0) + 1
            showFavoritePanel.value = true
        }
        const response = await axios.post('/favorite/add', null, {
            params: {
                userId: Number(store.state.user.id),
                type: 0,
                folderId,
                quoteId: quote.id
            }
        });

        if (response.data.code === 200) {
            // 显示收藏面板
            selectedQuote.value = quote
        } else {
            showToast(response.data.message || '收藏失败')
            // 回滚
            if (isDefault) {
                quote.isFavorited = false
                quote.favoriteCount = (quote.favoriteCount > 0) ? (quote.favoriteCount - 1) : 0
            }
        }
    } catch (error) {
        // 回滚
        if (isDefault) {
            quote.isFavorited = false
            quote.favoriteCount = (quote.favoriteCount > 0) ? (quote.favoriteCount - 1) : 0
        }
        console.error('添加到收藏夹失败:', error)
        showToast('收藏失败，请重试')
    }
}

const handleCreateFolder = async (quote,folderName) => {
    folderLoading.value = true
    try {
        const response = await axios.post('/favorite/folder/create', null,{
            params: {
                userId: Number(store.state.user.id),
                folderName: folderName
            }
        })

        if (response.data.code === 200) {
            const folderId = response.data.data.id
            await handleAddToFolder(quote,folderId)
            successAddToFolder.value = true
            await fetchFavoriteFolders()
        } else {
            showToast(response.data.message || '创建收藏夹失败')
        }
    } catch (error) {
        console.error('创建收藏夹失败:', error)
        showToast('创建收藏夹失败，请重试')
    } finally {
        folderLoading.value = false
    }
}

const cancelFavorite = async (quote) => {
    try {
        const response = await axios.post('/favorite/remove', null, {
            params: {  // 使用 `params` 发送 URL 查询参数
                userId: Number(store.state.user.id),
                quoteId: quote.id
            }
        });
        if (response.data.code === 200) {
            showToast('已取消收藏')
            quote.isFavorited = false
            quote.favoriteCount = Math.max(0, (quote.favoriteCount || 0) - 1)

        } else {
            showToast(response.data.message || '取消收藏失败')
        }
    } catch (error) {
        console.error('取消收藏失败:', error)
        showToast('取消收藏失败，请重试')
    } finally {
        showFavoritePanel.value = false
    }
}

const closeFavoritePanel = () => {
    showFavoritePanel.value = false
}

const goToFavorites = (folderId) => {
    // 跳转到管理页面，携带收藏夹ID参数（与管理页面路由配置匹配）
    router.push({
        path: `/folder/manage/${folderId}`,
    })
}

// 新增：话题点击跳转方法（参照详情页）
const showRelatedByTopic = (topicId) => {
    router.push({ path: '/topicDetail', query: { topicId } })
}

// 新增：判断是否为诗句（参照详情页核心逻辑）
const isPoetry = (content) => {
    if (!content) return false;
    // 分割换行符，过滤空行
    const lines = content.split('\n').filter(line => line.trim());
    // 判定条件：
    // 1. 行数≥2 且 单行字符数≤20（符合诗句特征）
    // 2. 存在明显的分行（排除普通长文本的偶然换行）
    return lines.length >= 2 && lines.every(line => line.trim().length <= 20);
}

// 检测屏幕尺寸
const checkScreenSize = () => {
    isMobile.value = window.innerWidth < 768
}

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

// 导航到用户个人主页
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

// 检查个人主页权限
const checkUserProfilePermission = async (targetUserId) => {
    try {
        if (String(store.state.user.id) === String(targetUserId)) return true
        const response = await axios.get('/user/privacy/profile', {
            params: { targetUserId }
        })
        return response.data.code === 200 && response.data.data
    } catch (error) {
        console.error('检查个人主页权限失败:', error)
        return false
    }
}

// 查看引文详情
const viewQuoteDetail = (quoteId) => {
    router.push(`/quotes/${quoteId}`)
}

// 关注/取消关注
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

// 点赞操作
const toggleLike = async (quote) => {
    const wasLiked = quote.isLiked
    if (!wasLiked) {
        // 点赞时添加动画标记
        quote.justLiked = true;
    }

    try {
        quote.isLiked = !wasLiked
        quote.likeCount = wasLiked ? Math.max(0, (quote.likeCount || 0) - 1) : quote.likeCount + 1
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
        quote.isLiked = wasLiked
        quote.likeCount = wasLiked
            ? (quote.likeCount || 0) + 1
            : Math.max(0, (quote.likeCount || 0) - 1)
        throw error
    }
}

// 获取点赞状态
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

// 引文数据获取（支持初始加载和滚动加载）
const fetchQuotes = async (isLoadMore = false) => {
    // 防止重复加载
    if (isLoadMore && (isLoadingMore.value || !isScrollEnabled.value || pageNo.value >= totalPages.value)) {
        return
    }

    // 设置加载状态
    if (!isLoadMore) {
        loading.value = true
    } else {
        isLoadingMore.value = true
        isScrollEnabled.value = false // 临时禁用滚动加载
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
                tags: Array.isArray(quote.tags) ? quote.tags : Object.values(quote.tags || {}),
                // 新增：处理话题数据（和详情页保持一致）
                topics: quote.topic ? Array.of(quote.topic) : null,
                justLiked: false
            }))

            // 处理数据拼接（去重）
            if (isLoadMore) {
                const existingIds = new Set(quotes.value.map(q => q.id))
                const uniqueQuotes = newQuotes.filter(q => !existingIds.has(q.id))
                quotes.value = quotes.value.concat(uniqueQuotes)
            } else {
                quotes.value = newQuotes
            }

            totalQuotes.value = response.data.data.total
            // 并行获取状态数据
            await Promise.all([
                fetchLikeStatus(),
                fetchFavoriteStatus(),
                fetchFavoriteCounts()
            ])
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
            // 恢复滚动加载（延迟100ms避免快速连续触发）
            setTimeout(() => {
                isScrollEnabled.value = true
            }, 100)
        }
    }
}

// 获取分类数据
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

// 获取标签数据
const fetchTags = async (searchText = '') => {
    try {
        // 构造请求参数，与后端TagQuery类对应
        const params = {
            tagName: searchText || undefined
        };

        const response = await axios.post('/tag/list', params);
        if (response.data.code === 200) {
            tags.value = response.data.data
        }
    } catch (error) {
        console.error('加载标签失败:', error)
    }
}

// 分类筛选操作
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

// 标签筛选操作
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

// 筛选条件刷新（知乎式：重置滚动到顶部）
const refreshQuotes = () => {
    pageNo.value = 1
    // 重置页面滚动位置（关键：筛选时回到顶部）
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    })
    fetchQuotes()
}

// 重置所有筛选条件
const resetFilters = () => {
    selectedCategoryId.value = null
    selectedTags.value.clear()
    categorySearch.value = ''
    tagSearch.value = ''
    refreshQuotes()
}

// 分类搜索防抖
const filterCategories = () => {
    clearTimeout(categoryDebounceTimer)
    categoryDebounceTimer = setTimeout(() => {
        fetchCategories(categorySearch.value)
    }, 500)
}

// 标签搜索防抖
const filterTags = () => {
    clearTimeout(tagDebounceTimer)
    tagDebounceTimer = setTimeout(() => {
        fetchTags(tagSearch.value)
    }, 500)
}

// 核心：知乎式页面滚动处理（监听window滚动）
const handleWindowScroll = () => {
    // 防抖处理（100ms延迟，避免频繁触发）
    if (scrollDebounceTimer.value) {
        clearTimeout(scrollDebounceTimer.value)
    }

    scrollDebounceTimer.value = setTimeout(() => {
        // 禁用状态或无更多数据时不处理
        if (!isScrollEnabled.value || isLoadingMore.value || pageNo.value >= totalPages.value || loading.value) {
            return
        }

        // 计算滚动位置（知乎式：距离底部200px时触发加载）
        const scrollTop = window.scrollY || document.documentElement.scrollTop
        const windowHeight = window.innerHeight
        const documentHeight = document.documentElement.scrollHeight

        // 触发条件：滚动到底部200px范围内
        const distanceToBottom = documentHeight - (scrollTop + windowHeight)
        if (distanceToBottom <= 200) {
            pageNo.value += 1
            fetchQuotes(true)
        }
    }, 100)
}

// 绑定滚动监听
const setupScrollListener = () => {
    removeScrollListener() // 先移除旧监听
    window.addEventListener('scroll', handleWindowScroll)
}

// 移除滚动监听（防止内存泄漏）
const removeScrollListener = () => {
    window.removeEventListener('scroll', handleWindowScroll)
    if (scrollDebounceTimer.value) {
        clearTimeout(scrollDebounceTimer.value)
    }
}

// 监听筛选条件变化
watch([selectedCategoryId, () => Array.from(selectedTags.value)], () => {
    refreshQuotes()
}, { deep: true })

// 监听搜索输入变化
watch(categorySearch, filterCategories)
watch(tagSearch, filterTags)

// 初始化
onMounted(async () => {
    checkScreenSize()
    window.addEventListener('resize', checkScreenSize)
    // 1. 初始化基础数据
    await Promise.all([
        fetchQuotes(),
        fetchCategories(),
        fetchTags(),
        fetchFavoriteFolders()
    ])

    // 2. 绑定页面滚动监听（确保DOM渲染完成）
    await nextTick()
    setupScrollListener()
})

// 组件卸载清理
onBeforeUnmount(() => {
    // 移除滚动监听
    removeScrollListener()
    // 清理防抖计时器
    clearTimeout(categoryDebounceTimer)
    clearTimeout(tagDebounceTimer)
})

// 日期格式化
const formatDateTime = (dateString) => {
    // 兼容时间戳/字符串格式
    const targetTime = new Date(dateString);
    // 校验日期合法性（新增：避免无效日期导致的逻辑错误）
    if (isNaN(targetTime.getTime())) {
        return '未知时间';
    }

    const now = new Date();

    // 时间戳（毫秒）
    const targetStamp = targetTime.getTime();
    const nowStamp = now.getTime();
    const diff = nowStamp - targetStamp;

    // 时间单位换算（变量名加unit前缀，避免和后续日期变量重名【关键修改1】）
    const unitMinute = 60 * 1000;
    const unitHour = 60 * unitMinute;
    const unitDay = 24 * unitHour;
    const unitWeek = 7 * unitDay;
    const unitYear = 365 * unitDay;

    // 1分钟内
    if (diff < unitMinute) {
        return '刚刚';
    }

    // 1小时内
    if (diff < unitHour) {
        const minutes = Math.floor(diff / unitMinute);
        return `${minutes}分钟前`;
    }

    // 1天内（当天）
    if (diff < unitDay) {
        const hours = Math.floor(diff / unitHour);
        return `${hours}小时前`;
    }

    // 昨天
    const yesterday = new Date(nowStamp - unitDay);
    const isYesterday = targetTime.getDate() === yesterday.getDate() &&
        targetTime.getMonth() === yesterday.getMonth() &&
        targetTime.getFullYear() === yesterday.getFullYear();
    if (isYesterday) {
        const h = targetTime.getHours().toString().padStart(2, '0');
        const m = targetTime.getMinutes().toString().padStart(2, '0');
        return `昨天 ${h}:${m}`;
    }

    // 本周内（非昨天）
    const targetWeekDay = targetTime.getDay() || 7; // 周日转7
    const nowWeekDay = now.getDay() || 7;
    const weekDiff = nowWeekDay - targetWeekDay;
    if (diff < unitWeek && weekDiff > 0) {
        const weekNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
        const h = targetTime.getHours().toString().padStart(2, '0');
        const m = targetTime.getMinutes().toString().padStart(2, '0');
        return `${weekNames[targetTime.getDay()]} ${h}:${m}`;
    }

    // 今年内（非本周）
    const isThisYear = targetTime.getFullYear() === now.getFullYear();
    if (isThisYear) {
        // 变量名改为targetMonth/targetDay，避免和unitDay重名【关键修改2】
        const targetMonth = (targetTime.getMonth() + 1).toString().padStart(2, '0');
        const targetDay = targetTime.getDate().toString().padStart(2, '0');
        const h = targetTime.getHours().toString().padStart(2, '0');
        const m = targetTime.getMinutes().toString().padStart(2, '0');
        return `${targetMonth}月${targetDay}日 ${h}:${m}`;
    }

    // 非今年
    // 变量名改为targetYear/targetMonth/targetDay，避免重名【关键修改3】
    const targetYear = targetTime.getFullYear();
    const targetMonth = (targetTime.getMonth() + 1).toString().padStart(2, '0');
    const targetDay = targetTime.getDate().toString().padStart(2, '0');
    const h = targetTime.getHours().toString().padStart(2, '0');
    const m = targetTime.getMinutes().toString().padStart(2, '0');
    return `${targetYear}年${targetMonth}月${targetDay}日 ${h}:${m}`;
}
</script>