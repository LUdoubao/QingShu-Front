<template>
    <!-- 顶部导航栏 -->
    <NavBar class="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-none" />

    <!-- 主容器 - 两栏式结构 居中显示 -->
    <div class="min-h-screen bg-gray-50 pt-6 w-full">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex flex-col lg:flex-row gap-8 py-4">
                <div class="w-full lg:w-60 flex-shrink-0">

                </div>
                <!-- 左侧主内容区 - 占据主要宽度，增加左侧留白 -->
                <div class="flex-1">
                    <!-- 通知中心标题栏 -->
                    <div class="mb-6 pl-1"> <!-- 轻微左移修正对齐 -->
                        <div class="flex justify-between items-center">
                            <h1 class="text-2xl font-bold text-gray-900">通知中心</h1>
                            <div class="flex items-center gap-6">
                                <!-- 全部已读按钮 -->
                                <button
                                    @click="showConfirmDialog = true"
                                    class="px-4 py-1.5 text-sm"
                                    :disabled="unreadCount === 0"
                                    :class="unreadCount === 0
                                        ? 'opacity-40 cursor-not-allowed text-gray-500'
                                        : 'text-blue-600 hover:text-blue-800 transition-colors'"
                                >
                                    全部已读
                                </button>

                                <!-- 全部分类下拉菜单 -->
                                <div class="relative" @click.stop>
                                    <button
                                        class="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
                                        @click="showCategoryDropdown = !showCategoryDropdown"
                                    >
                                        <span>全部分类</span>
                                        <i class="iconfont icon-icon-arrow-down text-xs"></i>
                                    </button>

                                    <!-- 下拉菜单内容 -->
                                    <div
                                        v-if="showCategoryDropdown"
                                        class="absolute right-0 mt-1 w-56 bg-white rounded-md shadow-lg border border-gray-200 z-50"
                                    >
                                        <ul>
                                            <li
                                                v-for="category in notificationCategories"
                                                :key="category.value"
                                                class="px-4 py-2.5 text-sm hover:bg-gray-50 cursor-pointer transition-colors"
                                                :class="currentCategory === category.value ? 'bg-blue-50 text-blue-600' : 'text-gray-700'"
                                                @click="filterByCategory(category.value)"
                                            >
                                                {{ category.label }}
                                                <span v-if="category.count > 0" class="ml-2 inline-flex items-center justify-center w-5 h-5 rounded-full bg-orange-100 text-orange-600 text-xs">
                                                    {{ category.count > 99 ? '99+' : category.count }}
                                                </span>
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <p class="text-gray-500 mt-2">最近收到的通知</p>
                    </div>

                    <!-- 加载状态 -->
                    <div v-if="isLoading" class="py-12 flex items-center justify-center">
                        <i class="iconfont icon-jiazai animate-spin text-gray-500 mr-2"></i>
                        <span class="text-sm text-gray-500">加载中...</span>
                    </div>

                    <!-- 通知列表容器：增加背景和圆角，与侧边栏视觉统一 -->
                    <div class="bg-white rounded-xl p-4 shadow-sm">
                        <!-- 通知列表 -->
                        <div v-if="!isLoading" class="space-y-4">
                            <!-- 无通知时显示空状态 -->
                            <div v-if="filteredNotifications.length === 0" class="py-20 flex flex-col items-center justify-center text-gray-400">
                                <i class="iconfont icon-kongshuju text-[60px] mb-4"></i>
                                <p class="text-lg">暂无通知</p>
                            </div>

                            <!-- 按日期分组显示通知 -->
                            <template v-else>
                                <div class="space-y-6">
                                    <div v-for="(group, date) in groupedNotifications" :key="date">
                                        <!-- 日期分组标题 -->
                                        <div class="mb-3 pl-2"> <!-- 日期标题左移，增加层次感 -->
                                            <h3 class="text-sm font-medium text-gray-900">{{ formatDateGroup(date) }}</h3>
                                        </div>

                                        <!-- 通知项列表 -->
                                        <div class="space-y-1">
                                            <div
                                                v-for="notification in group"
                                                :key="notification.id"
                                                class="px-4 py-3 hover:bg-gray-50 transition-colors cursor-pointer rounded-md"
                                                :class="!isRead(notification) ? '' : ''"
                                                @click="markAsRead(notification)"
                                            >
                                                <div class="flex">
                                                    <!-- 通知类型图标 -->
                                                    <div class="flex-shrink-0">
                                                        <div
                                                            class="w-8 h-8 rounded-full flex items-center justify-center"
                                                            :class="getCategoryColor(notification.type)"
                                                        >
                                                            <i class="iconfont" :class="getCategoryIcon(notification.type)"></i>
                                                        </div>
                                                    </div>

                                                    <!-- 通知内容 -->
                                                    <div class="ml-4 flex-1 min-w-0">
                                                        <div class="flex justify-between items-start">
                                                            <p class="text-sm text-gray-900">
                                                                <!-- 动态生成通知标题 -->
                                                                <component
                                                                    :is="getNotificationTitleComponent(notification)"
                                                                    :notification="notification"
                                                                />
                                                            </p>
                                                            <!-- 新增：标题右侧显示时分 -->
                                                            <span class="text-xs text-gray-500 ml-2">
                                                                {{ formatNotificationTime(notification.createdTime) }}
                                                              </span>
                                                        </div>

                                                        <!-- 通知详情内容 -->
                                                        <p v-if="getNotificationContent(notification)" class="text-sm text-gray-600 mt-1 line-clamp-2">
                                                            {{ getNotificationContent(notification) }}
                                                        </p>

                                                        <!-- 未读标识 -->
                                                        <span v-if="!isRead(notification)" class="inline-block w-2 h-2 rounded-full bg-orange-500 mt-2 ml-0"></span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </template>
                        </div>

                        <!-- 加载更多 -->
                        <div v-if="hasMore && filteredNotifications.length > 0" class="mt-8 text-center">
                            <button
                                @click="loadMore"
                                class="px-6 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                            >
                                加载更多
                            </button>
                        </div>
                    </div>
                </div>

                <!-- 右侧侧边栏 - 固定宽度，与主内容区保持视觉平衡 -->
                <div class="w-full lg:w-80 flex-shrink-0">
                    <div class="sticky top-20 space-y-6">
                        <!-- 推荐关注 -->
                        <div class="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                            <div class="px-5 py-4 border-b border-gray-100">
                                <h3 class="font-medium text-gray-900">推荐关注</h3>
                            </div>

                            <div class="divide-y divide-gray-100">
                                <p v-if="recommendedUsers.length === 0" class="p-5 text-center text-gray-500">暂无数据</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- 全部已读确认弹窗 -->
    <CustomConfirmDialog
        title="一键已读"
        content="确定清除全部新消息提醒？"
        confirmText="确定"
        cancelText="取消"
        :visible="showConfirmDialog"
        @confirm="handleConfirmMarkAll"
        @cancel="showConfirmDialog = false"
        @close="showConfirmDialog = false"
    />
