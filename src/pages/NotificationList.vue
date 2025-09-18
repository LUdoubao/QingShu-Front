<template>
    <!-- 1. 顶部返回栏 -->
    <div class="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm">
        <div class="h-14 flex items-center justify-between px-4">
            <!-- 返回按钮 -->
            <button @click="handleBackClick" class="text-gray-900 p-2">
                <i class="iconfont icon-fanhui1 text-[20px]"></i>
            </button>
            <!-- 标题 -->
            <h1 class="text-lg text-gray-900">消息</h1>
            <!-- 全部已读按钮 -->
            <button
                @click="showConfirmDialog = true"
                class="px-2 py-1 relative"
                :disabled="unreadCount === 0"
                :class="unreadCount === 0 ? 'opacity-40 cursor-not-allowed' : 'text-gray-950 transition-colors'"
            >
                <i class="iconfont icon-qingchu text-[20px]"></i>
                <!-- 未读红点 -->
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

    <!-- 主容器 -->
    <div class="pt-14 bg-gray-50 min-h-screen" :class="isLoading ? 'opacity-50' : ''">
        <!-- 2. 消息类型导航 -->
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

        <!-- 3. 私聊对话框区域 -->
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

            <!-- 3.2 会话分组 -->
            <div class="px-4 py-2 text-xs text-gray-500 bg-gray-50">最近聊天</div>

            <!-- 3.3 私聊列表 -->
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
                    :class="[
                        isCurrentChat(chat) ? 'bg-blue-50' : '',
                        chat.isTop === 1 ? 'bg-blue-50/50' : '',
                        chat.blocked ? 'opacity-70' : ''
                    ]"
                    @longpress="showOptions(chat)"
                    @contextmenu.prevent="showOptions(chat)"
                >
                    <!-- 用户头像（带在线状态） -->
                    <div class="relative">
                        <img
                            :src="chat.targetAvatarUrl || defaultAvatar"
                            alt="用户头像"
                            class="w-12 h-12 rounded-full object-cover border-2"
                            :class="chat?.online && !chat.blocked ? 'border-green-400' : 'border-transparent'"
                        >
                        <!-- 在线状态 -->
                        <span
                            v-if="chat.online && !chat.blocked"
                            class="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"
                        ></span>
                        <!-- 已拉黑标识 -->
                        <span
                            v-if="chat.blocked"
                            class="absolute bottom-0 right-0 w-3 h-3 bg-gray-500 rounded-full border-2 border-white"
                            title="已拉黑"
                        ></span>
                        <!-- 正在输入状态 -->
                        <span v-if="chat?.isTyping && !chat.blocked" class="absolute bottom-0 left-1/2 -translate-x-1/2 bg-white text-[10px] px-1.5 py-0.5 rounded-full text-gray-600">
                            正在输入...
                        </span>
                        <!-- 置顶标识 -->
                        <span v-if="chat.isTop === 1" class="absolute top-0 left-0 bg-blue-500 text-white text-[10px] px-1 rounded">
                            置顶
                        </span>
                    </div>

                    <!-- 聊天内容 -->
                    <div class="flex-1 ml-3 min-w-0">
                        <div class="flex justify-between items-baseline">
                            <h3 class="text-sm font-medium text-gray-800 truncate">
                                {{ chat.targetNickname }}
                                <span v-if="chat?.targetUser?.isOfficial" class="ml-1 text-blue-500">
                                    <i class="iconfont icon-guanfang text-[12px]"></i>
                                </span>
                                <span v-if="chat.blocked" class="ml-1 text-gray-500 text-[10px] bg-gray-100 px-1 rounded">
                                    已拉黑
                                </span>
                            </h3>
                            <span class="text-xs text-gray-400 ml-2">{{ formatChatTime(chat.lastMsgTime) }}</span>
                        </div>
                        <p class="text-xs text-gray-500 truncate mt-1">
                            <span v-if="chat?.lastMsgSenderId === store.state.user.id" class="text-gray-400">我：</span>
                            {{ getChatPreview(chat?.lastMsgContent, chat?.lastMsgType, chat?.isLastMsgOwner) }}
                        </p>
                    </div>

                    <!-- 未读标记 -->
                    <div class="ml-2 flex flex-col items-end">
                        <span
                            v-if="chat.unreadCount > 0 && !chat.blocked"
                            class="w-5 h-5 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center mb-1"
                        >
                            {{ chat.unreadCount > 99 ? '99+' : chat.unreadCount }}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <MobileBottomNav/>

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

    <!-- 会话操作菜单（长按触发） -->
    <div
        v-if="showMenu"
        class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center"
        @click="closeMenu"
    >
        <div
            class="bg-white rounded-lg shadow-xl w-56"
            @click.stop
        >
            <ul class="divide-y divide-gray-100">
                <li class="p-3 hover:bg-gray-50 transition-colors" @click="setDoNotDisturb">
                    <div class="flex items-center">
                        <i class="iconfont icon-kaiqimiandarao mr-3 text-gray-500"></i>
                        <span class="text-gray-800">设为免打扰</span>
                    </div>
                </li>
                <li class="p-3 hover:bg-gray-50 transition-colors" @click="toggleTopStatus">
                    <div class="flex items-center">
                        <i :class="['iconfont mr-3 text-gray-500', currentSession?.isTop === 1 ? 'icon-quxiaozhiding' : 'icon-pushpin']"></i>
                        <span class="text-gray-800">{{ currentSession?.isTop === 1 ? '取消置顶' : '置顶' }}</span>
                    </div>
                </li>
                <li class="p-3 hover:bg-gray-50 transition-colors" @click="showHiddenConfirm">
                    <div class="flex items-center">
                        <i class="iconfont icon-eye-close mr-3 text-gray-500"></i>
                        <span class="text-gray-800">不显示</span>
                    </div>
                </li>
                <li class="p-3 hover:bg-gray-50 transition-colors" @click="showBlockConfirm">
                    <div class="flex items-center">
                        <i :class="['iconfont mr-3', currentSession?.blocked ? 'text-green-500 icon-stop' : 'text-gray-500 icon-stop']"></i>
                        <span class="text-gray-800">{{ currentSession?.blocked ? '解除拉黑' : '拉黑' }}</span>
                    </div>
                </li>
                <li class="p-3 hover:bg-gray-50 transition-colors" @click="showDeleteConfirm">
                    <div class="flex items-center">
                        <i class="iconfont icon-shanchu mr-3 text-red-500"></i>
                        <span class="text-red-500">删除</span>
                    </div>
                </li>
            </ul>
        </div>
    </div>

    <!-- 删除会话二次确认框 -->
    <div
        v-if="showDeleteConfirmDialog"
        class="fixed inset-0 bg-black/50 z-50 flex items-end justify-center"
        @click="cancelDelete"
    >
        <div
            class="bg-white w-full rounded-t-xl p-6"
            @click.stop
        >
            <p class="text-sm text-gray-500 mb-6">
                删除后，将清除本会话的聊天记录且无法恢复
            </p>
            <button
                class="w-full py-3 text-red-500 text-lg font-medium mb-3 border border-red-200 rounded-lg bg-red-50"
                @click="confirmDelete"
            >
                删除并清除聊天记录
            </button>
            <button
                class="w-full py-3 text-gray-800 text-lg font-medium border border-gray-200 rounded-lg"
                @click="cancelDelete"
            >
                取消
            </button>
        </div>
    </div>

    <!-- 不显示会话二次确认框 -->
    <div
        v-if="showHiddenConfirmDialog"
        class="fixed inset-0 bg-black/50 z-50 flex items-end justify-center"
        @click="cancelHidden"
    >
        <div
            class="bg-white w-full rounded-t-xl p-6"
            @click.stop
        >
            <p class="text-sm text-gray-500 mb-6 text-center">
                不显示的会话，可以通过对方主页发消息来显示
            </p>
            <button
                class="w-full py-3 text-gray-800 text-lg font-medium border border-gray-200 rounded-lg"
                @click="confirmHidden"
            >
                不显示该聊天
            </button>
            <button
                class="w-full py-3 text-gray-800 text-lg font-medium border border-gray-200 rounded-lg mt-3"
                @click="cancelHidden"
            >
                取消
            </button>
        </div>
    </div>

    <!-- 拉黑/解除拉黑二次确认框 -->
    <div
        v-if="showBlockConfirmDialog"
        class="fixed inset-0 bg-black/50 z-50 flex items-end justify-center"
        @click="cancelBlock"
    >
        <div
            class="bg-white w-full rounded-t-xl p-6"
            @click.stop
        >
            <p class="text-sm text-gray-500 mb-6 text-center">
                {{ currentSession?.blocked
                ? '解除拉黑后，你将重新收到对方的消息'
                : '拉黑后，你将不再收到对方的消息，且对方无法再给你发消息' }}
            </p>
            <button
                class="w-full py-3 text-red-500 text-lg font-medium mb-3 border border-red-200 rounded-lg bg-red-50"
                @click="currentSession?.blocked ? confirmUnblock() : confirmBlock()"
            >
                {{ currentSession?.blocked ? '确认解除拉黑' : '确认拉黑' }}
            </button>
            <button
                class="w-full py-3 text-gray-800 text-lg font-medium border border-gray-200 rounded-lg"
                @click="cancelBlock"
            >
                取消
            </button>
        </div>
    </div>
