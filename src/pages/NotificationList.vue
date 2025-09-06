<template>
    <!-- 1. 顶部返回栏（仿B站：置顶+返回+标题+全部已读） -->
    <div class="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm">
        <div class="h-14 flex items-center justify-between px-4">
            <!-- 返回按钮 -->
            <button @click="goBack" class="text-gray-900 p-2">
                <i class="iconfont icon-fanhui text-[20px]"></i>
            </button>
            <!-- 标题 -->
            <h1 class="text-lg  text-gray-900">消息</h1>
            <!-- 全部已读按钮（右侧操作：新增红点+二次确认） -->
            <button
                @click="showConfirmDialog = true"
                class="px-2 py-1 relative"
            :disabled="unreadCount === 0"
            :class="unreadCount === 0 ? 'opacity-40 cursor-not-allowed' : 'text-gray-950 transition-colors'"
            >
            <i class="iconfont icon-qingchu text-[20px]"></i>
            <!-- 新增：未读红点（仅unreadCount>0时显示） -->
            <span
                v-if="unreadCount > 0"
                class="unread-dot absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full"
            ></span>
            </button>
        </div>
    </div>
    <!-- 主容器（顶部留14px高度给返回栏） -->
    <div class="pt-14 bg-gray-50 min-h-screen">
        <!-- 2. 消息类型导航（仿B站：回复/赞/系统通知） -->
        <div class="bg-white border-b border-gray-100">
            <div class="flex justify-around py-4">
                <!-- 回复我的 -->
                <button @click="goToNotificationType('comment')" class="flex flex-col items-center gap-1">
                    <!-- 图标容器：保持relative定位作为基准 -->
                    <div class="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 relative">
                        <i class="iconfont icon-pinglun text-xl"></i>
                        <!-- 未读标记：right-0.5+bottom-0.5（向右下微调），增加z-index确保层级 -->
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
                        <!-- 统一微调定位，避开图标 -->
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
                        <!-- 保持定位一致性 -->
                        <span
                            v-if="unreadTypeCountSystem > 0"
                            class="absolute right-0.5 bottom-0.5 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center z-10"
                        >
        {{ unreadTypeCountSystem > 9 ? '9+' : unreadTypeCountSystem }}
      </span>
                    </div>
                    <span class="text-xs text-gray-700">系统通知</span>
                </button>
            </div>
        </div>

        <!-- 3. 私聊对话框区域（仿B站：用户头像+昵称+消息预览+时间+未读） -->
        <div class="mt-2 bg-white">

            <!-- 私聊列表（模拟数据，接口后续补充） -->
            <div class="chat-list">
                <div
                    v-for="chat in chatConversations"
                    :key="chat.id"
                    class="chat-item flex items-center px-4 py-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                    @click="viewChatDetail(chat)"
                >
                    <!-- 用户头像 -->
                    <div class="relative">
                        <img
                            :src="chat.user.avatarUrl || defaultAvatar"
                            alt="用户头像"
                            class="w-12 h-12 rounded-full object-cover"
                        >
                        <!-- 在线状态（可选） -->
                        <span v-if="chat.user.isOnline" class="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
                    </div>

                    <!-- 聊天内容（昵称+消息预览） -->
                    <div class="flex-1 ml-3 min-w-0">
                        <div class="flex justify-between items-baseline">
                            <h3 class="text-sm font-medium text-gray-800 truncate">{{ chat.user.nickname }}</h3>
                            <span class="text-xs text-gray-400 ml-2">{{ formatChatTime(chat.sendTime) }}</span>
                        </div>
                        <p class="text-xs text-gray-500 truncate mt-1">
                            {{ getChatPreview(chat.lastMessage) }}
                        </p>
                    </div>

                    <!-- 未读标记 -->
                    <div v-if="chat.unreadCount > 0" class="ml-2">
            <span class="w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
              {{ chat.unreadCount > 9 ? '9+' : chat.unreadCount }}
            </span>
                    </div>
                </div>
            </div>
        </div>
    </div>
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
import { ref, computed, onMounted,onUnmounted,watch } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import axios from '@/api'
import CustomConfirmDialog from '@/components/CustomConfirmDialog.vue'
import { useNotificationStore } from '@/store/notification'
import {showToast} from "@/utils/toast.js";

const notificationStore = useNotificationStore()
const unreadCount = computed(() => notificationStore.unreadCount)

const router = useRouter()
const store = useStore()
// 新增：控制弹框显示/隐藏的状态
const showConfirmDialog = ref(false)
// ---------------------- 原有核心状态（保持不变） ----------------------
const notifications = ref([])
const loading = ref(true)
const pageNo = ref(1)
const pageSize = ref(10)
const totalQuotes = ref(0)
const totalNotifications = ref(0)
const filterStatus = ref('ALL') // ALL, UNREAD

// ---------------------- 新增：私聊相关模拟数据（接口后续补充） ----------------------
const defaultAvatar = '/images/default-avatar.jpg'
const chatConversations = ref([
    {
        id: 1,
        user: {
            id: 1001,
            nickname: '张三',
            isOnline: true
        },
        lastMessage: '你上次分享的引文我很喜欢！',
        sendTime: '2025-09-05 14:30:00',
        unreadCount: 2
    },
    {
        id: 2,
        user: {
            id: 1002,
            nickname: '李四',
            isOnline: false
        },
        lastMessage: '[图片]',
        sendTime: '2025-09-04 20:15:00',
        unreadCount: 0
    },
    {
        id: 3,
        user: {
            id: 1003,
            nickname: '系统助手',
            isOnline: true
        },
        lastMessage: '你的账号已完成实名认证',
        sendTime: '2025-09-03 10:00:00',
        unreadCount: 1
    }
])

