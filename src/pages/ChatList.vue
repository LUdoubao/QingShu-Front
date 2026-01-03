<template>
    <!-- 顶部导航栏 -->
    <NavBar class="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-none" />
    <div class="zhihu-chat-container flex h-screen bg-gray-50 overflow-hidden">
        <!-- 左侧私信列表（复用NotificationList逻辑） -->
        <div class="w-80 border-r border-gray-200 bg-white flex flex-col h-full">
            <!-- 顶部搜索栏 -->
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

            <!-- 功能按钮区 -->
            <div class="px-4 py-3 border-b border-gray-200">
                <button class="w-full py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2">
                    <i class="iconfont icon-xinzeng"></i>
                    <span>发起私信</span>
                </button>
            </div>

            <!-- 会话分组 -->
            <div class="px-4 py-2 text-xs text-gray-500 bg-gray-50">最近聊天</div>

            <!-- 加载状态 -->
            <div v-if="isLoading" class="h-10 flex items-center justify-center bg-white">
                <i class="iconfont icon-loading animate-spin text-gray-500 mr-2"></i>
                <span class="text-sm text-gray-500">加载中...</span>
            </div>

            <!-- 私聊列表 -->
            <div class="flex-1 overflow-y-auto">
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

                <!-- 无会话时显示空状态 -->
                <div v-if="filteredChats.length === 0 && !isLoading" class="flex flex-col items-center justify-center py-10 text-gray-400">
                    <i class="iconfont icon-kongshuju text-[40px] mb-3"></i>
                    <p class="text-sm">暂无聊天记录</p>
                    <button @click="goToContactList" class="mt-4 px-4 py-1.5 bg-blue-500 text-white text-sm rounded-full">
                        找朋友聊天
                    </button>
                </div>
            </div>
        </div>

        <!-- 右侧聊天详情区域 -->
        <div class="flex-1 flex flex-col h-full bg-white relative">
            <!-- 1. 顶部导航栏 -->
            <div v-if="currentSessionId" class="sticky top-0 z-50 bg-white shadow-sm">
                <div class="h-14 flex items-center justify-between px-4">
                    <!-- 返回按钮 - 在窄屏显示 -->
                    <button @click="clearCurrentSession" class="text-gray-900 p-2 md:hidden">
                        <i class="iconfont icon-fanhui1 text-[20px]"></i>
                    </button>

                    <!-- 用户信息（头像+昵称+在线状态） -->
                    <div class="flex items-center">
                        <img
                            :src="currentSession?.targetAvatarUrl || defaultAvatar"
                            alt="对方头像"
                            class="w-8 h-8 rounded-full object-cover mr-2"
                        >
                        <div>
                            <div class="flex items-center">
                                <h2 class="text-sm font-medium text-gray-900">
                                    {{ currentSession?.targetNickname }}
                                    <span v-if="currentSession?.targetUser?.isOfficial" class="ml-1 text-blue-500 text-xs">
                                        <i class="iconfont icon-guanfang"></i>
                                    </span>
                                </h2>
                                <span v-if="currentSession?.online && !currentSession?.blocked" class="ml-2 text-xs text-green-500">在线</span>
                            </div>
                        </div>
                    </div>

                    <!-- 右侧操作按钮 -->
                    <div class="flex items-center gap-2">
                        <button
                            class="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
                            @click="showMoreOptions = !showMoreOptions"
                        >
                            <i class="iconfont icon-gengduo"></i>
                        </button>

                        <!-- 更多操作菜单 -->
                        <div
                            v-if="showMoreOptions"
                            class="absolute top-14 right-2 w-48 bg-white rounded-lg shadow-xl border border-gray-100 z-50"
                        >
                            <button
                                class="w-full text-left px-4 py-2 text-sm text-gray-500 hover:bg-gray-100 flex items-center gap-2"
                                @click="showActionMenu = !showActionMenu; showMoreOptions = false"
                            >
                                <i class="iconfont icon-gengduo1 text-gray-500"></i>
                                <span>更多操作</span>
                            </button>
                            <button
                                class="w-full text-left px-4 py-2 text-sm text-gray-500 hover:bg-gray-100 flex items-center gap-2"
                                @click="showMoreOptions = false"
                            >
                                <i class="iconfont icon-shoujihao text-gray-500"></i>
                                <span>查看资料</span>
                            </button>
                            <ReportFeature
                                targetType="dialog"
                                :targetInfo="{
                                        id: currentSession?.targetUserId,
                                        title: currentSession?.targetNickname || '未知用户'
                                      }"
                            />
                            <button
                                class="w-full text-left px-4 py-2 text-sm text-gray-500 hover:bg-gray-100 flex items-center gap-2"
                                @click="showActionMenu = false; showClearConfirm = true; showMoreOptions = false"
                            >
                                <i class="iconfont icon-shanchu text-gray-500"></i>
                                <span>清空聊天记录</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 聊天区域头部 - 未选择会话时显示空状态 -->
            <div v-if="!currentSessionId" class="flex-1 flex flex-col items-center justify-center bg-gray-50">
                <i class="iconfont icon-weixin text-6xl text-gray-300 mb-6"></i>
                <h2 class="text-xl text-gray-700 font-medium">私信</h2>
                <p class="text-gray-500 mt-2">选择一个对话开始聊天</p>
            </div>

            <!-- 被拉黑状态 -->
            <div v-if="currentSession?.blocked" class="flex-1 flex flex-col items-center justify-center bg-gray-50 p-6">
                <div class="text-center">
                    <i class="iconfont icon-jinyong text-5xl text-gray-400 mb-4"></i>
                    <h3 class="text-lg text-gray-900 mb-2">已拉黑该用户</h3>
                    <p class="text-gray-500 mb-6">你已拉黑此用户，无法发送消息</p>
                    <button
                        class="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                        @click="unblockUser(currentSession.id)"
                    >
                        解除拉黑
                    </button>
                </div>
            </div>

            <!-- 2. 消息内容区域 -->
            <div
                v-if="currentSessionId && !currentSession?.blocked"
                class="flex-1 pt-[14px] pb-[calc(1.5rem+env(safe-area-inset-bottom))] bg-gray-50 overflow-y-auto"
                ref="messageContainer"
                @scroll="handleMessageScroll"
                :class="isLoading ? 'opacity-50' : ''"
            >
                <!-- 加载更多提示 -->
                <div v-if="isLoadingMore && !isLoading" class="text-center py-2 text-xs text-gray-500">
                    加载更多消息...
                </div>

                <!-- 消息列表 -->
                <div class="px-4 py-3">
                    <!-- 系统消息 -->
                    <div v-for="(systemMsg, idx) in systemMessages" :key="`system-${idx}`" class="flex justify-center my-4">
                        <span class="text-[12px] text-red-500 bg-gray-200 px-2 py-1 rounded-full">
                            {{ systemMsg.content }}
                        </span>
                    </div>

                    <!-- 聊天消息：从 Vuex Getter 获取当前会话消息 -->
                    <div
                        v-for="(msg, idx) in currentSessionMessages"
                        :key="msg.id || `temp-${idx}`"
                        :ref="el => messageRefs[idx] = el"
                        class="flex mb-4"
                        :class="msg.selfSend ? 'justify-end' : 'justify-start'"
                    >
                        <!-- 对方消息 -->
                        <div v-if="!msg.selfSend" class="flex items-start">
                            <img
                                :src="currentSession?.targetAvatarUrl || defaultAvatar"
                                alt="对方头像"
                                class="w-7 h-7 rounded-full object-cover mr-2 mt-0.5"
                            >
                            <div class="max-w-[70%]">
                                <!-- 消息内容 -->
                                <div
                                    class="bg-white rounded-lg rounded-tl-none px-3 py-2 text-sm text-gray-800 shadow-sm break-words"
                                >
                                    <!-- 文本消息 -->
                                    <p v-if="msg.contentType === 'TEXT'" class="whitespace-pre-wrap">{{ msg.content }}</p>
                                </div>
                                <!-- 消息时间 -->
                                <p class="text-[10px] text-gray-500 mt-1 ml-1">{{ msg.sendTimeFormatted || formatMsgTime(msg.sendTime) }}</p>
                            </div>
                        </div>

                        <!-- 自己消息 -->
                        <div v-if="msg.selfSend" class="flex items-start justify-end gap-2">
                            <!-- 消息内容容器：占比70%以内，文本右对齐 -->
                            <div class="max-w-[70%] text-left">
                                <!-- 消息框 -->
                                <div
                                    class="bg-blue-500 rounded-lg rounded-tr-none px-3 py-2 text-sm text-white shadow-sm break-words"
                                    :class="msg.status === 'FAILED' ? 'bg-gray-400' : ''"
                                >
                                    <!-- 发送失败提示 -->
                                    <div v-if="msg.status === 'FAILED'" class="flex items-center gap-1 mb-1 text-xs">
                                        <i class="iconfont icon-shibai"></i>
                                        <span>发送失败，点击重试</span>
                                    </div>
                                    <!-- 文本消息 -->
                                    <p v-if="msg.contentType === 'TEXT'" class="whitespace-pre-wrap">{{ msg.content }}</p>
                                </div>
                                <!-- 消息时间和状态 -->
                                <div class="flex justify-end items-center gap-1 mt-1">
                                    <p class="text-[10px] text-gray-500">{{ msg.sendTimeFormatted || formatMsgTime(msg.sendTime) }}</p>
                                    <i
                                        class="iconfont text-[10px] text-gray-400"
                                        :class="[
                                            msg.status === 'SENT' ? 'icon-yifasong text-blue-400' : '',
                                            msg.status === 'READ' ? 'icon-yidu1 text-green-800' : '',
                                            msg.status === 'FAILED' ? 'icon-fail text-red-500 cursor-pointer hover:text-red-600' : '',
                                            msg.status === 'SENDING' ? 'icon-loading animate-spin text-gray-400' : ''
                                        ]"
                                        @click="msg.status === 'FAILED' && retrySendMsg(msg)"
                                    ></i>
                                </div>
                            </div>
                            <!-- 自己头像 -->
                            <img
                                :src="currentUserAvatar"
                                alt="自己头像"
                                class="w-7 h-7 rounded-full object-cover mt-0.5"
                            >
                        </div>
                    </div>
                </div>
            </div>

            <!-- 3. 底部输入区域 -->
            <div
                v-if="currentSessionId && !currentSession?.blocked"
                class="border-t border-gray-200 bg-white p-3"
                ref="inputArea"
            >
                <div class="flex items-end gap-2">
                    <!-- 输入框 -->
                    <textarea
                        v-model="inputContent"
                        placeholder="输入消息..."
                        class="flex-1 min-h-[60px] max-h-[180px] px-3 py-2 bg-gray-100 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-400"
                        @keydown.enter.exact="sendTextMessage"
                        @keydown.enter.shift="inputContent += '\n'"
                    ></textarea>

                    <!-- 发送按钮 -->
                    <button
                        class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        :disabled="!inputContent.trim()"
                        @click="sendTextMessage"
                    >
                        发送
                    </button>
                </div>
            </div>

            <!-- 清空聊天记录确认框 -->
            <div v-if="showClearConfirm" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
                <div class="bg-white rounded-lg w-full max-w-md p-6">
                    <h3 class="text-lg font-medium text-gray-900 mb-2">清空聊天记录</h3>
                    <p class="text-gray-500 mb-6">确定要清空与 {{ currentSession?.targetNickname }} 的所有聊天记录吗？此操作不可恢复。</p>
                    <div class="flex gap-3">
                        <button
                            class="flex-1 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                            @click="showClearConfirm = false"
                        >
                            取消
                        </button>
                        <button
                            class="flex-1 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                            @click="handleConfirmClear"
                        >
                            确定
                        </button>
                    </div>
                </div>
            </div>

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
                        <li class="p-3 hover:bg-gray-50 transition-colors" @click="toggleTopStatus">
                            <div class="flex items-center">
                                <i :class="['iconfont mr-3 text-gray-500', currentSession?.isTop === 1 ? 'icon-quxiaozhiding' : 'icon-pushpin']"></i>
                                <span class="text-gray-800">{{ currentSession?.isTop === 1 ? '取消置顶' : '置顶' }}</span>
                            </div>
                        </li>
                        <li class="p-3 hover:bg-gray-50 transition-colors" @click="showHiddenConfirm">
                            <div class="flex items-center">
                                <i class="iconfont icon-eye-close mr-3 text-gray-500"></i>
                                <span class="text-gray-800">不显示该聊天</span>
                            </div>
                        </li>
                        <li class="p-3 hover:bg-gray-50 transition-colors" @click="setDoNotDisturb">
                            <div class="flex items-center">
                                <i class="iconfont icon-jingyin mr-3 text-gray-500"></i>
                                <span class="text-gray-800">消息免打扰</span>
                            </div>
                        </li>
                        <li class="p-3 hover:bg-gray-50 transition-colors" @click="showBlockConfirm">
                            <div class="flex items-center">
                                <i class="iconfont icon-lashi mr-3 text-gray-500"></i>
                                <span class="text-gray-800">{{ currentSession?.blocked ? '解除拉黑' : '拉黑' }}</span>
                            </div>
                        </li>
                        <li class="p-3 hover:bg-gray-50 transition-colors text-red-500" @click="showDeleteConfirm">
                            <div class="flex items-center">
                                <i class="iconfont icon-shanchu mr-3"></i>
                                <span>删除会话</span>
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
                    <p class="text-sm text-gray-500 mb-6 text-center">
                        确定要删除该会话吗？删除后聊天记录不会清除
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
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { useNotificationStore } from '@/store/notification'
import axios from '@/api'
import { showToast } from '@/utils/toast.js'
import NavBar from "@/components/NavBar.vue";
import ReportFeature from "@/components/ReportFeature.vue";
import CustomConfirmDialog from "@/components/CustomConfirmDialog.vue";
import {isDeepEqual} from "@/utils/helper.js";