</template>
<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import axios from '@/api'
import CustomConfirmDialog from '@/components/CustomConfirmDialog.vue'
import { useNotificationStore } from '@/store/notification'
import { showToast } from "@/utils/toast.js";
import MobileBottomNav from "@/components/MobileBottomNav.vue";

// 状态管理与路由
const notificationStore = useNotificationStore()
const router = useRouter()
const store = useStore()

// 基础状态
const showConfirmDialog = ref(false)
const searchKeyword = ref('')
const defaultAvatar = '/images/default-avatar.jpg'
const chatConversations = computed(() => store.getters.getSessions)

// 会话操作相关状态
const showMenu = ref(false)
const currentSession = ref(null)
const showDeleteConfirmDialog = ref(false) // 删除二次确认对话框状态
const showHiddenConfirmDialog = ref(false) // 不显示会话二次确认对话框状态
const showBlockConfirmDialog = ref(false)  // 拉黑二次确认对话框状态

const filteredChats = ref([])     // 筛选后会话列表
const pollInterval = ref(null)
const pollingIntervalTime = 10000 // 10秒轮询一次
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
            fetchChatConversations(false)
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
 * 获取私聊会话列表
 */
const fetchChatConversations = async (loading) => {
    try {
        const userId = store.state.user?.id
        if (!userId) return

        if (loading) {
            isLoading.value = true
        }
        const response = await axios.get(`/dialog/session/list`, {
            params: {
                userId,
                pageNo: 1,
                pageSize: 10 // 分页获取最近10条会话
            }
        })

        if (response.data.code === 200) {
            // 判断数据是否有变化
            if (isDeepEqual(chatConversations.value, response.data.data.records)) {
                if (filteredChats.value.length === 0) {
                    filteredChats.value = [...chatConversations.value]
                }
                console.log('会话列表无变化，不更新DOM');
            } else {
                console.log('会话列表有变化，更新DOM');
                store.commit('updateSessions', response.data.data.records || [])
                filteredChats.value = [...chatConversations.value]
            }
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
        const chatResp = await axios.get(`/dialog/session/unreadCount/get`)

        if (response.data.code === 200 && chatResp.data.code === 200) {
            const { commentCount, likeCount, systemCount, unreadCount } = response.data.data
            unreadTypeCountComment.value = commentCount || 0
            unreadTypeCountLike.value = likeCount || 0
            unreadTypeCountSystem.value = systemCount || 0
            notificationStore.setUnreadCount(unreadCount + chatResp.data.data || 0)
        }
    } catch (error) {
        console.error('获取未读计数失败:', error)
    }
}

// 显示操作选项
const showOptions = (chat) => {
    currentSession.value = chat
    showMenu.value = true
    // 防止滚动
    document.body.style.overflow = 'hidden'
}

// 关闭操作菜单
const closeMenu = () => {
    showMenu.value = false
    currentSession.value = null
    // 恢复滚动
    document.body.style.overflow = ''
}

// 设为免打扰
const setDoNotDisturb = () => {
    showToast("功能开发中...");
    closeMenu();
};

// 切换置顶状态
const toggleTopStatus = async () => {
    if (!currentSession.value?.id) return;

    try {
        isLoading.value = true;
        // 确定新的置顶状态：1=置顶，0=取消置顶
        const newTopStatus = currentSession.value.isTop === 1 ? 0 : 1;

        // 调用后端接口
        const response = await axios.post(`/dialog/session/top`, {
            sessionId: currentSession.value.id,
            isTop: newTopStatus
        });

        if (response.data.code === 200) {
            // 更新本地会话状态
            const updatedSessions = chatConversations.value.map(session => {
                if (session.id === currentSession.value.id) {
                    return { ...session, isTop: newTopStatus };
                }
                return session;
            });

            // 重新排序会话列表：置顶会话在前，按置顶状态和最后消息时间排序
            updatedSessions.sort((a, b) => {
                // 置顶会话排在前面
                if (a.isTop !== b.isTop) {
                    return b.isTop - a.isTop;
                }
                // 相同置顶状态下，按最后消息时间倒序
                return new Date(b.lastMsgTime) - new Date(a.lastMsgTime);
            });

            store.commit('updateSessions', updatedSessions);
            filteredChats.value = [...updatedSessions];

            showToast(newTopStatus === 1 ? '会话已置顶' : '已取消置顶');
        } else {
            showToast('操作失败，请重试');
        }
    } catch (error) {
        console.error('更新置顶状态失败:', error);
        showToast('操作失败，请检查网络');
    } finally {
        isLoading.value = false;
        closeMenu();
    }
};

// 显示不显示确认对话框
const showHiddenConfirm = () => {
    showMenu.value = false
    showHiddenConfirmDialog.value = true
}

// 显示拉黑/解除拉黑确认对话框
const showBlockConfirm = () => {
    showMenu.value = false
    showBlockConfirmDialog.value = true
}

// 取消拉黑/解除拉黑操作
const cancelBlock = () => {
    showBlockConfirmDialog.value = false
    currentSession.value = null
    // 恢复滚动
    document.body.style.overflow = ''
}

// 确认拉黑并执行拉黑操作
const confirmBlock = async () => {
    if (!currentSession.value?.id || !currentSession.value?.targetId) return

    try {
        isLoading.value = true
        // 调用后端拉黑接口
        const response = await axios.post(`/user/block/block`, {
            targetUserId: currentSession.value.targetId
        })

        if (response.data.code === 200) {
            // 更新本地会话状态
            const updatedSessions = chatConversations.value.map(session => {
                if (session.id === currentSession.value.id) {
                    return { ...session, blocked: true };
                }
                return session;
            });

            store.commit('updateSessions', updatedSessions);
            filteredChats.value = [...updatedSessions];
            showToast('已成功拉黑该用户')
        } else {
            showToast('拉黑失败，请重试')
        }
    } catch (error) {
        console.error('拉黑会话失败:', error)
        showToast('拉黑失败，请检查网络')
    } finally {
        isLoading.value = false
        showBlockConfirmDialog.value = false
        currentSession.value = null
        // 恢复滚动
        document.body.style.overflow = ''
    }
}

// 确认解除拉黑并执行操作
const confirmUnblock = async () => {
    if (!currentSession.value?.id || !currentSession.value?.targetId) return

    try {
        isLoading.value = true
        // 调用后端解除拉黑接口
        const response = await axios.post(`/user/block/unblock`, {
            targetUserId: currentSession.value.targetId
        })

        if (response.data.code === 200) {
            // 更新本地会话状态
            const updatedSessions = chatConversations.value.map(session => {
                if (session.id === currentSession.value.id) {
                    return { ...session, blocked: false };
                }
                return session;
            });

            store.commit('updateSessions', updatedSessions);
            filteredChats.value = [...updatedSessions];
            showToast('已成功解除拉黑该用户')
        } else {
            showToast('解除拉黑失败，请重试')
        }
    } catch (error) {
        console.error('解除拉黑会话失败:', error)
        showToast('解除拉黑失败，请检查网络')
    } finally {
        isLoading.value = false
        showBlockConfirmDialog.value = false
        currentSession.value = null
        // 恢复滚动
        document.body.style.overflow = ''
    }
}

// 显示删除确认对话框
const showDeleteConfirm = () => {
    showMenu.value = false
    showDeleteConfirmDialog.value = true
}

// 取消删除
const cancelDelete = () => {
    showDeleteConfirmDialog.value = false
    currentSession.value = null
    // 恢复滚动
    document.body.style.overflow = ''
}

// 确认删除并执行删除操作
const confirmDelete = async () => {
    if (!currentSession.value?.id) return

    try {
        isLoading.value = true
        // 调用后端删除接口
        const response = await axios.get(`/dialog/session/delete/${currentSession.value.id}`)

        if (response.data.code === 200) {
            // 删除成功，更新本地会话列表
            const updatedSessions = chatConversations.value.filter(
                session => session.id !== currentSession.value.id
            )
            store.commit('updateSessions', updatedSessions)
            filteredChats.value = [...updatedSessions]
            showToast('会话已删除')
        } else {
            showToast('删除失败，请重试')
        }
    } catch (error) {
        console.error('删除会话失败:', error)
        showToast('删除失败，请检查网络')
    } finally {
        isLoading.value = false
        showDeleteConfirmDialog.value = false
        currentSession.value = null
        // 恢复滚动
        document.body.style.overflow = ''
    }
}

// 取消不显示
const cancelHidden = () => {
    showHiddenConfirmDialog.value = false
    currentSession.value = null
    // 恢复滚动
    document.body.style.overflow = ''
}

// 确认不显示并执行隐藏操作
const confirmHidden = async () => {
    if (!currentSession.value?.id) return

    try {
        isLoading.value = true
        // 调用后端隐藏接口
        const response = await axios.get(`/dialog/session/hidden/${currentSession.value.id}`)

        if (response.data.code === 200) {
            // 隐藏成功，更新本地会话列表
            const updatedSessions = chatConversations.value.filter(
                session => session.id !== currentSession.value.id
            )
            store.commit('updateSessions', updatedSessions)
            filteredChats.value = [...updatedSessions]
            showToast('会话已隐藏')
        } else {
            showToast('隐藏失败，请重试')
        }
    } catch (error) {
        console.error('隐藏会话失败:', error)
        showToast('隐藏失败，请检查网络')
    } finally {
        isLoading.value = false
        showHiddenConfirmDialog.value = false
        currentSession.value = null
        // 恢复滚动
        document.body.style.overflow = ''
    }
}

// 深度对比两个对象是否相同
function isDeepEqual(a, b) {
    if (a === b) return true;

    if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') {
        return false;
    }

    if (Array.isArray(a) && Array.isArray(b)) {
        if (a.length !== b.length) return false;
        for (let i = 0; i < a.length; i++) {
            if (!isDeepEqual(a[i], b[i])) return false;
        }
        return true;
    }

    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    if (keysA.length !== keysB.length) return false;

    for (const key of keysA) {
        if (!keysB.includes(key) || !isDeepEqual(a[key], b[key])) return false;
    }
    return true;
}

