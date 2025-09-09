<template>
    <!-- 1. 顶部返回栏（仿B站：置顶+返回+标题+全部已读） -->
    <div class="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm">
        <div class="h-14 flex items-center justify-between px-4">
            <!-- 返回按钮 -->
            <button @click="goBack" class="text-gray-900 p-2">
                <i class="iconfont icon-fanhui text-[20px]"></i>
            </button>
            <!-- 标题 -->
            <h1 class="text-lg text-gray-900">消息</h1>
            <!-- 全部已读按钮（右侧操作：新增红点+二次确认） -->
            <button
                @click="showConfirmDialog = true"
                class="px-2 py-1 relative"
                :disabled="unreadCount === 0"
                :class="unreadCount === 0 ? 'opacity-40 cursor-not-allowed' : 'text-gray-950 transition-colors'"
            >
                <i class="iconfont icon-qingchu text-[20px]"></i>
                <!-- 未读红点（仅unreadCount>0时显示） -->
                <span
                    v-if="unreadCount > 0"
                    class="unread-dot absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full"
                ></span>
            </button>
        </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="isLoading" class="fixed top-14 left-0 right-0 h-10 flex items-center justify-center bg-white">
        <i class="iconfont icon-loading animate-spin text-gray-500 mr-2"></i>
        <span class="text-sm text-gray-500">加载中...</span>
    </div>

    <!-- 主容器（顶部留14px高度给返回栏） -->
    <div class="pt-14 bg-gray-50 min-h-screen" :class="isLoading ? 'opacity-50' : ''">
        <!-- 2. 消息类型导航（仿B站：回复/赞/系统通知） -->
        <div class="bg-white border-b border-gray-100">
            <div class="flex justify-around py-4">
                <!-- 回复我的 -->
                <button @click="goToNotificationType('comment')" class="flex flex-col items-center gap-1">
                    <div class="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 relative">
                        <i class="iconfont icon-pinglun text-xl"></i>
                        <span
                            v-if="unreadTypeCountComment > 0"
                            class="absolute right-0.5 bottom-0.5 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center z-10"
                        >
                            {{ unreadTypeCountComment > 9 ? '9+' : unreadTypeCountComment }}
                        </span>
                    </div>
                    <span class="text-xs text-gray-700">回复我的</span>
                </button>

                <!-- 收到的赞 -->
                <button @click="goToNotificationType('like')" class="flex flex-col items-center gap-1">
                    <div class="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-red-500 relative">
                        <i class="iconfont icon-icon text-xl"></i>
                        <span
                            v-if="unreadTypeCountLike > 0"
                            class="absolute right-0 bottom-0.5 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center z-10"
                        >
                            {{ unreadTypeCountLike > 9 ? '9+' : unreadTypeCountLike }}
                        </span>
                    </div>
                    <span class="text-xs text-gray-700">收到的赞</span>
                </button>

                <!-- 系统通知 -->
                <button @click="goToNotificationType('system')" class="flex flex-col items-center gap-1">
                    <div class="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-500 relative">
                        <i class="iconfont icon-tongzhi text-xl"></i>
                        <span
                            v-if="unreadTypeCountSystem > 0"
                            class="absolute right-0.5 bottom-0.5 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items items-center justify-center z-10"
                        >
                            {{ unreadTypeCountSystem > 9 ? '9+' : unreadTypeCountSystem }}
                        </span>
                    </div>
                    <span class="text-xs text-gray-700">系统通知</span>
                </button>
            </div>
        </div>

        <!-- 3. 私聊对话框区域（完整实现：含搜索、分组、会话列表） -->
        <div class="mt-2 bg-white">
            <!-- 3.1 搜索栏 -->
            <div class="px-4 py-3 border-b border-gray-100">
                <div class="relative">
                    <i class="iconfont icon-sousuo absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-[16px]"></i>
                    <input
                        type="text"
                        v-model="searchKeyword"
                        placeholder="搜索聊天对象..."
                        class="w-full pl-10 pr-4 py-2 rounded-full bg-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                        @input="filterChatConversations"
                        :disabled="isLoading"
                    >
                </div>
            </div>

            <!-- 3.2 会话分组（最近聊天/常用联系人） -->
            <div class="px-4 py-2 text-xs text-gray-500 bg-gray-50">最近聊天</div>

            <!-- 3.3 私聊列表（对接后端接口数据） -->
            <div class="chat-list">
                <!-- 无会话时显示空状态 -->
                <div v-if="filteredChats.length === 0 && !isLoading" class="flex flex-col items-center justify-center py-10 text-gray-400">
                    <i class="iconfont icon-kongshuju text-[40px] mb-3"></i>
                    <p class="text-sm">暂无聊天记录</p>
                    <button @click="goToContactList" class="mt-4 px-4 py-1.5 bg-blue-500 text-white text-sm rounded-full">
                        找朋友聊天
                    </button>
                </div>

                <!-- 会话列表项 -->
                <div
                    v-for="chat in filteredChats"
                    :key="chat.id"
                    class="chat-item flex items-center px-4 py-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
                    @click="viewChatDetail(chat)"
                    :class="isCurrentChat(chat) ? 'bg-blue-50' : ''"
                >
                    <!-- 用户头像（带在线状态） -->
                    <div class="relative">
                        <img
                            :src="chat.targetAvatarUrl || defaultAvatar"
                            alt="用户头像"
                            class="w-12 h-12 rounded-full object-cover border-2"
                            :class="chat?.targetUser?.isOnline ? 'border-green-400' : 'border-transparent'"
                        >
                        <!-- 在线状态 -->
                        <span
                            v-if="chat?.targetUser?.isOnline"
                            class="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"
                        ></span>
                        <!-- 正在输入状态 -->
                        <span v-if="chat?.isTyping" class="absolute bottom-0 left-1/2 -translate-x-1/2 bg-white text-[10px] px-1.5 py-0.5 rounded-full text-gray-600">
                            正在输入...
                        </span>
                    </div>

                    <!-- 聊天内容（昵称+消息预览+时间） -->
                    <div class="flex-1 ml-3 min-w-0">
                        <div class="flex justify-between items-baseline">
                            <h3 class="text-sm font-medium text-gray-800 truncate">
                                {{ chat.targetNickname }}
                                <span v-if="chat?.targetUser?.isOfficial" class="ml-1 text-blue-500">
                                    <i class="iconfont icon-guanfang text-[12px]"></i>
                                </span>
                            </h3>
                            <span class="text-xs text-gray-400 ml-2">{{ formatChatTime(chat.lastMsgTime) }}</span>
                        </div>
                        <p class="text-xs text-gray-500 truncate mt-1">
                            <span v-if="chat?.lastMsgSenderId === store.state.user.id" class="text-gray-400">我：</span>
                            {{ getChatPreview(chat?.lastMsgContent, chat?.lastMsgType, chat?.isLastMsgOwner) }}
                        </p>
                    </div>

                    <!-- 未读标记+消息状态 -->
                    <div class="ml-2 flex flex-col items-end">
                        <!-- 未读计数 -->
                        <span
                            v-if="chat.unreadCount > 0"
                            class="w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center mb-1"
                        >
                            {{ chat.unreadCount > 9 ? '9+' : chat.unreadCount }}
                        </span>
                        <!-- 消息状态（已读/未读） -->
                        <i
                            v-if="chat?.lastMsgSenderId === store.state.user.id"
                            class="iconfont text-[14px]"
                            :class="chat.lastMsgIsRead ? 'text-blue-400 icon-yidu' : 'text-gray-300 icon-weidu'"
                        ></i>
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
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import axios from '@/api'
import CustomConfirmDialog from '@/components/CustomConfirmDialog.vue'
import { useNotificationStore } from '@/store/notification'
import { showToast } from "@/utils/toast.js";

