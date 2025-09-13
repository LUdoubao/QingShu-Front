<template>
    <div class="min-h-screen flex flex-col">
        <!-- 1. 顶部返回栏（与点赞页面样式一致） -->
        <div class="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100">
            <div class="h-12 flex items-center justify-between px-4">
                <button @click="goBack" class="p-2 text-gray-800 flex items-center">
                    <i class="iconfont icon-fanhui1" style="font-size: 1.5rem !important;"></i>
                </button>
                <h1 class="text-lg font-semibold text-gray-900">回复我的</h1>
                <button class="p-2 text-sm font-medium text-gray-800 flex items-center">
                    消息管理
                </button>
            </div>

            <!-- 横向筛选栏（评论场景专属筛选项） -->
            <div class="px-2 py-3 overflow-x-auto scrollbar-hide">
                <div class="flex gap-3 min-w-max">
                    <button
                        v-for="(item, idx) in filterOptions"
                        :key="idx"
                        @click="handleFilterChange(item.value)"
                        class="px-4 py-1.5 rounded-full text-sm transition-all"
                        :class="activeFilter === item.value
                    ? 'bg-gray-800 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
                    >
                        {{ item.label }}
                    </button>
                </div>
            </div>
        </div>

        <!-- 主内容区：与点赞页面样式完全一致 -->
        <div
            class="pt-[100px] pb-[calc(1.5rem+env(safe-area-inset-bottom))] bg-gray-50 h-[calc(100vh-100px)] overflow-y-auto flex-1"
            ref="scrollContainer"
            @scroll="handleScroll"
            style="
                flex: 1;
                overflow-y: auto !important;
                max-height: calc(100vh - 20px) !important;
                height: calc(100vh - 20px) !important;
            "
        >
            <!-- 加载状态（与点赞页面一致） -->
            <div v-if="loading && notifications.length === 0" class="flex flex-col items-center justify-center py-16">
                <div class="w-6 h-6 border-3 border-gray-200 border-t-gray-800 rounded-full animate-spin mb-2"></div>
                <p class="text-xs text-gray-500">加载评论通知中...</p>
            </div>

            <!-- 空状态（评论场景专属文案） -->
            <div v-else-if="notifications.length === 0 && !loading" class="flex flex-col items-center justify-center py-16 px-4">
                <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                    <i class="iconfont icon-icon text-blue-500 text-2xl"></i>
                </div>
                <h3 class="text-base font-medium text-gray-800 mb-1">暂无评论通知</h3>
                <p class="text-xs text-gray-500">有人回复你的评论时，会在这里显示</p>
            </div>

            <!-- 评论通知列表：核心功能实现 -->
            <div v-else class="notification-list px-3">
                <!-- 列表项：与点赞页面布局一致，内容适配评论场景 -->
                <div
                    v-for="(notify, idx) in notifications"
                    :key="notify.id"
                    class="flex items-center justify-between py-2 px-2 bg-white rounded-lg mb-1.5 cursor-pointer hover:bg-gray-50 transition-colors"
                    style="min-height: 56px;"
                    @click="gotoQuoteDetail(notify.quoteId)"
                >
                    <!-- 左侧：用户头像（与点赞页面一致） -->
                    <div class="w-8 h-8 flex-shrink-0">
                        <img
                            :src="notify?.content?.operatorUserAvatar || '/images/default-avatar.jpg'"
                            alt="回复用户头像"
                            class="w-full h-full rounded-full object-cover"
                        >
                    </div>

                    <!-- 中间：评论通知内容（核心修改：显示“xxx回复了你：xxx”） -->
                    <div class="flex-1 ml-2.5">
                        <!-- 回复人+回复内容：2行溢出隐藏，保证高度稳定 -->
                        <p class="text-sm leading-tight line-clamp-2">
                            <span class="font-medium text-gray-800">{{ notify?.content?.operatorUserName || '未知用户' }}</span>
                            <span class="text-gray-600 ml-1">{{ notify.content?.commentType === 0 ? '回复了你引文：' : '回复了你的评论：' }}</span>
                            <span class="text-gray-600">{{ notify.content?.commentType === 0 ? notify.content?.commentContent : notify.content?.replyContent || '无回复内容' }}</span>
                        </p>
                        <!-- 时间显示（与点赞页面一致） -->
                        <p class="text-xs text-gray-500 mt-0.5 h-4">
                            {{ formatTime(notify.createdTime) || ' ' }}
                        </p>
                    </div>

                    <!-- 右侧：原评论内容预览（替代点赞页面的图片预览） -->
                    <div class="w-14 h-14 flex-shrink-0 ml-2 rounded-md overflow-hidden flex items-center justify-center bg-gray-50 p-1">
                        <p class="text-xs text-gray-600 line-clamp-2 leading-tight px-1">
                            {{ notify.content?.commentType === 0 ? notify.content?.content : notify.content?.commentContent}}
                        </p>
                    </div>
                </div>

                <!-- 加载更多状态（与点赞页面一致） -->
                <div v-if="loadingMore" class="flex items-center justify-center py-4 px-3">
                    <div class="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin mr-2"></div>
                    <p class="text-xs text-gray-500">加载更多...</p>
                </div>

                <!-- 无更多数据（与点赞页面一致） -->
                <div v-if="!hasMore && !loadingMore" class="flex items-center justify-center py-4 px-3">
                    <p class="text-xs text-gray-400">没有更多评论了</p>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import axios from '@/api'