// 处理返回按钮点击，关闭可能打开的菜单
const handleBackClick = () => {
    if (showMenu.value) {
        closeMenu();
    } else if (showDeleteConfirmDialog.value) {
        cancelDelete();
    } else if (showHiddenConfirmDialog.value) {
        cancelHidden();
    } else if (showBlockConfirmDialog.value) {
        cancelBlock();
    } else {
        router.back();
    }
}

// 生命周期钩子
onMounted(() => {
    startPolling()
    fetchChatConversations(true)
    fetchUnreadCountByType()
    store.dispatch("initWebSocket")
})

onUnmounted(() => {
    stopPolling()
    // 确保清除所有菜单状态
    showMenu.value = false
    showDeleteConfirmDialog.value = false
    showHiddenConfirmDialog.value = false
    showBlockConfirmDialog.value = false
    document.body.style.overflow = ''
})

// 监听用户登录状态
watch(() => store.state.user, (newUser) => {
    if (newUser?.id) {
        startPolling()
        fetchChatConversations(true)
        fetchUnreadCountByType()
    } else {
        stopPolling()
        store.commit('setSessions',[])
        filteredChats.value = []
        notificationStore.setUnreadCount(0)
        unreadTypeCountComment.value = 0
        unreadTypeCountLike.value = 0
        unreadTypeCountSystem.value = 0
    }
}, { immediate: true, deep: true })