// 状态管理与路由
const notificationStore = useNotificationStore()
const router = useRouter()
const store = useStore()

// 基础状态
const showConfirmDialog = ref(false)
const searchKeyword = ref('')
const defaultAvatar = '/images/default-avatar.jpg'
const chatConversations = ref([]) // 原始会话列表（接口返回）
const filteredChats = ref([])     // 筛选后会话列表（搜索用）
const pollInterval = ref(null)
const pollingIntervalTime = 30000 // 30秒轮询一次
const isLoading = ref(false)      // 加载状态

// 未读计数状态
const unreadCount = computed(() => notificationStore.unreadCount)
const unreadTypeCountComment = ref(0)
const unreadTypeCountLike = ref(0)
const unreadTypeCountSystem = ref(0)
// 轮询相关方法
const startPolling = () => {
    if (!pollInterval.value && store.state.user?.id) {
        pollInterval.value = setInterval(() => {
            fetchChatConversations()
            fetchUnreadCountByType()
        }, pollingIntervalTime)
    }
}
const stopPolling = () => {
    if (pollInterval.value) {
        clearInterval(pollInterval.value)
        pollInterval.value = null
    }
}
/**
 * 获取私聊会话列表（对接后端接口）
 */
const fetchChatConversations = async () => {
    try {
        const userId = store.state.user?.id
        if (!userId) return

        isLoading.value = true
        const response = await axios.get(`/dialog/session/list`, {
            params: {
                userId,
                pageNo: 1,
                pageSize: 10 // 分页获取最近10条会话
            }
        })

        if (response.data.code === 200) {
            chatConversations.value = response.data.data.records || []
            filteredChats.value = [...chatConversations.value] // 初始化筛选列表
        } else {
            showToast(`获取会话失败: ${response.data.msg || '未知错误'}`)
        }
    } catch (error) {
        console.error('获取私聊会话列表失败:', error)
        showToast('获取聊天记录失败，请检查网络')
    } finally {
        isLoading.value = false
    }
}
/**
 * 获取各类型未读计数
 */