import {showToast} from "@/utils/toast.js";

const router = useRouter()
const store = useStore()

const scrollContainer = ref(null)

// 状态锁管理（与点赞页面逻辑一致）
const isRequesting = ref(false)       // 并发请求锁
const isInitialLoading = ref(true)    // 初始加载锁
const scrollDebounceTimer = ref(null) // 滚动防抖定时器

// 筛选相关状态（评论场景专属选项）
const filterOptions = ref([
    { label: '全部', value: 'ALL' },
    { label: '引文评论', value: 'QUOTE_COMMENT' },
    { label: '评论回复', value: 'REPLY_COMMENT' }
])
const activeFilter = ref('ALL')

// 列表与分页状态（与点赞页面结构一致）
const notifications = ref([])
const loading = ref(false)
const loadingMore = ref(false)
const page = ref(1)
const size = ref(20)
const hasMore = ref(true)

// 初始化：与点赞页面逻辑一致
onMounted(async () => {
    try {
        await fetchNotifications()
        await nextTick()
        if (scrollContainer.value) {
            scrollContainer.value.removeEventListener('scroll', handleScroll)
            scrollContainer.value.addEventListener('scroll', handleScroll)
            console.log('评论列表滚动事件已绑定')
        } else {
            console.error('评论列表滚动容器不存在')
        }
    } finally {
        isInitialLoading.value = false
    }
})

// 销毁：与点赞页面逻辑一致
onUnmounted(() => {
    if (scrollDebounceTimer.value) clearTimeout(scrollDebounceTimer.value)
    if (scrollContainer.value) {
        scrollContainer.value.removeEventListener('scroll', handleScroll)
    }
})

/**
 * 评论通知数据请求（核心修改：请求类型改为COMMENT）
 * @param {boolean} isLoadMore - 是否为加载更多
 */
const fetchNotifications = async (isLoadMore = false) => {
    if (isRequesting.value || (isLoadMore && !hasMore.value)) {
        console.log('评论请求被拦截：正在请求中或无更多数据')
        return
    }

    isRequesting.value = true
    isLoadMore ? (loadingMore.value = true) : (loading.value = true)
    console.log(`开始请求评论数据：page=${page.value}, isLoadMore=${isLoadMore}`)

    try {
        const userId = store.state.user?.id
        if (!userId) {
            console.log('用户未登录，跳转至首页')
            await router.push('/')
            return
        }

        // 核心修改：请求参数type改为COMMENT，适配评论通知接口
        const params = {
            userId,
            action: activeFilter.value === 'ALL' ? '' : activeFilter.value,
            type: 'COMMENT', // 区别于点赞的LIKE类型
            page: page.value,
            size: size.value
        }

        const response = await axios.post('/notifications/user', params)
        const { code, data: resData } = response.data

        if (code === 200 && resData) {
            const { records = [], total = 0 } = resData
            console.log(`请求成功：获取${records.length}条评论数据，总条数${total}`)

            // 数据去重（与点赞页面逻辑一致）
            const uniqueRecords = isLoadMore
                ? [...notifications.value, ...records.filter(newItem =>
                    !notifications.value.some(existItem => existItem.id === newItem.id)
                )]
                : records

            notifications.value = uniqueRecords
            await readMark()
            hasMore.value = uniqueRecords.length < total
            console.log(`评论数据更新完成：当前${uniqueRecords.length}条，是否有更多${hasMore.value}`)
        } else {
            console.log('评论请求成功但无有效数据')
            hasMore.value = false
        }
    } catch (error) {
        console.error('加载评论通知失败:', error)
        hasMore.value = false
    } finally {
        isRequesting.value = false
        isLoadMore ? (loadingMore.value = false) : (loading.value = false)
        console.log('评论请求结束，释放状态锁')
    }
}
const readMark= async () => {
    try {
        const ids = notifications.value
            .filter(n => n.status === 0 || n.status === 'UNREAD')
            .map(n => n.id);
        if (ids.length === 0) {
            console.log("无未读数据")
            return;
        }
        console.log("未读ids", ids)
        await axios.post('/notifications/batch-read', ids);
        notifications.value.forEach(n => n.status = 'READ');

    } catch (error) {
        console.error('标记全部为已读失败:', error);
    }
};
/**
 * 筛选切换（与点赞页面逻辑一致，适配评论筛选项）
 * @param {string} filterValue - 选中的筛选值
 */
const handleFilterChange = (filterValue) => {
    if (activeFilter.value === filterValue) return

    console.log(`切换评论筛选条件：${filterValue}`)
    activeFilter.value = filterValue
    page.value = 1
    notifications.value = []
    hasMore.value = true
    isInitialLoading.value = true

    fetchNotifications().then(async () => {
        await nextTick()
        if (scrollContainer.value) {
            scrollContainer.value.scrollTop = 0
            console.log('评论筛选切换后重置滚动位置')
        }
        isInitialLoading.value = false
    })
}