</template>
<script setup>
import { ref, computed, onMounted, watch, h } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import axios from '@/api'
import CustomConfirmDialog from '@/components/CustomConfirmDialog.vue'
import { useNotificationStore } from '@/store/notification'
import { showToast } from "@/utils/toast.js";
import NavBar from "@/components/NavBar.vue";

// 状态管理与路由
const notificationStore = useNotificationStore()
const router = useRouter()
const store = useStore()

// 基础状态
const showConfirmDialog = ref(false)
const showCategoryDropdown = ref(false)
const currentCategory = ref('all')
const isLoading = ref(false)
const pageNo = ref(1)
const pageSize = ref(10)
const hasMore = ref(true)

// 通知分类（与接口返回类型匹配）
const notificationCategories = ref([
    { label: '全部', value: 'all', count: 0 },
    { label: '回复我的', value: 'COMMENT', count: 0 },
    { label: '收到的赞', value: 'LIKE', count: 0 },
    { label: '系统通知', value: 'SYSTEM', count: 0 },
    // { label: '关注我的', value: 'FOLLOW', count: 0 },
    // { label: '邀请', value: 'INVITE', count: 0 },
    // { label: '提到我的', value: 'MENTION', count: 0 }
])

// 通知数据
const notifications = ref([])
const filteredNotifications = ref([])