// 状态管理与路由
const notificationStore = useNotificationStore()
const router = useRouter()
const store = useStore()

// 基础状态 - 复用NotificationList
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

// 聊天相关状态 - 保留ChatList原有功能
const currentSessionId = ref('')
const messages = ref([])
const inputContent = ref('')
const isTargetTyping = ref(false)
const showMoreOptions = ref(false)
const showActionMenu = ref(false)
const showClearConfirm = ref(false)
const targetUserId = ref('')         // 对方用户ID

// 分页与加载相关状态
const pageNo = ref(1)
const pageSize = ref(30)
const hasMore = ref(true)
const isLoadingMore = ref(false)
const isLoadingLocked = ref(false)
const loadMoreThreshold = ref(10)
const scrollTimeout = ref(null)
const messageContainer = ref(null)
const messageRefs = ref([])
const systemMessages = ref([
    { content: '请友好发言，共同维护良好聊天环境' }
])

// 计算属性
const currentUserId = computed(() => store.state.user?.id)
const currentUserAvatar = computed(() => store.state.user?.avatarUrl)
const canSendWsMessage = computed(() => store.getters.canSendWsMessage)
const currentSessionMessages = computed(() => store.state.messages)
const props = defineProps({
    shareSessionId: {
        type: String,
        required: true,
        validator: (val) => val.trim() !== ''
    },
    defaultContent : {
        type: String,
        required: false,
        validator: (val) => val.trim() !== ''
    }
})
// 轮询相关方法 - 复用NotificationList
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
 * 获取私聊会话列表 - 复用NotificationList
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
            } else {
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

const fetchChatConversation = async () => {
    // 加载会话信息
    const response = await axios.get(`/dialog/session/list`, {
        params: {
            currentSessionId: props.shareSessionId,
            pageNo: 1,
            pageSize: 10 // 分页获取最近10条会话
        }
    })

    if (response.data.code === 200) {
        console.log( response.data.data)

        if (response.data.data.records && response.data.data.records.length > 0) {
            const currentSession = response.data.data.records.find(session => session.id === Number(props.shareSessionId))
            if (currentSession) {
                inputContent.value = props.defaultContent || ''
                await viewChatDetail(currentSession)
            }
        }
    }
}
/**
 * 获取各类型未读计数 - 复用NotificationList
 */
const fetchUnreadCountByType = async () => {
    try {
        const userId = store.state.user?.id
        if (!userId) return

        const chatResp = await axios.get(`/dialog/session/unreadCount/get`)

        if (chatResp.data.code === 200) {
            notificationStore.setUnreadCountChat(chatResp.data.data || 0)
        }
    } catch (error) {
        console.error('获取未读计数失败:', error)
    }
}

// 显示操作选项 - 复用NotificationList
const showOptions = (chat) => {
    currentSession.value = chat
    showMenu.value = true
    // 防止滚动
    document.body.style.overflow = 'hidden'
}

// 关闭操作菜单 - 复用NotificationList
const closeMenu = () => {
    showMenu.value = false
    currentSession.value = null
    // 恢复滚动
    document.body.style.overflow = ''
}

// 设为免打扰 - 复用NotificationList
const setDoNotDisturb = () => {
    showToast("功能开发中...");
    closeMenu();
};

// 切换置顶状态 - 复用NotificationList
const toggleTopStatus = async () => {
    try {
        if (!currentSession.value) return

        const isTop = currentSession.value.isTop === 1 ? 0 : 1
        const response = await axios.post(`/dialog/session/top`, {
            sessionId: currentSession.value.id,
            isTop
        })

        if (response.data.code === 200) {
            store.commit('updateSessionTopStatus', {
                sessionId: currentSession.value.id,
                isTop
            })
            filteredChats.value = [...chatConversations.value]
            showToast(isTop ? '已置顶' : '已取消置顶')
        }
    } catch (error) {
        console.error('切换置顶状态失败:', error)
        showToast('操作失败，请重试')
    } finally {
        closeMenu()
    }
}

/**
 * 搜索筛选聊天会话 - 复用NotificationList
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
 * 查看聊天详情 - 复用NotificationList并整合ChatList逻辑
 */
const viewChatDetail = async (chat) => {
    // 如果有打开的菜单，先关闭
    if (showMenu.value) {
        closeMenu();
        return;
    }
    // 清除原有消息
    store.commit('clearCurrentSessionMessages')
    targetUserId.value = chat.targetId
    // 设置当前会话ID，用于显示聊天内容
    currentSessionId.value = chat.id
    currentSession.value = chat
    store.commit('setCurrentSessionId', currentSessionId.value)
    store.commit('setChatting', true)
    store.commit('clearSessionUnReadCount', currentSessionId.value)

    // 标记会话为已读
    if (chat.unreadCount > 0) {
        await markSessionAsRead(chat.id)
    }

    // 发送进入会话通知
    sendEnterConversationNotice(currentSession)

    // 加载消息历史
    pageNo.value = 1
    await fetchMessageHistory(chat.id)
}

/**
 * 判断是否为当前正在聊天的会话 - 复用NotificationList
 */
const isCurrentChat = (chat) => {
    return currentSessionId.value && currentSessionId.value === chat.id.toString()
}

/**
 * 格式化聊天时间显示 - 复用NotificationList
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
 * 获取聊天预览内容 - 复用NotificationList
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
 * 跳转到联系人列表 - 复用NotificationList
 */
const goToContactList = () => {
    showToast('请先关注后发起聊天')
}

/**
 * 标记全部消息为已读 - 复用NotificationList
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

const clearCurrentSession = () => {
    sendLeaveConversationNotice()
    currentSessionId.value = ''
    currentSession.value = null
}

// 发送进入会话通知
const sendEnterConversationNotice = (currentSession) => {
    if (!currentSessionId.value || !canSendWsMessage.value) return

    store.dispatch('sendWsMessage', {
        msgType: 'CONVERSATION_ENTER',
        data: {
            sessionId: currentSessionId.value,
            targetUserId: currentSession.value.targetUserId,
            isTyping: true
        }
    })
}

// 发送离开会话通知
const sendLeaveConversationNotice = () => {
    if (!currentSessionId.value || !canSendWsMessage.value) return

    store.dispatch('sendWsMessage', {
        msgType: 'CONVERSATION_LEAVE',
        data: {
            sessionId: currentSessionId.value,
            userId: store.state.user.id
        }
    })
}

// 窗口关闭处理
const handleWindowBeforeUnload = () => {
    sendLeaveConversationNotice()
}

// 格式化消息时间
const formatMsgTime = (time) => {
    if (!time) return ''
    const date = new Date(time)
    return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
}

// 加载消息历史
const fetchMessageHistory = async (sessionId) => {
    if (!sessionId || isLoadingLocked.value) return

    isLoadingLocked.value = true
    isLoading.value = true

    try {
        const response = await axios.get(`/dialog/message/history`, {
            params: {
                sessionId,
                pageNum: pageNo.value,
                pageSize: pageSize.value
            }
        })

        if (response.data.code === 200) {
            const { records = [], total = 0} = response.data.data;

            // 检查返回的记录数，如果小于pageSize，说明是最后一页
            if (records.length < pageSize.value) {
                hasMore.value = false;
            }

            // 保存当前滚动位置
            const scrollTop = messageContainer.value?.scrollTop || 0;
            const currentHeight = messageContainer.value?.scrollHeight || 0;

            // 历史消息通过Vuex appendMessage添加
            records.forEach(msg => {
                store.commit('appendMessage', {
                    msgType: 'PRIVATE_MSG',
                    data: {
                        ...msg,
                        selfSend: msg.senderId?.toString() === store.state.user?.id?.toString(),
                        sendTimeFormatted: formatMsgTime(msg.sendTime)
                    }
                });
            });

            // 更精确地判断是否还有更多数据
            const totalLoaded = (pageNo.value - 1) * pageSize.value + records.length;
            hasMore.value = totalLoaded < total;

            // 优化滚动位置恢复逻辑
            if (pageNo.value > 1 && messageContainer.value) {
                await nextTick(() => {
                    const newHeight = messageContainer.value.scrollHeight;
                    const newScrollTop = scrollTop + (newHeight - currentHeight);
                    messageContainer.value.scrollTop = newScrollTop;
                });
            } else if (pageNo.value === 1) {
                await nextTick(() => scrollToBottom());
            }

            // 标记未读消息
            const unreadMsgIds = records.filter(msg => !msg.readTime && !msg.selfSend).map(msg => msg.id);
            if (unreadMsgIds.length > 0) {
                // await markMessagesAsRead(unreadMsgIds)
            }
        } else {
            showToast(`加载聊天记录失败: ${response.data.message || '未知错误'}`);
            // 加载失败时恢复页码
            pageNo.value -= 1;
        }
    } catch (error) {
        console.error('获取消息历史失败:', error)
        showToast('获取消息失败，请重试')
    } finally {
        isLoading.value = false
        isLoadingLocked.value = false
        isLoadingMore.value = false
    }
}
const scrollToBottom = () => {
    // 使用nextTick确保DOM已更新
    nextTick(() => {
        if (messageContainer.value) {
            // 强制刷新布局
            messageContainer.value.offsetHeight; // 触发重排
            messageContainer.value.scrollTop = messageContainer.value.scrollHeight + 10;
        }
    });
};
// 处理消息滚动加载更多
const handleMessageScroll = () => {
    if (!messageContainer.value || isLoadingMore.value || !hasMore.value) return

    const { scrollTop, scrollHeight, clientHeight } = messageContainer.value
    if (scrollTop <= loadMoreThreshold.value) {
        if (scrollTimeout.value) clearTimeout(scrollTimeout.value)

        scrollTimeout.value = setTimeout(() => {
            isLoadingMore.value = true
            pageNo.value += 1
            fetchMessageHistory(currentSessionId.value)
        }, 300)
    }
}

/**
 * 发送文本消息
 */
const sendTextMessage = async  () => {
    const content = inputContent.value
    if (!content) {
        showToast("无法发送空内容")
    }
    const tempId = `temp-${Date.now()}`
    try {
        if (!currentSessionId.value || !store.state.user?.id) return

        // 1. 本地添加临时消息（格式对齐Vuex）
        const tempMsg = {
            id: tempId,
            content,
            contentType: 'TEXT',
            sessionId: currentSessionId.value,
            sendTime: new Date().toISOString(),
            sendTimeFormatted: "",
            senderId: store.state.user.id,
            receiverId: targetUserId.value,
            status: 'SENDING',
            selfSend: true,  // 对齐Vuex的selfSend字段
            isRead: false
        }
        // 临时消息先添加到页面（Vuex会在收到服务器消息后替换）
        store.commit('appendMessage', { msgType: 'PRIVATE_MSG', data: tempMsg })
        inputContent.value = ''
        // 重置文本框高度
        const textarea = document.querySelector('textarea');
        if (textarea) {
            textarea.style.height = 'auto';
            textarea.rows = 1;
        }
        await nextTick(() => scrollToBottom())

        // 2. 调用接口发送
        const response = await axios.post('/dialog/message/send', {
            sessionId: currentSessionId.value,
            contentType: 'TEXT',
            content,
            extInfo: JSON.stringify({
                tempId: tempId
            })
        })

        if (response.data.code !== 200) {
            // 更新临时消息状态为失败
            const tempMsg = {
                id: tempId,
                status: 'FAILED'
            }
            store.commit('updateMessage', { msgType: 'UPDATE_MSG', data: tempMsg})
            throw new Error(response.data.message || '发送失败')
        }
    } catch (error) {
        showToast(`消息发送失败: ${error.response?.data?.message || '请重试'}`)
        // 更新临时消息状态为失败
        const tempMsg = {
            id: tempId,
            status: 'FAILED'
        }
        store.commit('updateMessage', { msgType: 'UPDATE_MSG', data: tempMsg})
    }
}

// 重试发送消息
const retrySendMsg = async (msg) => {
    if (msg.status !== 'FAILED' || !currentSessionId.value) return

    // 更新状态为发送中
    store.commit('updateMessageStatus', {
        msgType: 'PRIVATE_MSG',
        msgId: msg.id,
        status: 'SENDING'
    })

    try {
        const response = await axios.post(`/dialog/message/send`, {
            sessionId: currentSessionId.value,
            content: msg.content,
            contentType: msg.contentType
        })

        if (response.data.code === 200) {
            // 替换为实际消息
            const realMsg = response.data.data
            store.commit('replaceTempMessage', {
                msgType: 'PRIVATE_MSG',
                tempId: msg.id,
                data: {
                    ...realMsg,
                    selfSend: true,
                    status: 'SENT',
                    sendTimeFormatted: formatMsgTime(realMsg.sendTime)
                }
            })
        } else {
            // 标记为发送失败
            store.commit('updateMessageStatus', {
                msgType: 'PRIVATE_MSG',
                msgId: msg.id,
                status: 'FAILED'
            })
            showToast('发送失败，请重试')
        }
    } catch (error) {
        console.error('重试发送消息失败:', error)
        // 标记为发送失败
        store.commit('updateMessageStatus', {
            msgType: 'PRIVATE_MSG',
            msgId: msg.id,
            status: 'FAILED'
        })
        showToast('发送失败，请检查网络')
    }
}

// 标记会话为已读
const markSessionAsRead = async (sessionId) => {
    try {
        await axios.post(`/dialog/session/read`, { sessionId })
        store.commit('markSessionAsRead', sessionId)
    } catch (error) {
        console.error('标记会话为已读失败:', error)
    }
}

// 清空聊天记录确认
const handleConfirmClear = async () => {
    try {
        if (!currentSessionId.value) return

        await axios.post(`/dialog/message/clear`, {
            sessionId: currentSessionId.value
        })

        // 清除本地消息
        store.commit('clearSessionMessages', currentSessionId.value)
        showClearConfirm.value = false
        showToast('聊天记录已清空')
    } catch (error) {
        console.error('清空聊天记录失败:', error)
        showToast('操作失败，请重试')
    }
}

// 解除拉黑用户
const unblockUser = async (sessionId) => {
    try {
        await axios.post(`/user/unblock`, {
            userId: currentSession.value.targetUserId
        })

        // 更新会话状态
        store.commit('updateSessionBlockStatus', {
            sessionId,
            blocked: false
        })

        currentSession.value.blocked = false
        showToast('已解除拉黑')
    } catch (error) {
        console.error('解除拉黑失败:', error)
        showToast('操作失败，请重试')
    }
}

// 生命周期钩子
onMounted(() => {
    startPolling()
    fetchChatConversations(true)
    if (props.shareSessionId) {
        fetchChatConversation()
    }
    fetchUnreadCountByType()
    store.dispatch("initWebSocket")
    window.addEventListener('beforeunload', handleWindowBeforeUnload)
})

onUnmounted(() => {
    stopPolling()
    sendLeaveConversationNotice()
    window.removeEventListener('beforeunload', handleWindowBeforeUnload)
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
    }
}, { immediate: true, deep: true })

