<template>
    <div class="min-h-screen flex flex-col">
        <!-- 1. 顶部返回栏（保持现有样式） -->
        <div class="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100">
            <div class="h-12 flex items-center justify-between px-4">
                <button @click="goBack" class="p-2 text-gray-800 flex items-center">
                    <i class="iconfont icon-fanhui1" style="font-size: 1.5rem !important;"></i>
                </button>
                <h1 class="text-lg font-semibold text-gray-900">收到的赞</h1>
                <button class="p-2 text-sm font-medium text-gray-800 flex items-center">
                    消息管理
                </button>
            </div>

            <!-- 横向筛选栏（保持现有样式） -->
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

        <!-- 主内容区：核心修复→补全滚动容器必要样式（高度+底部安全区） -->
        <div
            class="pt-[100px] pb-[calc(1.5rem+env(safe-area-inset-bottom))] bg-gray-50 h-[calc(100vh-100px)] overflow-y-auto flex-1"
            ref="scrollContainer"
            @scroll="handleScroll"
            style="
                flex: 1;
                overflow-y: auto !important;
                max-height: calc(100vh - 20px) !important; /* 强制容器最大高度=屏幕高度-顶部栏 */
                height: calc(100vh - 20px) !important; /* 固定高度，避免拉伸 */
            "
        >
            <!-- 加载状态（保持现有） -->
            <div v-if="loading && notifications.length === 0" class="flex flex-col items-center justify-center py-16">
                <div class="w-6 h-6 border-3 border-gray-200 border-t-gray-800 rounded-full animate-spin mb-2"></div>
                <p class="text-xs text-gray-500">加载点赞通知中...</p>
            </div>

            <!-- 空状态（保持现有） -->
            <div v-else-if="notifications.length === 0 && !loading" class="flex flex-col items-center justify-center py-16 px-4">
                <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                    <i class="iconfont icon-icon text-amber-500 text-2xl"></i>
                </div>
                <h3 class="text-base font-medium text-gray-800 mb-1">暂无点赞通知</h3>
                <p class="text-xs text-gray-500">有人赞你的内容时，会在这里显示</p>
            </div>

            <!-- 点赞通知列表：确保内容高度足够触发滚动 -->
            <div v-else class="notification-list px-3">
                <div
                    v-for="(notify, idx) in notifications"
                    :key="notify.id"
                    class="flex items-center justify-between py-2 px-2 bg-white rounded-lg mb-1.5"
                    style="min-height: 56px;"
                >
                    <!-- 左侧：用户头像 -->
                    <div class="w-8 h-8 flex-shrink-0">
                        <img
                            :src="notify?.content?.operatorUserAvatar || '/images/default-avatar.jpg'"
                            alt="用户头像"
                            class="w-full h-full rounded-full object-cover"
                        >
                    </div>

                    <!-- 中间：用户信息+通知内容 -->
                    <div class="flex-1 ml-2.5">
                        <p class="text-sm leading-tight truncate">
                            <span class="font-medium text-gray-800">{{ notify?.content?.operatorUserName || '未知用户' }}</span>
                            <span class="text-gray-600 ml-1">{{ getLikeActionText(notify.action) }}</span>
                        </p>
                        <p class="text-xs text-gray-500 mt-0.5 h-4">
                            {{ formatTime(notify.createdTime) || ' ' }}
                        </p>
                    </div>

                    <!-- 右侧：内容预览 -->
                    <div class="w-14 h-14 flex-shrink-0 ml-2 rounded-md overflow-hidden flex items-center justify-center bg-gray-50 p-1">
                        <template v-if="notify.targetImage">
                            <img
                                :src="notify.targetImage"
                                alt="内容缩略图"
                                class="w-full h-full object-cover"
                            >
                        </template>
                        <template v-else>
                            <p class="text-xs text-gray-600 line-clamp-2 leading-tight">
                                {{ notify?.content?.content || '内容已删除' }}
                            </p>
                        </template>
                    </div>
                </div>

                <!-- 加载更多状态：确保可见性 -->
                <div v-if="loadingMore" class="flex items-center justify-center py-4 px-3">
                    <div class="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin mr-2"></div>
                    <p class="text-xs text-gray-500">加载更多...</p>
                </div>

                <!-- 无更多数据：确保可见性 -->
                <div v-if="!hasMore && !loadingMore" class="flex items-center justify-center py-4 px-3">
                    <p class="text-xs text-gray-400">没有更多通知了</p>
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