const fetchUnreadCountByType = async () => {
    try {
        const userId = store.state.user?.id
        if (!userId) return

        const response = await axios.get(`/notifications/unread-count/${userId}`)

        if (response.data.code === 200) {
            const { commentCount, likeCount, systemCount, unreadCount } = response.data.data
            unreadTypeCountComment.value = commentCount || 0
            unreadTypeCountLike.value = likeCount || 0
            unreadTypeCountSystem.value = systemCount || 0
            notificationStore.setUnreadCount(unreadCount || 0) // 总未读=各类型之和
        }
    } catch (error) {
        console.error('获取未读计数失败:', error)
    }
}

// WebSocket会话更新监听
const listenWebSocketConversationUpdate = () => {
    const ws = store.state.webSocket
    if (ws && ws.readyState === WebSocket.OPEN) {
        ws.addEventListener('message', handleConversationUpdate)
    }
}

const removeWebSocketConversationUpdate = () => {
    const ws = store.state.webSocket
    if (ws) {
        ws.removeEventListener('message', handleConversationUpdate)
    }
}


// 生命周期钩子
onMounted(() => {
    startPolling()
    fetchChatConversations() // 获取私聊会话列表
    fetchUnreadCountByType() // 获取各类型未读计数

    // 监听WebSocket会话更新
    listenWebSocketConversationUpdate()
})

onUnmounted(() => {
    stopPolling()
    removeWebSocketConversationUpdate()
})

// 监听用户登录状态
watch(() => store.state.user, (newUser) => {
    if (newUser?.id) {
        startPolling()
        fetchChatConversations()
        fetchUnreadCountByType()
    } else {
        stopPolling()
        chatConversations.value = []
        filteredChats.value = []
        notificationStore.setUnreadCount(0)
        unreadTypeCountComment.value = 0
        unreadTypeCountLike.value = 0
        unreadTypeCountSystem.value = 0
    }
}, { immediate: true, deep: true })





const handleConversationUpdate = (event) => {
    try {
        const data = JSON.parse(event.data)
        // 处理会话更新、新消息、正在输入状态
        if (data.msgType === 'CONVERSATION_UPDATE') {
            const updatedChat = data.data
            // 更新会话列表中的对应会话
            const index = chatConversations.value.findIndex(c => c.id === updatedChat.id)
            if (index > -1) {
                chatConversations.value.splice(index, 1, updatedChat)
            } else {
                // 新增会话插入到列表头部
                chatConversations.value.unshift(updatedChat)
            }
            filterChatConversations() // 重新筛选
            fetchUnreadCountByType()  // 更新未读计数
        }
    } catch (error) {
        console.error('处理会话更新失败:', error)
    }
}

// 接口请求方法


/**
 * 标记全部消息为已读
 */