// 监听当前会话变化
watch(currentSessionId, (newSessionId, oldSessionId) => {
    if (oldSessionId && oldSessionId !== newSessionId) {
        sendLeaveConversationNotice()
    }

    if (newSessionId) {
        // 重置分页
        pageNo.value = 1
        // 清空当前会话消息
        store.commit('clearCurrentSessionMessages')
        // 加载新会话消息
        fetchMessageHistory(newSessionId)
    }
})
</script>

<style scoped>
/* 基础样式 */
* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

.zhihu-chat-container {
    height: calc(100vh - 48px); /* 减去导航栏高度 */
}

/* 顶部栏样式 */
.shadow-sm {
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

/* 会话项样式 */
.chat-item {
    -webkit-tap-highlight-color: transparent;
    user-select: none;
    -webkit-user-select: none;
    -moz-user-select: none;
    -ms-user-select: none;
    -webkit-touch-callout: none;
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
.icon-fanhui1, .icon-gengduo, .icon-qingchu {
    font-size: 18px;
}

.icon-pinglun, .icon-icon, .icon-tongzhi, .icon-sousuo, .icon-xinzeng, .icon-weixin, .icon-jinyong, .icon-shibai, .icon-chenggong, .icon-yidu, .icon-loading, .icon-shoujihao, .icon-gengduo1, .icon-shanchu, .icon-guanfang {
    font-size: 16px;
}

.icon-kongshuju {
    font-size: 40px;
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

.whitespace-pre-wrap {
    white-space: pre-wrap;
}

/* 输入框样式 */
textarea:focus, input:focus {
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

/* 滚动条样式 */
::-webkit-scrollbar {
    width: 6px;
    height: 6px;
}

::-webkit-scrollbar-track {
    background: transparent;
}

::-webkit-scrollbar-thumb {
    background-color: rgba(156, 163, 175, 0.5);
    border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
    background-color: rgba(156, 163, 175, 0.8);
}

/* 消息气泡样式增强 */
.break-words {
    word-break: break-all;
    word-wrap: break-word;
    overflow-wrap: break-word;
}

/* 颜色样式 */
.bg-white {
    background-color: #ffffff;
}

.bg-blue-500 {
    background-color: #3b82f6;
}

.bg-gray-100 {
    background-color: #f3f4f6;
}

.bg-gray-200 {
    background-color: #e5e7eb;
}

.bg-gray-50 {
    background-color: #f9fafb;
}

.bg-gray-400 {
    background-color: #9ca3af;
}

.text-white {
    color: #ffffff;
}

.text-gray-800 {
    color: #1f2937;
}

.text-gray-700 {
    color: #374151;
}

.text-gray-500 {
    color: #6b7280;
}

.text-gray-400 {
    color: #9ca3af;
}

.text-red-500 {
    color: #ef4444;
}

.text-green-500 {
    color: #10b981;
}

.text-blue-500 {
    color: #3b82f6;
}

.text-amber-500 {
    color: #f59e0b;
}

/* 消息容器样式 */
.overflow-y-auto {
    -webkit-overflow-scrolling: touch;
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

/* 响应式调整 */
@media (max-width: 768px) {
    .zhihu-chat-container {
        flex-direction: column;
    }

    .w-80 {
        width: 100%;
        height: 50%;
    }

    .flex-1 {
        width: 100%;
        height: 50%;
    }

    /* 在移动设备上，只显示当前激活的面板 */
    .w-80:not(.active) {
        display: none;
    }

    .flex-1:not(.active) {
        display: none;
    }
}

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