const router = useRouter()
const store = useStore()

const scrollContainer = ref(null)

// 状态锁管理（优先级：请求锁 > 初始加载锁 > 加载状态）
const isRequesting = ref(false)       // 并发请求锁（最高优先级）
const isInitialLoading = ref(true)    // 初始加载锁（首次加载/筛选切换时生效）
const scrollDebounceTimer = ref(null) // 滚动防抖定时器

// 筛选相关状态（保持不变）
const filterOptions = ref([
    { label: '全部', value: 'ALL' },
    { label: '文案', value: 'LIKE_QUOTE' },
    { label: '评论', value: 'LIKE_COMMENT' }
])
const activeFilter = ref('ALL')

// 列表与分页状态（保持不变）
const notifications = ref([])
const loading = ref(false)
const loadingMore = ref(false)
const page = ref(1)
const size = ref(20)
const hasMore = ref(true)

// 初始化：强制绑定滚动事件+验证容器存在性
onMounted(async () => {
    try {
        await fetchNotifications() // 首次加载数据
        await nextTick() // 等待DOM渲染完成再操作

        // 核心修复1：验证并强制绑定滚动事件
        if (scrollContainer.value) {
            // 先解绑再绑定，避免重复绑定导致多次触发
            scrollContainer.value.removeEventListener('scroll', handleScroll)
            scrollContainer.value.addEventListener('scroll', handleScroll)
            console.log('滚动事件已成功绑定')
        } else {
            console.error('滚动容器不存在，无法绑定滚动事件')
        }
    } finally {
        isInitialLoading.value = false // 无论成功失败，释放初始加载锁
    }
})

// 销毁：确保清除定时器和事件（避免内存泄漏）
onUnmounted(() => {
    if (scrollDebounceTimer.value) clearTimeout(scrollDebounceTimer.value)
    if (scrollContainer.value) {
        scrollContainer.value.removeEventListener('scroll', handleScroll)
    }
})

/**
 * 分页数据请求：增加日志打印，便于调试
 * @param {boolean} isLoadMore - 是否为加载更多（默认：首次加载）
 */