const handleConfirmMarkAll = async () => {
    try {
        const userId = store.state.user?.id
        if (!userId) return

        isLoading.value = true
        // 1. 标记系统通知/赞/回复为已读
        const notifyRes = await axios.post('/notifications/batch-read', {
            userId,
            type: 'ALL'
        })
        // 2. 标记所有私聊会话为已读
        const chatRes = await axios.post('/chat/batch-read', {
            userId,
            conversationIds: chatConversations.value.map(c => c.id) // 传递所有会话ID
        })

        if (notifyRes.data.code === 200 && chatRes.data.code === 200) {
            // 3. 更新本地状态
            notificationStore.setUnreadCount(0)
            unreadTypeCountComment.value = 0
            unreadTypeCountLike.value = 0
            unreadTypeCountSystem.value = 0
            chatConversations.value.forEach(chat => {
                chat.unreadCount = 0
                chat.lastMsgIsRead = true
            })
            filteredChats.value = [...chatConversations.value]
            showToast('全部消息已标记为已读')
        } else {
            throw new Error('部分操作失败，请重试')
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
 * 标记单个会话为已读
 */
const markConversationAsRead = async (conversationId) => {
    try {
        const userId = store.state.user?.id
        if (!userId || !conversationId) return

        await axios.post('/chat/batch-read', {
            userId,
            conversationIds: [conversationId]
        })

        // 更新本地未读计数
        const chatIndex = chatConversations.value.findIndex(c => c.id === conversationId)
        if (chatIndex > -1) {
            const unreadNum = chatConversations.value[chatIndex].unreadCount
            chatConversations.value[chatIndex].unreadCount = 0
            chatConversations.value[chatIndex].lastMsgIsRead = true
            // 更新总未读计数
            notificationStore.setUnreadCount(Math.max(0, unreadCount.value - unreadNum))
        }
        filterChatConversations()
    } catch (error) {
        console.error('标记会话已读失败:', error)
    }
}

// 业务逻辑方法
/**
 * 搜索筛选聊天会话
 */
const filterChatConversations = () => {
    if (!searchKeyword.value.trim()) {
        filteredChats.value = [...chatConversations.value]
        return
    }

    const keyword = searchKeyword.value.trim().toLowerCase()
    filteredChats.value = chatConversations.value.filter(chat =>
        (chat.targetNickname || '').toLowerCase().includes(keyword) ||
        (chat.lastMsgContent || '').toLowerCase().includes(keyword)
    )
}

/**
 * 跳转到私聊详情页
 */
const viewChatDetail = async (chat) => {
    // 1. 跳转前标记当前会话未读为已读（本地+接口）
    if (chat.unreadCount > 0) {
        await markConversationAsRead(chat.id)
    }

    // 2. 跳转私聊详情页
    await router.push({
        path: '/chat/detail',
        query: {
            sessionId: chat.id,
            targetUserId: chat.targetId,
            targetUserName: chat.targetNickname,
            targetUserAvatar: chat.targetAvatarUrl
        }
    })
}

/**
 * 判断是否为当前正在聊天的会话（用于高亮显示）
 */
const isCurrentChat = (chat) => {
    const currentConvId = router.currentRoute.value.query.sessionId
    return currentConvId && currentConvId === chat.id.toString() // 修正为chat.id（会话ID）
}

/**
 * 格式化聊天时间
 */
const formatChatTime = (timeStr) => {
    if (!timeStr) return ''

    const date = new Date(timeStr)
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const msgDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000)

    // 显示几分钟前（1小时内）
    if (now - date < 60 * 60 * 1000) {
        const minutes = Math.floor((now - date) / 60000)
        return minutes === 0 ? '刚刚' :`${minutes}分钟前`
    }
    // 今天：显示时分
    if (msgDate.getTime() === today.getTime()) {
        return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    }
    // 昨天：显示"昨天 时分"
    if (msgDate.getTime() === yesterday.getTime()) {
        return `昨天 ${date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`
    }
    // 今年：显示月日
    if (date.getFullYear() === now.getFullYear()) {
        return `${date.getMonth() + 1}-${date.getDate()}`
    }
    // 往年：显示年月日
    return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
}

/**
 * 获取聊天消息预览（处理特殊类型）
 */
const getChatPreview = (content, type, isLastMsgOwner) => {
    if (!content) return '无消息内容'

    switch (type) {
        case 'IMAGE':
            content =  '[图片]'
            break
        case 'FILE':
            content =  '[文件]'
             break
        case 'VOICE':
            content =  '[语音]'
             break
        case 'EMOJI':
            content =  '[表情]'
             break
        case 'SYSTEM':
            content =  `【系统通知】${content}`
            break
    }
    if (isLastMsgOwner === 1) {
        content = '我：' +  content
    }
    return content
}

// 导航方法
const goBack = () => {
    router.back()
}

const goToNotificationType = (type) => {
    router.push(`/notifications/type/${type}`)
}

const goToContactList = () => {
    router.push('/contacts')
}
</script>

<style scoped>
/* 基础样式 */
* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

/* 顶部栏样式 */
.shadow-sm {
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

/* 会话项样式 */
.chat-item {
    -webkit-tap-highlight-color: transparent;
}

.chat-item:hover {
    background-color: rgba(0, 0, 0, 0.02);
}

/* 未读标记样式 */
.bg-red-500 {
    background-color: #ef4444;
}

/* 图标样式 */
.icon-fanhui, .icon-qingchu {
    font-size: 18px;
}

.icon-pinglun, .icon-icon, .icon-tongzhi, .icon-sousuo {
    font-size: 16px;
}

.icon-kongshuju {
    font-size: 40px;
}

.icon-yidu, .icon-weidu, .icon-loading {
    font-size: 14px;
}

.icon-guanfang {
    font-size: 12px;
}

/* 文本样式 */
.text-xs {
    font-size: 12px;
}

.text-sm {
    font-size: 14px;
}

.text-lg {
    font-size: 16px;
}

.truncate {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

/* 输入框样式 */
input:focus {
    outline: none;
}

/* 空状态样式 */
.empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 20px 0;
    color: #9ca3af;
}

/* 加载动画 */
.animate-spin {
    animation: spin 1s linear infinite;
}

@keyframes spin {
    from {
        transform: rotate(0deg);
    }
    to {
        transform: rotate(360deg);
    }
}

/* 响应式适配 */
@media (max-width: 320px) {
    .chat-item .w-12 {
        width: 10px;
        height: 10px;
    }

    .chat-item .ml-3 {
        margin-left: 8px;
    }

    .text-xs {
        font-size: 11px;
    }
}
</style>