/**
 * 滚动事件处理（与点赞页面逻辑完全一致）
 */
const handleScroll = () => {
    const isInvalid = [
        isRequesting.value,
        isInitialLoading.value,
        loading.value,
        loadingMore.value,
        !hasMore.value,
        !scrollContainer.value
    ].some(condition => condition)

    if (isInvalid) {
        console.log('评论滚动事件被拦截：', {
            isRequesting: isRequesting.value,
            isInitialLoading: isInitialLoading.value,
            hasMore: hasMore.value
        })
        return
    }

    const { scrollTop, clientHeight, scrollHeight } = scrollContainer.value
    const triggerThreshold = 200
    const isNearBottom = scrollTop + clientHeight >= scrollHeight - triggerThreshold
    const isScrollable = scrollHeight > clientHeight + 10

    console.log('评论滚动参数：', {
        scrollTop,
        clientHeight,
        scrollHeight,
        isNearBottom,
        isScrollable
    })

    if (scrollDebounceTimer.value) clearTimeout(scrollDebounceTimer.value)

    if (isScrollable && isNearBottom) {
        scrollDebounceTimer.value = setTimeout(() => {
            if (!isRequesting.value && hasMore.value) {
                page.value += 1
                console.log(`触发评论加载更多：page=${page.value}`)
                fetchNotifications(true)
            } else {
                console.log('评论防抖后状态变化，取消加载更多')
            }
        }, 300)
    }
}

/**
 * 核心功能：跳转到所属引文详情页
 * @param {string/number} quoteId - 引文ID（从评论通知数据中获取）
 */
const gotoQuoteDetail = (quoteId) => {
    if (!quoteId) {
        console.error('引文ID不存在，无法跳转')
        return
    }
    // 路由路径需根据项目实际路由配置调整（示例路径：/quote-detail/xxx）
    router.push(`/quote-detail/${quoteId}`)
    console.log(`跳转到引文详情页：quoteId=${quoteId}`)
}

// 工具函数：时间格式化（与点赞页面完全一致）
const formatTime = (timeString) => {
    if (!timeString) return ''
    const now = new Date()
    const createTime = new Date(timeString)
    const timeDiff = now - createTime

    if (timeDiff < 60 * 1000) return '刚刚'
    else if (timeDiff < 60 * 60 * 1000) return `${Math.floor(timeDiff / 60000)}分钟前`
    else if (timeDiff < 24 * 60 * 60 * 1000) return `${Math.floor(timeDiff / 3600000)}小时前`
    else if (timeDiff < 30 * 24 * 60 * 60 * 1000) return `${Math.floor(timeDiff / 86400000)}天前`
    else return createTime.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' })
}

// 返回上一页（与点赞页面完全一致）
const goBack = () => {
    router.back()
}

// 数据更新后检查滚动状态（与点赞页面一致）
watch(notifications, () => {
    setTimeout(() => {
        if (scrollContainer.value && loadingMore.value && !isInitialLoading.value) {
            handleScroll()
        }
    }, 300)
})
</script>

<style scoped>
/* 横向筛选栏（与点赞页面完全一致） */
.scrollbar-hide::-webkit-scrollbar {
    display: none;
}
.scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
}

/* 评论列表项（与点赞页面样式一致，强化点击反馈） */
.notification-list .bg-white {
    display: flex;
    align-items: center;
    min-height: 56px;
    border: 1px solid transparent;
}
.notification-list .bg-white:hover {
    border-color: #f0f0f0; /*  hover时轻微边框，提升交互感 */
}

/* 右侧原评论预览区（与点赞页面预览区样式一致） */
.w-14.h-14 {
    width: 3.5rem !important;
    height: 3.5rem !important;
    flex-shrink: 0;
}

/* 文本样式（与点赞页面完全一致） */
.line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}
.h-4 {
    height: 1rem !important;
}

/* 加载动画（与点赞页面完全一致） */
.w-4.h-4.border-2 {
    width: 1rem;
    height: 1rem;
    border-width: 1px;
}

/* 响应式适配（与点赞页面完全一致，确保多端样式统一） */
@media (max-width: 320px) {
    .px-3 {
        padding-left: 0.5rem;
        padding-right: 0.5rem;
    }
    .ml-2 {
        margin-left: 0.5rem;
    }
    .w-14.h-14 {
        width: 3rem !important;
        height: 3rem !important;
    }
    .text-sm {
        font-size: 0.75rem;
    }
    .text-xs {
        font-size: 0.625rem;
    }
    .notification-list .bg-white {
        min-height: 50px !important;
        padding: 0.375rem !important;
    }
    .pb-\[calc\(1\.5rem\+env\(safe-area-inset-bottom\)\)\] {
        padding-bottom: calc(1rem + env(safe-area-inset-bottom)) !important;
    }
    .h-\[calc\(100vh-100px\)\] {
        height: calc(100vh - 90px) !important;
    }
}
</style>
