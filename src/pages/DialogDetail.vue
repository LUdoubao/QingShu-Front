<template>
    <!-- 1. 顶部导航栏（仿B站聊天页：返回+用户信息+更多操作） -->
    <div class="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm">
        <div class="h-14 flex items-center justify-between px-4">
            <!-- 返回按钮 -->
            <button @click="goBack" class="text-gray-900 p-2">
                <i class="iconfont icon-fanhui text-[20px]"></i>
            </button>

            <!-- 用户信息（头像+昵称+在线状态） -->
            <div class="flex items-center">
                <img
                    :src="targetUserAvatar || defaultAvatar"
                    alt="对方头像"
                    class="w-8 h-8 rounded-full object-cover mr-2"
                >
                <div class="text-left">
                    <h2 class="text-sm font-medium text-gray-800">{{ targetUserName }}</h2>
                    <p class="text-[10px] text-gray-500">
                        <span v-if="targetUserIsOnline" class="inline-block w-2 h-2 bg-green-500 rounded-full mr-1"></span>
                        {{ targetUserIsOnline ? '在线' : '离线' }}
                    </p>
                </div>
            </div>

            <!-- 更多操作（三个点） -->
            <button class="text-gray-900 p-2 relative" @click="showActionMenu = !showActionMenu">
                <i class="iconfont icon-gengduo text-[20px]"></i>
                <!-- 操作菜单 -->
                <div v-if="showActionMenu" class="absolute top-full right-0 mt-1 w-36 bg-white rounded-lg shadow-lg z-10 overflow-hidden">
                    <button class="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2" @click="showActionMenu = false; viewUserProfile()">
                        <i class="iconfont icon-shoujihao text-gray-500"></i>
                        <span>查看资料</span>
                    </button>
                    <button class="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2" @click="showActionMenu = false; goToChatHistory()">
                        <i class="iconfont icon-chatRecord text-gray-500"></i>
                        <span>聊天记录</span>
                    </button>
                    <button class="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 flex items-center gap-2" @click="handleClearChat">
                        <i class="iconfont icon-qingchu"></i>
                        <span>清空聊天</span>
                    </button>
                </div>
            </button>
        </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="isLoading" class="fixed top-14 left-0 right-0 bottom-20 flex items-center justify-center bg-gray-50">
        <i class="iconfont icon-loading animate-spin text-gray-500 mr-2 text-xl"></i>
        <span class="text-sm text-gray-500">加载聊天记录中...</span>
    </div>

    <!-- 2. 消息内容区域（顶部留14px，底部留60px给输入框） -->
    <div  class="pt-[45px] pb-[calc(1.5rem+env(safe-area-inset-bottom))] bg-gray-50 h-[calc(100vh-115px)]
        overflow-y-auto flex-1"

                     ref="messageContainer"
         @scroll="handleMessageScroll"

         :class="isLoading ? 'opacity-50' : ''">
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
                v-for="(msg, idx) in messages"
                :key="msg.id || `temp-${idx}`"
            class="flex mb-4"
            :class="msg.selfSend ? 'justify-end' : 'justify-start'"
            >
            <!-- 对方消息 -->
            <div v-if="!msg.selfSend" class="flex items-start">
                <img
                    :src="targetUserAvatar || defaultAvatar"
                    alt="对方头像"
                    class="w-7 h-7 rounded-full object-cover mr-2 mt-0.5"
                >
                <div class="max-w-[70%]">
                    <!-- 消息内容 -->
                    <div
                        class="bg-white rounded-lg rounded-tl-none px-3 py-2 text-sm text-gray-800 shadow-sm"
                    >
                        <!-- 文本消息 -->
                        <p v-if="msg.contentType === 'TEXT'" class="whitespace-pre-wrap">{{ msg.content }}</p>
                    </div>
                    <!-- 消息时间 -->
                    <p class="text-[10px] text-gray-500 mt-1 ml-1">{{ msg.sendTimeFormatted || formatMsgTime(msg.sendTime) }}</p>
                </div>
            </div>

            <!-- 自己消息（直接用Vuex的selfSend标记） -->
            <div v-if="msg.selfSend" class="flex items-start justify-end gap-2">
                <!-- 消息内容容器：占比70%以内，文本右对齐 -->
                <div class="max-w-[70%] text-left">
                    <!-- 消息框：优化圆角、背景色，增加长文本换行保障 -->
                    <div
                        class="bg-blue-500 rounded-lg rounded-tr-none px-3 py-2 text-sm text-white shadow-sm break-words"
                        :class="msg.status === 'FAILED' ? 'bg-gray-400' : ''"
                    >
                        <!-- 发送失败提示 -->
                        <div v-if="msg.status === 'FAILED'" class="flex items-center gap-1 mb-1 text-xs">
                            <i class="iconfont icon-fail"></i>
                            <span>发送失败，点击重试</span>
                        </div>
                        <!-- 文本消息：支持自动换行（含长单词/连续字符） -->
                        <p
                            v-if="msg.contentType === 'TEXT'"
                            class="whitespace-pre-wrap"
                            @click="msg.status === 'FAILED' && retrySendMsg(msg)"
                        >
                            {{ msg.content }}
                        </p>
                    </div>
                    <!-- 消息时间+状态：右对齐，与消息框间距统一 -->
                    <div class="flex justify-end items-center gap-1 mt-1 text-[10px]">
                        <span class="text-gray-500">{{ msg.sendTimeFormatted || formatMsgTime(msg.sendTime) }}</span>
                        <i
                            class="iconfont text-gray-500"
                            :class="[
                                    msg.status === 'SENT' ? 'icon-yifasong text-blue-400' : '',
                                    msg.status === 'FAILED' ? 'icon-fail text-red-500 cursor-pointer hover:text-red-600' : '',
                                    msg.status === 'SENDING' ? 'icon-loading animate-spin text-gray-400' : ''
                                ]"
                            @click="msg.status === 'FAILED' && retrySendMsg(msg)"
                        ></i>
                    </div>
                </div>
                <!-- 自己头像：右侧布局，修正间距和alt文本 -->
                <img
                    :src="store.state.user?.avatarUrl || defaultAvatar"
                    alt="自己头像"
                    class="w-7 h-7 rounded-full object-cover mt-0.5"
                    :title="store.state.user?.nickname || '我'"
                >
            </div>
        </div>

        <!-- 正在输入提示 -->
        <div v-if="isTargetTyping && !isLoading" class="flex justify-start mb-4">
            <img
                :src="targetUserAvatar || defaultAvatar"
                alt="对方头像"
                class="w-7 h-7 rounded-full object-cover mr-2 mt-0.5"
            >
            <div class="bg-white rounded-lg px-3 py-2 text-sm text-gray-500 shadow-sm">
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
            </div>
        </div>

        <!-- 无消息时显示空状态 -->
        <div v-if="messages?.length === 0 && !isLoading && !isLoadingMore" class="flex flex-col items-center justify-center py-10 text-gray-400">
            <i class="iconfont icon-kongshuju text-[40px] mb-3"></i>
            <p class="text-sm">开始聊天吧～</p>
        </div>
    </div>
    </div>

    <!-- 3. 消息输入区域（固定底部） -->
    <div ref="inputArea" class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-2">
        <!-- 输入框区域 -->
        <div class="relative">
            <textarea
                v-model="inputContent"
                placeholder="输入消息..."
                class="w-full px-4 py-2 rounded-full bg-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none min-h-[40px] max-h-[120px]"
                @input="autoResizeTextarea"
                @keydown.enter.prevent="handleSendMsg"
                :disabled="isRecording || isUploading"
            ></textarea>

            <!-- 发送按钮 -->
            <button
                @click="handleSendMsg"
                class="absolute right-2 bottom-2 px-3 py-1 bg-blue-500 text-white text-sm rounded-full"
                :disabled="(!inputContent.trim() && !isUploading) || isRecording || isUploading"
                :class="(!inputContent.trim() && !isUploading) || isRecording || isUploading ? 'opacity-40 cursor-not-allowed' : ''"
            >
                发送
            </button>
        </div>

        <!-- 表情面板（弹出式） -->
        <div v-if="showEmojiPanel && !isRecording && !isUploading" class="absolute bottom-[100px] left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg p-3 max-h-[200px] overflow-y-auto z-20">
            <div class="flex flex-wrap gap-2">
                <button
                    v-for="(emoji, idx) in emojiList"
                    :key="idx"
                    class="text-xl p-1 hover:bg-gray-100 rounded"
                    @click="insertEmoji(emoji)"
                >
                    {{ emoji }}
                </button>
            </div>
        </div>
    </div>

    <!-- 图片预览弹窗 -->
    <div v-if="previewImageUrl" class="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
        <button @click="previewImageUrl = ''" class="absolute top-4 right-4 text-white text-2xl">
            <i class="iconfont icon-guanbi"></i>
        </button>
        <img :src="previewImageUrl" alt="预览图片" class="max-w-full max-h-full object-contain">
    </div>

    <!-- 清空聊天确认弹窗 -->
    <CustomConfirmDialog
        title="清空聊天"
        content="确定删除当前聊天的所有消息记录？此操作不可恢复。"
        confirmText="确定"
        cancelText="取消"
        :visible="showClearConfirm"
        @confirm="handleConfirmClear"
        @cancel="showClearConfirm = false"
        @close="showClearConfirm = false"
    />
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'
import axios from '@/api'
import CustomConfirmDialog from '@/components/CustomConfirmDialog.vue'
import { showToast } from "@/utils/toast.js";