// 推荐关注用户
const recommendedUsers = ref([

])

// 未读计数
const unreadCount = computed(() => notificationStore.unreadCount)

// 按日期分组的通知（修复时区问题）
const groupedNotifications = computed(() => {
    const groups = {};
    filteredNotifications.value.forEach(notification => {
        const d = new Date(notification.createdTime);
        // 提取本地时间的年、月、日（补0确保格式一致，如 10月2日 → "2025-10-02"）
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0'); // 月份从0开始，需+1
        const day = String(d.getDate()).padStart(2, '0');
        const localDate = `${year}-${month}-${day}`; // 本地日期，如 "2025-10-02"

        if (!groups[localDate]) groups[localDate] = [];
        groups[localDate].push(notification);
    });
    return groups;
});

/**
 * 获取通知列表
 */
const fetchNotifications = async (loading = true, reset = false) => {
    try {
        const userId = store.state.user?.id
        if (!userId) return

        if (loading) isLoading.value = true
        if (reset) {
            pageNo.value = 1
            hasMore.value = true
        }
        if (!hasMore.value && !reset) return

        const params = {
            userId,
            action: '',
            type: currentCategory.value === 'all' ? '' : currentCategory.value,
            page: pageNo.value,
            size: pageSize.value
        }
        const response = await axios.post(`/notifications/user`, params)

        if (response.data.code === 200) {
            const data = response.data.data
            notifications.value = reset
                ? (data.records || [])
                : [...notifications.value, ...(data.records || [])]

            hasMore.value = pageNo.value * pageSize.value < data.total
            filterNotifications()
            updateCategoryCounts()
        }
    } catch (error) {
        console.error('获取通知列表失败:', error)
        showToast('获取通知失败，请检查网络')
    } finally {
        isLoading.value = false
    }
}

/**
 * 获取未读计数
 */
const fetchUnreadCount = async () => {
    try {
        const userId = store.state.user?.id
        if (!userId) return

        const response = await axios.get(`/notifications/unread-count/${userId}`)
        if (response.data.code === 200) {
            const counts = response.data.data
            notificationCategories.value = notificationCategories.value.map(cat => {
                if (cat.value === 'all') return { ...cat, count: counts.total || 0 }
                return { ...cat, count: counts[cat.value.toLowerCase() + 'Count'] || 0 }
            })
            notificationStore.setUnreadCount(counts.total || 0)
        }
    } catch (error) {
        console.error('获取未读计数失败:', error)
    }
}

/**
 * 按分类筛选通知
 */
const filterByCategory = (category) => {
    currentCategory.value = category
    showCategoryDropdown.value = false
    fetchNotifications(true, true)
}

/**
 * 筛选通知（本地筛选）
 */
const filterNotifications = () => {
    filteredNotifications.value = currentCategory.value === 'all'
        ? [...notifications.value]
        : notifications.value.filter(item => item.type === currentCategory.value)
}

/**
 * 更新分类计数
 */
const updateCategoryCounts = () => {
    const counts = {
        all: notifications.value.length,
        COMMENT: 0,
        LIKE: 0,
        SYSTEM: 0,
        FOLLOW: 0,
        INVITE: 0,
        MENTION: 0
    }
    notifications.value.forEach(item => {
        if (counts[item.type] !== undefined) counts[item.type]++
    })
    notificationCategories.value = notificationCategories.value.map(cat => ({
        ...cat,
        count: counts[cat.value] || 0
    }))
}

/**
 * 加载更多通知
 */
const loadMore = () => {
    if (!isLoading.value && hasMore.value) {
        pageNo.value++
        fetchNotifications(true, false)
    }
}

/**
 * 判断通知是否已读（接口中status=0未读，1已读）
 */
const isRead = (notification) => notification.status === 1

/**
 * 标记单条通知为已读
 */