// ---------------------- 新增：消息类型未读计数（模拟） ----------------------
const unreadTypeCountComment = ref(0)
const unreadTypeCountLike = ref(0)
const unreadTypeCountSystem= ref(0)
const pollInterval = ref(null)
const pollingIntervalTime = 30000 // 一分钟
// ---------------------- 原有计算属性（保持不变） ----------------------
const totalPages = computed(() => {
    return Math.ceil(totalNotifications.value / pageSize.value)
})

// ---------------------- 生命周期（保持不变） ----------------------
onMounted(() => {
    startPolling()
    fetchUnreadCount('SYSTEM', "")
    fetchUnreadCount('LIKE', "")
    fetchUnreadCount('COMMENT', "")
})
// 启动轮询
const startPolling = () => {
    // 先立即获取一次
    fetchUnreadCountAll()

    // 设置定时器
    if (!pollInterval.value) {
        pollInterval.value = setInterval(() => {
            fetchUnreadCountAll()
        }, pollingIntervalTime)
    }
}
const fetchUnreadCountAll = async () => {
    try {
        const userId = store.state.user?.id
        if (!userId) return

        const response = await axios.get(`/notifications/unread-count/${userId}`)
        if (response.data.code === 200) {
            notificationStore.setUnreadCount(response.data.data.unreadCount)
        }
    } catch (error) {
        console.error('获取未读消息数量失败:', error)
    }
}
const fetchUnreadCount = async (type, action) => {
    try {
        const userId = store.state.user?.id
        if (!userId) return

        const response = await axios.post('/notifications/unread-count-type', {
            userId,
            action: action,
            type: type,
            page: 1,
            size: 20
        })
        if (response.data.code === 200) {
            if (type === 'COMMENT') {
                unreadTypeCountComment.value = response.data.data.unreadCount
            } else if (type === 'LIKE') {
                unreadTypeCountLike.value = response.data.data.unreadCount
            } else if (type === 'SYSTEM') {
                unreadTypeCountSystem.value = response.data.data.unreadCount
            }
        }
    } catch (error) {
        console.error('获取未读消息数量失败:', error)
        showToast('获取未读消息数量失败')
    }
}


const handleConfirmMarkAll = async () => {
    try {
        const ids = notifications.value
            .filter(n => n.status === 0 || n.status === 'UNREAD')
            .map(n => n.id);

        await axios.post('/notifications/batch-read', ids);
        notifications.value.forEach(n => n.status = 'READ');
        notificationStore.setUnreadCount(0);
        // 同步更新类型未读计数（模拟）

        unreadTypeCountComment.value = 0;
        unreadTypeCountLike.value = 0;
        unreadTypeCountSystem.value = 0;
        // 同步更新私聊未读（实际需接口）
        chatConversations.value.forEach(chat => chat.unreadCount = 0);

        if(filterStatus.value === 'UNREAD') {
            totalNotifications.value = 0;
            notifications.value = [];
        }
    } catch (error) {
        console.error('标记全部为已读失败:', error);
        showToast('标记全部为已读失败')
    } finally {
        showConfirmDialog.value = false
    }
};

// ---------------------- 新增：顶部返回方法 ----------------------
const goBack = () => {
    router.back()
}

// ---------------------- 新增：消息类型跳转方法 ----------------------
const goToNotificationType = (type) => {
    // 跳转对应消息类型列表页（页面后续补充）
    router.push(`/notifications/type/${type}`)
}

// ---------------------- 新增：私聊相关方法 ----------------------
const viewChatDetail = (chat) => {
    // 跳转私聊详情页（页面后续补充）
    router.push(`/chat/detail/${chat.user.id}`)
    // 标记私聊未读为已读（实际需接口）
    chat.unreadCount = 0
}

// 私聊时间格式化（更简洁）
const formatChatTime = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const msgDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())

    if (msgDate.getTime() === today.getTime()) {
        return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    }
    if (date.getFullYear() === now.getFullYear()) {
        return `${date.getMonth() + 1}-${date.getDate()}`
    }
    return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
}

// 私聊消息预览（处理特殊类型）
const getChatPreview = (message) => {
    if (message.startsWith('[图片]')) return '[图片]'
    if (message.startsWith('[文件]')) return '[文件]'
    if (message.startsWith('[语音]')) return '[语音]'
    return message || '无消息内容'
}

// 清理
onUnmounted(() => {
    stopPolling()
})
// 监听用户登录状态
watch(() => store.state.user, (newUser) => {
    if (newUser) {
        startPolling()
    } else {
        stopPolling()
        notificationStore.setUnreadCount(0)
    }
}, { immediate: true })
// 停止轮询
const stopPolling = () => {
    if (pollInterval.value) {
        clearInterval(pollInterval.value)
        pollInterval.value = null
    }
}

</script>

<style scoped>
/* 基础动画（保留） */
@keyframes spin {
    to { transform: rotate(360deg); }
}


/* 移动端适配核心样式（完全重构） */
* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

/* 顶部返回栏阴影 */
.shadow-sm {
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

/* 列表项hover效果 */
.chat-item:hover, .notification-item:hover {
    background-color: rgba(0, 0, 0, 0.02);
    transition: background-color 0.2s ease;
}

/* 未读标记样式优化 */
.bg-red-500 {
    background-color: #ef4444;
}

/* 图标颜色适配 */
.icon-fanhui {
    font-size: 18px;
}

.icon-huifu, .icon-icon, .icon-tongzhi, .icon-kongshuju {
    font-size: 16px;
}

/* 防止文字溢出 */
.truncate {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

/* 移动端触摸反馈 */
button {
    -webkit-tap-highlight-color: transparent;
    tap-highlight-color: transparent;
    border: none;
    background: none;
    cursor: pointer;
}

/* 适配小屏手机 */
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