// 状态管理与路由
const router = useRouter()
const store = useStore()

// ---------------------- 核心修改1：从Vuex获取统一状态 ----------------------
// 1. 聊天消息：直接复用Vuex的currentSessionMessages（自动过滤当前会话）
const messages = computed(() => store.state.messages)
// 2. WebSocket状态：从Vuex获取（避免页面重复维护）
const canSendWsMessage = computed(() => store.getters.canSendWsMessage)

// 基础配置
const defaultAvatar = '/images/default-avatar.jpg'
const messageContainer = ref(null) // 消息容器（用于滚动到底部）
const emojiList = ref(['😀', '😂', '🤣', '😃', '😄', '😅', '😆', '😉', '😊', '😋', '😎', '😍', '😘', '🥰', '😗', '😙', '😚', '🙂', '🤗', '🤩', '🤔', '🤨', '😐', '😑', '😶', '🙄', '😏', '😣', '😥', '😮', '🤐', '😯', '😪', '😫', '🥱', '😴', '😌', '😛', '😜', '😝', '🤤', '😒', '😓', '😔', '😕', '🙃', '🤑', '😲', '☹️', '🙁', '😖', '😞', '😟', '😤', '😢', '😭', '😦', '😧', '😨', '😩', '🥺', '😬', '😰', '😱', '😳', '🥵', '🥶', '😡', '😠', '😤', '😪', '🤢', '🤮', '🤧', '😷', '🤒', '🤕'])
const goBackFlag = ref(false);
// 页面状态（仅保留视图相关，数据状态交给Vuex）
const targetUserId = ref('')         // 对方用户ID
const targetUserName = ref('')       // 对方用户名
const targetUserAvatar = ref('')     // 对方头像
const targetUserIsOnline = ref(false)// 对方在线状态
const sessionId = ref('')            // 会话ID
const systemMessages = ref([         // 系统消息列表（视图专用）
    { content: '请友好发言，共同维护良好聊天环境' }
])
const inputContent = ref('')         // 输入框内容（视图专用）
const showEmojiPanel = ref(false)    // 表情面板显示状态（视图专用）
const showActionMenu = ref(false)    // 操作菜单显示状态（视图专用）
const showClearConfirm = ref(false)  // 清空聊天确认弹窗（视图专用）
const previewImageUrl = ref('')      // 图片预览地址（视图专用）
const isLoading = ref(false)         // 整体加载状态（视图专用）
const isLoadingMore = ref(false)     // 加载更多消息中（视图专用）
const hasMore = ref(true)            // 是否有更多历史消息（视图专用）
const pageNo = ref(1)                // 消息分页页码（视图专用）
const pageSize = ref(20)             // 每页消息数量（视图专用）
const isTargetTyping = ref(false)    // 对方正在输入（视图专用）
const isRecording = ref(false)       // 是否正在录制语音（视图专用）
const isUploading = ref(false)       // 是否正在上传文件（视图专用）
// 新增：动态计算底部内边距，避免内容被输入框遮挡
const inputArea = ref(null)
// Props定义
const props = defineProps({
    sessionId: {
        type: String,
        required: true,
        validator: (val) => val.trim() !== ''
    },
    targetUserId: {
        type: String,
        required: true,
        validator: (val) => val.trim() !== ''
    },
    targetUserName: {
        type: String,
        required: false,
        default: '未知用户'
    },
    targetUserAvatar: {
        type: String,
        required: false,
        default: '/images/default-avatar.jpg'
    }
})