const markAsRead = async (notification) => {
    if (isRead(notification)) {
        goToNotificationTarget(notification)
        return
    }

    try {
        isLoading.value = true
        const response = await axios.get(`/notifications/${notification.id}/read`)
        if (response.data.code === 200) {
            const index = notifications.value.findIndex(item => item.id === notification.id)
            if (index !== -1) {
                notifications.value[index].status = 1
                filterNotifications()
                await fetchUnreadCount()
            }
            goToNotificationTarget(notification)
        }
    } catch (error) {
        console.error('标记通知为已读失败:', error)
        showToast('操作失败，请重试')
    } finally {
        isLoading.value = false
    }
}

/**
 * 跳转到通知对应的目标页面
 */
const goToNotificationTarget = (notification) => {
    // if (notification.sourceType && notification.sourceId) {
    //     router.push(`/${notification.sourceType}/${notification.sourceId}`)
    // } else {
    //     showToast('功能开发中')
    // }
    showToast('功能开发中')
}

/**
 * 标记全部通知为已读
 */
const handleConfirmMarkAll = async () => {
    try {
        const userId = store.state.user?.id
        if (!userId) return

        isLoading.value = true
        const response = await axios.post(`/notifications/batch-read`, {
            type: currentCategory.value === 'all' ? '' : currentCategory.value
        })
        if (response.data.code === 200) {
            notifications.value = notifications.value.map(item => ({ ...item, status: 1 }))
            filterNotifications()
            fetchUnreadCount()
            showToast('全部通知已标记为已读')
        }
    } catch (error) {
        console.error('标记全部已读失败:', error)
        showToast('操作失败，请重试')
    } finally {
        isLoading.value = false
        showConfirmDialog.value = false
    }
}

/**
 * 获取分类对应的图标
 */
const getCategoryIcon = (type) => {
    switch(type) {
        case 'COMMENT': return 'icon-pinglun text-xl'
        case 'LIKE': return 'icon-icon text-xl'
        case 'SYSTEM': return 'icon-tongzhi text-xl'
        case 'FOLLOW': return 'icon-guanzhu text-xl'
        case 'INVITE': return 'icon-yaoqing text-xl'
        case 'MENTION': return 'icon-tiwen text-xl'
        default: return 'icon-notification text-xl'
    }
}

/**
 * 获取分类对应的颜色
 */
const getCategoryColor = (type) => {
    switch(type) {
        case 'COMMENT': return 'bg-blue-50 text-blue-500'
        case 'LIKE': return 'bg-red-50 text-red-500'
        case 'SYSTEM': return 'bg-amber-50 text-amber-500'
        case 'FOLLOW': return 'bg-green-50 text-green-500'
        case 'INVITE': return 'bg-purple-50 text-purple-500'
        case 'MENTION': return 'bg-teal-50 text-teal-500'
        default: return 'bg-gray-50 text-gray-500'
    }
}

/**
 * 动态生成通知标题组件
 */
const getNotificationTitleComponent = (notification) => {
    const { type, content, title,action } = notification
    switch(type) {
        case 'COMMENT':
            if (action === 'REPLY_COMMENT') {
                return () => h('span', null, [
                    h('span', { class: 'font-medium' }, content.operatorUserName),
                    h('span', { class: 'mx-1 text-gray-500' }, '回复了你的评论：')
                ])
            }
            return () => h('span', null, [
                h('span', { class: 'font-medium' }, content.operatorUserName),
                h('span', { class: 'mx-1 text-gray-500' }, '评论了你的内容：')
            ])
        case 'LIKE':
            if (action === 'LIKE_COMMENT') {
                return () => h('span', null, [
                    h('span', { class: 'font-medium' }, content.operatorUserName),
                    h('span', { class: 'mx-1 text-gray-500' }, '点赞了你的评论：')
                ])
            }
            return () => h('span', null, [
                h('span', { class: 'font-medium' }, content.operatorUserName),
                h('span', { class: 'mx-1 text-gray-500' }, '点赞了你的内容')
            ])
        case 'SYSTEM':
            return () => h('span', null, [
                h('span', { class: 'font-medium text-gray-900' }, title || '系统通知')
            ])
        case 'FOLLOW':
            return () => h('span', null, [
                h('span', { class: 'font-medium' }, content.operatorUserName),
                h('span', { class: 'mx-1 text-gray-500' }, '关注了你')
            ])
        case 'INVITE':
            return () => h('span', null, [
                h('span', { class: 'font-medium' }, content.operatorUserName),
                h('span', { class: 'mx-1 text-gray-500' }, '邀请你回答问题')
            ])
        case 'MENTION':
            return () => h('span', null, [
                h('span', { class: 'font-medium' }, content.operatorUserName),
                h('span', { class: 'mx-1 text-gray-500' }, '提到了你')
            ])
        default:
            return () => h('span', null, '通知消息')
    }
}