/**
 * 标记全部消息为已读
 */
const handleConfirmMarkAll = async () => {
    try {
        const userId = store.state.user?.id
        if (!userId) return

        isLoading.value = true
        // 标记系统通知/赞/回复为已读
        const notifyRes = await axios.post(`/notifications/batch-read`, [])
        const chatRes = await axios.post(`/dialog/session/unread/clearAll`)

        if (notifyRes.data.code === 200 && chatRes.data.code === 200) {
            // 更新本地状态
            notificationStore.setUnreadCount(0)
            unreadTypeCountComment.value = 0
            unreadTypeCountLike.value = 0
            unreadTypeCountSystem.value = 0
            store.commit('markAllSessionsAsRead')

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
    // 如果有打开的菜单，先关闭
    if (showMenu.value) {
        closeMenu()
    }

    // 如果用户已被拉黑，不允许进入聊天详情
    if (chat.blocked) {
        showToast('该用户已被拉黑，无法查看聊天')
        return
    }

    try {
        // 如果有未读消息，标记为已读
        if (chat.unreadCount > 0) {
            await axios.post(`/dialog/session/read`, {
                sessionId: chat.id
            })

            // 更新本地会话的未读计数
            const updatedSessions = chatConversations.value.map(session => {
                if (session.id === chat.id) {
                    return { ...session, unreadCount: 0 }
                }
                return session
            })

            store.commit('updateSessions', updatedSessions)
            filteredChats.value = [...updatedSessions]

            // 重新计算总未读数量
            fetchUnreadCountByType()
        }

        // 导航到聊天详情页
        router.push({
            path: `/chat-detail/${chat.id}`,
            query: {
                targetId: chat.targetId,
                targetNickname: chat.targetNickname,
                targetAvatarUrl: chat.targetAvatarUrl
            }
        })
    } catch (error) {
        console.error('标记会话为已读失败:', error)
        // 即使标记失败，仍然导航到聊天详情页
        router.push(`/chat-detail/${chat.id}`)
    }
}

/**
 * 判断是否为当前选中的聊天会话
 */
const isCurrentChat = (chat) => {
    const currentPath = router.currentRoute.value.path
    return currentPath.includes(`/chat-detail/${chat.id}`)
}

/**
 * 格式化聊天时间显示
 */
const formatChatTime = (time) => {
    if (!time) return ''

    const now = new Date()
    const msgTime = new Date(time)
    const diffMs = now - msgTime
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    // 今天的消息显示时分
    if (diffDays === 0) {
        return `${msgTime.getHours().toString().padStart(2, '0')}:${msgTime.getMinutes().toString().padStart(2, '0')}`
    }
    // 昨天的消息显示"昨天"
    else if (diffDays === 1) {
        return '昨天'
    }
    // 一周内的消息显示星期
    else if (diffDays < 7) {
        const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
        return weekdays[msgTime.getDay()]
    }
    // 今年的消息显示月日
    else if (now.getFullYear() === msgTime.getFullYear()) {
        return `${msgTime.getMonth() + 1}月${msgTime.getDate()}日`
    }
    // 往年的消息显示完整日期
    else {
        return `${msgTime.getFullYear()}-${(msgTime.getMonth() + 1).toString().padStart(2, '0')}-${msgTime.getDate().toString().padStart(2, '0')}`
    }
}

/**
 * 获取聊天预览内容
 */
const getChatPreview = (content, type, isOwner) => {
    if (!content) return '无内容'

    switch(type) {
        case 'image':
            return '[图片]'
        case 'video':
            return '[视频]'
        case 'audio':
            return '[语音]'
        case 'file':
            return '[文件]'
        case 'system':
            return `[系统消息] ${content}`
        default:
            return content
    }
}

/**
 * 跳转到指定类型的通知页面
 */
const goToNotificationType = (type) => {
    router.push(`/notifications?type=${type}`)
}

/**
 * 跳转到联系人列表
 */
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

/* 置顶会话样式 */
.bg-blue-50\/50 {
    background-color: rgba(59, 130, 246, 0.05);
}

/* 未读标记样式 */
.bg-red-500 {
    background-color: #ef4444;
}

/* 图标样式 */
.icon-fanhui1, .icon-qingchu {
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

.icon-shanchu, .icon-jingyin, .icon-dingwei, .icon-yincang, .icon-lashi, .icon-pushpin, .icon-quxiaodingding {
    font-size: 16px;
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

/* 会话操作菜单样式 */
.rounded-lg {
    border-radius: 0.5rem;
}
.shadow-xl {
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
}
.divide-y > :not([hidden]) ~ :not([hidden]) {
    border-top-width: 1px;
}
.divide-gray-100 {
    border-color: #f3f4f6;
}

/* 确认对话框样式 */
.rounded-t-xl {
    border-top-left-radius: 1rem;
    border-top-right-radius: 1rem;
}
/* 新增：禁用会话项的文本选择 */
.chat-item {
    user-select: none;
    -webkit-user-select: none; /* 兼容Safari */
    -moz-user-select: none; /* 兼容Firefox */
    -ms-user-select: none; /* 兼容IE/Edge */
    -webkit-touch-callout: none; /* 禁用iOS上的长按菜单 */
}
</style>