// 导航方法
const goBack = () => {
    store.commit('clearCurrentSessionMessages')
    goBackFlag.value = true
    router.back()
}

// ---------------------- 核心修改2：初始化时同步会话状态到Vuex ----------------------
/**
 * 初始化页面参数（同步会话ID到Vuex）
 */
const initPageParams = (newProps = props) => {
    goBackFlag.value = false
    // 1. 赋值基础参数
    targetUserId.value = newProps.targetUserId
    targetUserName.value = newProps.targetUserName
    targetUserAvatar.value = newProps.targetUserAvatar
    sessionId.value = newProps.sessionId

    // 2. 同步当前会话ID到Vuex（关键：让Vuex过滤当前会话消息）
    store.commit('setCurrentSessionId', sessionId.value)

    // 3. 校验参数
    if (!targetUserId.value || !sessionId.value) {
        showToast('聊天参数错误')
        goBack();
    }
}

/**
 * 获取消息历史记录（核心修改：历史消息交给Vuex管理）
 */
const fetchMessageHistory = async () => {
    try {
        if (!targetUserId.value || !sessionId.value || !store.state.user?.id) return

        isLoadingMore.value = pageNo.value > 1
        if (pageNo.value === 1) isLoading.value = true

        const response = await axios.get(`/dialog/message/history`, {
            params: {
                sessionId: sessionId.value,
                pageNum: pageNo.value,
                pageSize: pageSize.value
            }
        })

        if (response.data.code === 200) {
            const { records = [], total = 0} = response.data.data
            // 后端按时间倒序返回，反转数组转为正序（旧→新）
            // const reversedRecords = [...records].reverse()

            // ---------------------- 核心修改：历史消息通过Vuex appendMessage添加 ----------------------
            records.forEach(msg => {
                store.commit('appendMessage', {
                    msgType: 'PRIVATE_MSG',
                    data: {
                        ...msg,
                        // 补充Vuex需要的字段（避免mutation内缺失）
                        selfSend: msg.senderId?.toString() === store.state.user?.id?.toString(),
                        sendTimeFormatted: formatMsgTime(msg.sendTime)
                    }
                })
            })

            // 判断是否有更多消息
            hasMore.value = pageNo.value * pageSize.value < total

            // 滚动到底部（新消息在底部）
            if (pageNo.value === 1) {
                await nextTick(() => scrollToBottom())
            }

            // 标记当前会话所有未读消息为已读
            const unreadMsgIds = records.filter(msg => !msg.readTime && !msg.selfSend).map(msg => msg.id)
            if (unreadMsgIds.length > 0) {
                // await markMessagesAsRead(unreadMsgIds)
            }
        } else {
            showToast(`加载聊天记录失败: ${response.data.message || '未知错误'}`)
        }
    } catch (error) {
        console.error('获取消息历史失败:', error)
        showToast('加载聊天记录失败，请检查网络')
    } finally {
        isLoading.value = false
        isLoadingMore.value = false
    }
}