/**
 * 获取通知详情内容
 */
const getNotificationContent = (notification) => {
    const { type, content, action } = notification
    switch(type) {
        case 'COMMENT':
            return content.content
        case 'LIKE':
            return content.content
        case 'SYSTEM':
            if (action === 'VERIFY_QUOTE' ) {
                return content.quoteContent
            }
            if (action === 'AUDIT_QUOTE') {
                if (content.result === 'APPROVED') {
                    return `【审核通过】${content.quoteContent ? `内容：${content.quoteContent}` : ''}`
                }
                return `【审核未通过】原因：${content.reason || ''} ${content.quoteContent ? `内容：${content.quoteContent}` : ''}`
            }
        case 'INVITE':
            return content.content
        default:
            return ''
    }
}

/**
 * 格式化通知时间
 */
const formatNotificationTime = (timeStr) => {
    const date = new Date(timeStr);
    const hours = String(date.getHours()).padStart(2, '0'); // 补零，确保2位
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
};
/**
 * 格式化日期分组显示
 */
const formatDateGroup = (dateStr) => {
    const date = new Date(dateStr)
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    const dateToCheck = new Date(date.getFullYear(), date.getMonth(), date.getDate())

    if (dateToCheck.getTime() === today.getTime()) return '今天'
    if (dateToCheck.getTime() === yesterday.getTime()) return '昨天'
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
}

// 生命周期钩子
onMounted(() => {
    fetchNotifications(true, true)
    fetchUnreadCount()
})

// 监听用户登录状态
watch(() => store.state.user, (newUser) => {
    if (newUser?.id) {
        fetchNotifications(true, true)
        fetchUnreadCount()
    } else {
        notifications.value = []
        filteredNotifications.value = []
        notificationStore.setUnreadCount(0)
        notificationCategories.value.forEach(cat => cat.count = 0)
    }
}, { immediate: true, deep: true })
</script>

<style scoped>
/* 基础样式调整 */
* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

/* 顶部栏样式优化 */
.border-b {
    border-bottom-width: 1px;
}

.border-gray-200 {
    border-color: #e5e7eb;
}

/* 图标样式补充 */
.icon-guanfang {
    font-size: 12px;
}

.icon-hot {
    font-size: 12px;
}

/* 文本样式调整 */
.text-gray-900 {
    color: #111827;
}

/* 背景色调整 - 整体改为白色背景 */
.bg-white {
    background-color: #ffffff;
}

/* 通知项样式优化 */
.rounded-md {
    border-radius: 0.375rem;
}

/* 间距调整 */
.mt-6 {
    margin-top: 1.5rem;
}

.mb-6 {
    margin-bottom: 1.5rem;
}

.py-3 {
    padding-top: 0.75rem;
    padding-bottom: 0.75rem;
}

.px-4 {
    padding-left: 1rem;
    padding-right: 1rem;
}

/* 按钮样式优化 */
.bg-blue-50 {
    background-color: #eff6ff;
}

.bg-blue-100 {
    background-color: #dbeafe;
}

.bg-gray-50 {
    background-color: #f9fafb;
}

.bg-gray-100 {
    background-color: #f3f4f6;
}

/* 加载动画 */
.animate-spin {
    animation: spin 1s linear infinite;
}

@keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}

/* 响应式调整 */
@media (max-width: 1024px) {
}

@media (max-width: 768px) {
    .max-w-3xl {
        max-width: 100%;
    }
    .px-6 {
        padding-left: 1rem;
        padding-right: 1rem;
    }
}
</style>