const fetchNotifications = async (isLoadMore = false) => {
    // 1. 前置校验：避免无效请求
    if (isRequesting.value || (isLoadMore && !hasMore.value)) {
        console.log('请求被拦截：正在请求中或无更多数据')
        return
    }

    // 2. 状态更新：标记加载中
    isRequesting.value = true
    isLoadMore ? (loadingMore.value = true) : (loading.value = true)
    console.log(`开始请求数据：page=${page.value}, isLoadMore=${isLoadMore}`)

    try {
        // 3. 用户身份校验
        const userId = store.state.user?.id
        if (!userId) {
            console.log('用户未登录，跳转至首页')
            await router.push('/')
            return
        }

        // 4. 请求参数
        const params = {
            userId,
            action: activeFilter.value === 'ALL' ? '' : activeFilter.value,
            type: 'LIKE',
            page: page.value,
            size: size.value
        }

        // 5. 发起请求
        const response = await axios.post('/notifications/user', params)
        const { code, data: resData } = response.data

        if (code === 200 && resData) {
            const { records = [], total = 0 } = resData
            console.log(`请求成功：获取${records.length}条数据，总条数${total}`)

            // 6. 数据去重
            const uniqueRecords = isLoadMore
                ? [...notifications.value, ...records.filter(newItem =>
                    !notifications.value.some(existItem => existItem.id === newItem.id)
                )]
                : records

            // 7. 更新列表数据+判断是否有更多
            notifications.value = uniqueRecords
            await readMark()
            hasMore.value = uniqueRecords.length < total
            console.log(`数据更新完成：当前${uniqueRecords.length}条，是否有更多${hasMore.value}`)
        } else {
            console.log('请求成功但无有效数据')
            hasMore.value = false
        }
    } catch (error) {
        console.error('加载点赞通知失败:', error)
        hasMore.value = false
    } finally {
        // 8. 释放锁+清除加载状态
        isRequesting.value = false
        isLoadMore ? (loadingMore.value = false) : (loading.value = false)
        console.log('请求结束，释放状态锁')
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
 * 筛选切换：重置状态+重新加载
 * @param {string} filterValue - 选中的筛选值
 */
const handleFilterChange = (filterValue) => {
    if (activeFilter.value === filterValue) return

    console.log(`切换筛选条件：${filterValue}`)
    // 1. 重置分页相关状态
    activeFilter.value = filterValue
    page.value = 1
    notifications.value = []
    hasMore.value = true
    isInitialLoading.value = true

    // 2. 重新加载数据
    fetchNotifications().then(async () => {
        await nextTick()
        // 3. 重置滚动位置
        if (scrollContainer.value) {
            scrollContainer.value.scrollTop = 0
            console.log('筛选切换后重置滚动位置至顶部')
        }
        isInitialLoading.value = false
    })
}

/**
 * 滚动事件处理：核心修复→优化滚动参数计算+增加日志调试
 */
const handleScroll = () => {
    // 1. 前置校验：拦截无效触发
    const isInvalid = [
        isRequesting.value,        // 正在请求中
        isInitialLoading.value,    // 初始加载/筛选切换中
        loading.value,             // 首次加载中
        loadingMore.value,         // 加载更多中
        !hasMore.value,            // 没有更多数据
        !scrollContainer.value     // 滚动容器不存在
    ].some(condition => condition)

    if (isInvalid) {
        console.log('滚动事件被拦截：', {
            isRequesting: isRequesting.value,
            isInitialLoading: isInitialLoading.value,
            hasMore: hasMore.value
        })
        return
    }

    // 2. 计算滚动参数（核心：确保参数获取正确）
    const { scrollTop, clientHeight, scrollHeight } = scrollContainer.value
    const triggerThreshold = 200 // 距离底部200px触发加载
    const isNearBottom = scrollTop + clientHeight >= scrollHeight - triggerThreshold
    const isScrollable = scrollHeight > clientHeight + 10 // 内容可滚动（容差10px）

    // 打印滚动参数，便于调试
    console.log('滚动参数：', {
        scrollTop,
        clientHeight,
        scrollHeight,
        isNearBottom,
        isScrollable
    })

    // 3. 防抖处理：避免滚动过程中多次触发
    if (scrollDebounceTimer.value) clearTimeout(scrollDebounceTimer.value)

    if (isScrollable && isNearBottom) {
        scrollDebounceTimer.value = setTimeout(() => {
            // 4. 最终校验：防抖期间状态可能变化
            if (!isRequesting.value && hasMore.value) {
                page.value += 1
                console.log(`触发加载更多：page=${page.value}`)
                fetchNotifications(true)
            } else {
                console.log('防抖后状态变化，取消加载更多')
            }
        }, 300)
    }
}

// 工具函数：格式化点赞行为文本（保持不变）
const getLikeActionText = (actionType) => {
    const actionMap = {
        'LIKE_POST': '赞了你的动态',
        'LIKE_COMMENT': '赞了你的评论',
        'LIKE_QUOTE': '赞了你的引文',
        'LIKE_REPLY': '赞了你的回复'
    }
    return actionMap[actionType] || '赞了你的内容'
}

// 工具函数：格式化时间（保持不变）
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

// 返回上一页（保持不变）
const goBack = () => {
    router.back()
}

// 数据更新后重新检查滚动状态
watch(notifications, () => {
    setTimeout(() => {
        if (scrollContainer.value && loadingMore.value && !isInitialLoading.value) {
            handleScroll()
        }
    }, 300)
})
</script>

<style scoped>
/* 横向筛选栏 */
.scrollbar-hide::-webkit-scrollbar {
    display: none;
}
.scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
}

/* 通知列表项：确保高度稳定，避免布局跳动 */
.notification-list .bg-white {
    display: flex;
    align-items: center;
    min-height: 56px;
    border: 1px solid transparent; /* 防止内容溢出导致空白 */
}

/* 右侧预览区（保持不变） */
.w-14.h-14 {
    width: 3.5rem !important;
    height: 3.5rem !important;
    flex-shrink: 0;
}

/* 文本样式（保持不变） */
.truncate {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.h-4 {
    height: 1rem !important;
}

/* 加载动画（保持不变） */
.w-4.h-4.border-2 {
    width: 1rem;
    height: 1rem;
    border-width: 1px;
}

/* 响应式适配：确保小屏幕滚动正常 */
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
    /* 小屏幕下调整底部安全区间距 */
    .pb-\[calc\(1\.5rem\+env\(safe-area-inset-bottom\)\)\] {
        padding-bottom: calc(1rem + env(safe-area-inset-bottom)) !important;
    }
    /* 确保小屏幕滚动容器高度正确 */
    .h-\[calc\(100vh-100px\)\] {
        height: calc(100vh - 90px) !important;
    }
}
</style>