/**
 * 监听输入框变化，发送"正在输入"状态（通过Vuex发送）
 */
const listenTargetTypingStatus = () => {
    let typingTimer = null
    watch(() => inputContent.value, (newVal) => {
        if (!canSendWsMessage.value || !sessionId.value || !store.state.user?.id) return

        if (newVal.trim()) {
            clearTimeout(typingTimer)
            // 通过Vuex发送状态（自动处理连接状态和队列）
            store.dispatch('sendWsMessage', {
                msgType: 'TYPING_STATUS',
                data: {
                    sessionId: sessionId.value,
                    targetUserId: targetUserId.value,
                    isTyping: true
                }
            })

            // 停止输入3秒后发送"停止输入"
            typingTimer = setTimeout(() => {
                store.dispatch('sendWsMessage', {
                    msgType: 'TYPING_STATUS',
                    data: {
                        sessionId: sessionId.value,
                        targetUserId: targetUserId.value,
                        isTyping: false
                    }
                })
            }, 3000)
        }
    })
}

/**
 * 发送进入会话通知（通过Vuex）
 */
const sendEnterConversationNotice = () => {
    if (!sessionId.value || !store.state.user?.id) return
    store.dispatch('sendWsMessage', {
        msgType: 'CONVERSATION_ENTER',
        data: {
            sessionId: sessionId.value,
            userId: store.state.user.id,
            targetUserId: targetUserId.value
        }
    })
    store.dispatch('initWebSocket')
}

/**
 * 发送离开会话通知（通过Vuex）
 */
const sendLeaveConversationNotice = () => {
    if (!sessionId.value || !store.state.user?.id) return
    store.dispatch('sendWsMessage', {
        msgType: 'CONVERSATION_LEAVE',
        data: {
            sessionId: sessionId.value,
            userId: store.state.user.id
        }
    })
}

// 生命周期钩子（核心修改：移除页面WebSocket监听）
onMounted(() => {
    setupScrollWatcher()
    initPageParams()                // 同步会话状态到Vuex
    fetchMessageHistory()           // 加载历史消息（交给Vuex）
    listenTargetTypingStatus()      // 仅保留输入状态发送
    sendEnterConversationNotice()   // 进入会话通知（通过Vuex）
    window.addEventListener('beforeunload', handleWindowBeforeUnload)
})

onBeforeUnmount(() => {
    goBackFlag.value = true
    // 发送离开通知（通过Vuex）
    sendLeaveConversationNotice()
    store.commit('clearCurrentSessionMessages')
    window.removeEventListener('beforeunload', handleWindowBeforeUnload)
})

// 监听Props变化（同步会话状态到Vuex）
watch(() => props, (newProps) => {
    initPageParams(newProps)        // 重新同步会话ID
    pageNo.value = 1
    hasMore.value = true
    if (canSendWsMessage.value) {
        sendEnterConversationNotice()
    }
}, { immediate: true, deep: true })

// 监听输入框内容变化（不变）
watch(inputContent, () => {
    if (inputContent.value.trim() && showEmojiPanel.value) {
        showEmojiPanel.value = false
    }
})

// ---------------------- 发送消息逻辑（微调：本地临时消息格式对齐Vuex） ----------------------
/**
 * 发送文本消息
 */
const sendTextMessage = async (content = inputContent.value.trim()) => {
    try {
        if (!content || !targetUserId.value || !sessionId.value || !store.state.user?.id) return

        // 1. 本地添加临时消息（格式对齐Vuex）
        const tempMsg = {
            id: `temp-${Date.now()}`,
            content,
            contentType: 'TEXT',
            sessionId: sessionId.value,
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
        await nextTick(() => scrollToBottom())

        // 2. 调用接口发送（不变）
        const response = await axios.post('/dialog/message/send', {
            sessionId: sessionId.value,
            contentType: 'TEXT',
            content
        })

        if (response.data.code === 200) {
            const newMsg = {
                id: tempMsg.id,
                status: 'SENT',
                newId: response.data.data
            }
            store.commit('updateMessage', { msgType: 'UPDATE_MSG', data: newMsg })
        } else {
            throw new Error(response.data.message || '发送失败')
        }
    } catch (error) {
        console.error('发送文本消息失败:', error)
        showToast(`消息发送失败: ${error.response?.data?.message || '请重试'}`)
        // 更新临时消息状态为失败
        const tempMsgId = `temp-${Date.now().toString().slice(0, -3)}`
        const msgIndex = store.state.messages.findIndex(m => m.id === tempMsgId)
        if (msgIndex !== -1) {
            store.state.messages[msgIndex].status = 'FAILED'
        }
    }
}

/**
 * 重试发送失败的消息
 */
const retrySendMsg = async (msg) => {
    try {
        // 更新消息状态为发送中
        const msgIndex = store.state.messages.findIndex(m => m.id === msg.id)
        if (msgIndex === -1) return
        store.state.messages[msgIndex].status = 'SENDING'

        // 重新发送消息（不变）
        let response
        if (msg.contentType === 'TEXT') {
            response = await axios.post('/dialog/message/send', {
                sessionId: sessionId.value,
                contentType: 'TEXT',
                content: msg.content
            })
        } else {
            response = await axios.post('/chat/send', {
                sessionId: sessionId.value,
                senderId: store.state.user.id,
                receiverId: targetUserId.value,
                contentType: msg.contentType,
                content: msg.content,
                extra: msg.extra
            })
        }

        if (response.data.code === 200) {
            showToast('消息重新发送成功')
        } else {
            throw new Error(response.data.msg || '重试失败')
        }
    } catch (error) {
        console.error('重试发送消息失败:', error)
        showToast(`重试失败: ${error.message || '请稍后再试'}`)
        // 恢复失败状态
        const msgIndex = store.state.messages.findIndex(m => m.id === msg.id)
        if (msgIndex !== -1) {
            store.state.messages[msgIndex].status = 'FAILED'
        }
    }
}

// ---------------------- 核心修改4：清空聊天记录调用Vuex mutation ----------------------
/**
 * 确认清空聊天
 */
const handleConfirmClear = async () => {
    try {
        if (!sessionId.value || !store.state.user?.id) return

        isLoading.value = true
        await axios.post('/dialog/message/clear', {
            conversationId: sessionId.value,
            operatorId: store.state.user.id
        })

        // 调用Vuex清空当前会话消息（统一状态）
        store.commit('clearCurrentSessionMessages')
        showToast('聊天记录已清空')
    } catch (error) {
        console.error('清空聊天记录失败:', error)
        showToast(`清空失败: ${error.message || '请重试'}`)
    } finally {
        isLoading.value = false
        showClearConfirm.value = false
    }
}

// ---------------------- 其他方法（媒体操作、格式处理等，保持不变） ----------------------
/**
 * 标记消息为已读
 */
const markMessagesAsRead = async (msgIds) => {
    try {
        if (!msgIds || msgIds.length === 0 || !sessionId.value || !store.state.user?.id) return

        await axios.post('/dialog/message/read', {
            sessionId: sessionId.value,
            msgIds: msgIds
        })

        // 同步到Vuex（需在Vuex新增updateMsgReadStatus mutation）
        store.commit('updateMsgReadStatus', msgIds)
    } catch (error) {
        console.error('标记消息已读失败:', error)
    }
}


/**
 * 发送消息（文本/媒体）
 */
const handleSendMsg = () => {
    const content = inputContent.value.trim()
    if (content && !isRecording.value && !isUploading.value) {
        sendTextMessage(content)
    }
}

/**
 * 自动调整文本框高度
 */
const autoResizeTextarea = (e) => {
    const textarea = e.target
    textarea.style.height = 'auto'
    const maxHeight = 120
    const scrollHeight = textarea.scrollHeight
    textarea.style.height = `${Math.min(scrollHeight, maxHeight)}px`
}

/**
 * 插入表情到输入框
 */
const insertEmoji = (emoji) => {
    inputContent.value += emoji
    const textarea = document.querySelector('textarea')
    if (textarea) {
        const event = new Event('input', { bubbles: true })
        textarea.dispatchEvent(event)
    }
}

/**
 * 滚动到底部（新消息位置）- 修复版
 */
const scrollToBottom = () => {
    // 使用nextTick确保DOM已更新
    nextTick(() => {
        if (messageContainer.value) {
            console.log('滚动到底部')
            // 强制刷新布局
            messageContainer.value.offsetHeight; // 触发重排
            messageContainer.value.scrollTop = messageContainer.value.scrollHeight + 10;
        }
    });
};
// 监听滚动状态变化
const setupScrollWatcher = () => {
    // 监听Vuex中的滚动标记
    watch(
        () => store.getters.shouldScrollToBottom,
        () => {
            if (messageContainer.value) {
                handleAutoScroll()
            }
        },
        { immediate: true }
    )
}
// 处理自动滚动逻辑
const handleAutoScroll = async () => {
    try {
        // 执行滚动
        scrollToBottom()

        // 无论是否滚动，都重置标记
        store.commit('resetScrollFlag')
    } catch (error) {
        console.error('自动滚动失败:', error)
        // 出错时也需要重置标记，避免死循环
        store.commit('resetScrollFlag')
    }
}
/**
 * 处理消息列表滚动（加载更多历史消息）
 */
const handleMessageScroll = () => {
    if (!messageContainer.value || isLoading.value || isLoadingMore.value || !hasMore.value || goBackFlag.value) return

    if (messageContainer.value.scrollTop <= 100) {
        pageNo.value += 1
        fetchMessageHistory()
    }
}

/**
 * 格式化消息时间
 */
const formatMsgTime = (timeStr) => {
    if (!timeStr) return ''

    const date = new Date(timeStr)
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const msgDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000)

    if (msgDate.getTime() === today.getTime()) {
        return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    }
    if (msgDate.getTime() === yesterday.getTime()) {
        return `昨天 ${date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`
    }
    if (date.getFullYear() === now.getFullYear()) {
        return `${date.getMonth() + 1}-${date.getDate()} ${date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`
    }
    return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()} ${date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`
}

/**
 * 查看用户资料
 */
const viewUserProfile = () => {
    if (targetUserId.value) {
        router.push({
            path: '/user/profile',
            query: { userId: targetUserId.value }
        })
    }
}

/**
 * 查看完整聊天记录
 */
const goToChatHistory = () => {
    if (sessionId.value) {
        router.push({
            path: '/chat/history',
            query: {
                sessionId: sessionId.value,
                targetUserId: targetUserId.value,
                targetUserName: targetUserName.value,
                targetUserAvatar: targetUserAvatar.value
            }
        })
    }
}

/**
 * 窗口关闭处理
 */
const handleWindowBeforeUnload = () => {
    sendLeaveConversationNotice()
}
</script>

<style scoped>
/* 补充：确保长文本换行生效（兼容部分浏览器） */
.break-words {
    word-break: break-all;
    word-wrap: break-word;
}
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

/* 消息容器样式 */
.overflow-y-auto {
    -webkit-overflow-scrolling: touch;
}

/* 消息气泡样式 */
.bg-white {
    background-color: #ffffff;
}

.bg-blue-500 {
    background-color: #3b82f6;
}

.bg-blue-600 {
    background-color: #2563eb;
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

.bg-red-50 {
    background-color: #fef2f2;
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

.text-blue-400 {
    color: #93c5fd;
}

.text-blue-500 {
    color: #3b82f6;
}

.text-red-500 {
    color: #ef4444;
}

.text-green-500 {
    color: #22c55e;
}

.text-blue-200 {
    color: #bfdbfe;
}

/* 图标样式 */
.icon-fanhui, .icon-gengduo {
    font-size: 18px;
}

.icon-biaoqing, .icon-tupian, .icon-wenjian, .icon-yuyin, .icon-guanbi, .icon-yuyinbofang, .icon-xiazai, .icon-preview, .icon-file, .icon-kongshuju, .icon-yidu, .icon-weidu, .icon-fail, .icon-loading, .icon-shoujihao, .icon-chatRecord, .icon-qingchu, .icon-guanfang {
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

.whitespace-pre-wrap {
    white-space: pre-wrap;
}

/* 输入框样式 */
textarea:focus {
    outline: none;
}

/* 正在输入动画 */
.typing-dot {
    display: inline-block;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background-color: #6b7280;
    margin: 0 2px;
    animation: typing 1.4s infinite ease-in-out both;
}

.typing-dot:nth-child(1) {
    animation-delay: -0.32s;
}

.typing-dot:nth-child(2) {
    animation-delay: -0.16s;
}

@keyframes typing {
    0%, 80%, 100% {
        transform: scale(0);
    }
    40% {
        transform: scale(1);
    }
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

/* 操作菜单样式 */
.action-menu {
    position: absolute;
    top: 100%;
    right: 0;
    margin-top: 4px;
    background-color: #ffffff;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    z-index: 10;
}

/* 语音进度条 */
.voice-progress {
    transition: width 0.1s linear;
}

/* 图片预览 */
img[alt="预览图片"] {
    max-height: 90vh;
}

/* 响应式适配 */
@media (max-width: 320px) {
    .max-w-\[70\%\] {
        max-width: 65%;
    }

    .text-xs {
        font-size: 11px;
    }

    .icon-fanhui, .icon-gengduo {
        font-size: 16px;
    }

    .icon-biaoqing, .icon-tupian, .icon-wenjian, .icon-yuyin {
        font-size: 14px;
    }
}
</style>
