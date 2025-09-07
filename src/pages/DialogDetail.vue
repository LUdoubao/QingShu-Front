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
                    <button class="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2" @click="showActionMenu = false">
                        <i class="iconfont icon-shoujihao text-gray-500"></i>
                        <span>查看资料</span>
                    </button>
                    <button class="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2" @click="showActionMenu = false">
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

    <!-- 2. 消息内容区域（顶部留14px，底部留60px给输入框） -->
    <div class="pt-14 pb-20 bg-gray-50 min-h-screen overflow-y-auto" ref="messageContainer" @scroll="handleMessageScroll">
        <!-- 加载更多提示 -->
        <div v-if="isLoadingMore" class="text-center py-2 text-xs text-gray-500">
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

            <!-- 聊天消息 -->
            <div
                v-for="(msg, idx) in messages"
                :key="msg.msgId"
                class="flex mb-4"
                :class="isSelfMsg(msg) ? 'justify-end' : 'justify-start'"
            >
                <!-- 对方消息 -->
                <div v-if="!isSelfMsg(msg)" class="flex items-start">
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
                            <p v-if="msg.msgType === 'TEXT'" class="whitespace-pre-wrap">{{ msg.content }}</p>
                        </div>
                        <!-- 消息时间 -->
                        <p class="text-[10px] text-gray-500 mt-1 ml-1">{{ formatMsgTime(msg.sendTime) }}</p>
                    </div>
                </div>

                <!-- 自己消息（优化后） -->
                <div v-if="isSelfMsg(msg)" class="flex items-start justify-end gap-2">
                    <!-- 消息内容容器：占比70%以内，文本右对齐 -->
                    <div class="max-w-[70%] text-left">
                        <!-- 消息框：优化圆角、背景色，增加长文本换行保障 -->
                        <div
                            class="bg-blue-500 rounded-lg rounded-tr-none px-3 py-2 text-sm text-white shadow-sm break-words"
                        >
                            <!-- 文本消息：支持自动换行（含长单词/连续字符） -->
                            <p
                                v-if="msg.msgType === 'TEXT'"
                                class="whitespace-pre-wrap"
                            >
                                {{ msg.content }}
                            </p>
                        </div>
                        <!-- 消息时间+状态：右对齐，与消息框间距统一 -->
                        <div class="flex justify-end items-center gap-1 mt-1 text-[10px]">
                            <span class="text-gray-500">{{ formatMsgTime(msg.sendTime) }}</span>
                            <i
                                class="iconfont text-gray-500"
                                :class="[
                                    msg.sendStatus === 'SUCCESS' ? 'icon-yidu text-blue-400' : '',
                                    msg.sendStatus === 'FAIL' ? 'icon-fail text-red-500 cursor-pointer hover:text-red-600' : '',
                                    msg.sendStatus === 'LOADING' ? 'icon-loading animate-spin text-gray-400' : '' ]"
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
            <div v-if="isTargetTyping" class="flex justify-start mb-4">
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
            <div v-if="messages.length === 0 && !isLoadingMore" class="flex flex-col items-center justify-center py-10 text-gray-400">
                <i class="iconfont icon-kongshuju text-[40px] mb-3"></i>
                <p class="text-sm">开始聊天吧～</p>
            </div>
        </div>
    </div>

    <!-- 3. 消息输入区域（固定底部） -->
    <div class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-2">
        <!-- 功能按钮区 -->
        <div class="flex items-center justify-between px-2 mb-1">
            <div class="flex items-center gap-3">
                <!-- 表情按钮 -->
                <button @click="showEmojiPanel = !showEmojiPanel" class="text-gray-500">
                    <i class="iconfont icon-biaoqing text-xl"></i>
                </button>
            </div>
            <!-- 语音录制时长（仅录制时显示） -->
            <span v-if="isRecording" class="text-xs text-red-500">
                {{ formatRecordDuration(recordDuration) }}
            </span>
        </div>

        <!-- 输入框区域 -->
        <div class="relative">
            <textarea
                v-model="inputContent"
                placeholder="输入消息..."
                class="w-full px-4 py-2 rounded-full bg-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none min-h-[40px] max-h-[120px]"
                @input="autoResizeTextarea"
                @keydown.enter.prevent="handleSendMsg"
            ></textarea>

            <!-- 发送按钮 -->
            <button
                @click="handleSendMsg"
                class="absolute right-2 bottom-2 px-3 py-1 bg-blue-500 text-white text-sm rounded-full"
                :disabled="!inputContent.trim() && !isUploading"
                :class="(!inputContent.trim() && !isUploading) ? 'opacity-40 cursor-not-allowed' : ''"
            >
                发送
            </button>
        </div>

        <!-- 表情面板（弹出式） -->
        <div v-if="showEmojiPanel" class="absolute bottom-[100px] left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg p-3 max-h-[200px] overflow-y-auto">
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

        <!-- 上传进度条（仅上传时显示） -->
        <div v-if="isUploading" class="mt-1 px-4">
            <div class="w-full bg-gray-200 rounded-full h-1">
                <div class="bg-blue-500 h-1 rounded-full" :style="{ width: uploadProgress + '%' }"></div>
            </div>
            <p class="text-[10px] text-gray-500 mt-0.5 text-center">
                {{ uploadProgress }}% {{ uploadType === 'IMAGE' ? '图片上传中...' : '文件上传中...' }}
            </p>
        </div>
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
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'
import axios from '@/api'
import CustomConfirmDialog from '@/components/CustomConfirmDialog.vue'
import { showToast } from "@/utils/toast.js";

// 状态管理与路由
const router = useRouter()
const route = useRoute()
const store = useStore()

// 基础配置
const defaultAvatar = '/images/default-avatar.jpg'
const messageContainer = ref(null) // 消息容器（用于滚动到底部）
const emojiList = ref(['😀', '😂', '🤣', '😃', '😄', '😅', '😆', '😉', '😊', '😋', '😎', '😍', '😘', '🥰', '😗', '😙', '😚', '🙂', '🤗', '🤩', '🤔', '🤨', '😐', '😑', '😶', '🙄', '😏', '😣', '😥', '😮', '🤐', '😯', '😪', '😫', '🥱', '😴', '😌', '😛', '😜', '😝', '🤤', '😒', '😓', '😔', '😕', '🙃', '🤑', '😲', '☹️', '🙁', '😖', '😞', '😟', '😤', '😢', '😭', '😦', '😧', '😨', '😩', '🥺', '😬', '😰', '😱', '😳', '🥵', '🥶', '😡', '😠', '😤', '😪', '🤢', '🤮', '🤧', '😷', '🤒', '🤕'])

// 页面状态
const targetUserId = ref('')         // 对方用户ID
const targetUserName = ref('')       // 对方用户名
const targetUserAvatar = ref('')     // 对方头像
const targetUserIsOnline = ref(false)// 对方在线状态
const conversationId = ref('')       // 会话ID
// 消息列表
const messages = ref([
    // ---------------------- 对方消息示例（文本类型）----------------------
    {
        msgId: '60d21b4667d0d8992e610c85', // 消息唯一ID（MongoDB ObjectId格式）
        senderId: 1001, // 发送者ID（对方用户ID，对应之前会话列表的张三）
        receiverId: 4, // 接收者ID（当前登录用户）
        msgType: 'TEXT', // 消息类型：TEXT（文本）、IMAGE（图片）、VOICE（语音）、FILE（文件）
        content: '你上次分享的技术文档我看完了，里面关于WebSocket的部分很实用！', // 消息内容（文本直接存内容）
        sendTime: '2025-09-07 14:23:45', // 发送时间（格式：YYYY-MM-DD HH:mm:ss）
        isRead: true, // 是否已读（对方消息需标记读状态）
        sendStatus: 'SUCCESS', // 发送状态（对方消息默认成功，自己消息需区分LOADING/SUCCESS/FAIL）
        msgSource: 'USER', // 消息来源：USER（用户）、AI（AI助手）、SYSTEM（系统）
        extra: { // 额外扩展字段（可选）
            isRecalled: false, // 是否撤回
            recallTime: null // 撤回时间（null表示未撤回）
        }
    },
    // ---------------------- 自己消息示例（图片类型）----------------------
    {
        msgId: '60d21b4667d0d8992e610c86', // 消息唯一ID
        senderId: 4, // 发送者ID（当前登录用户）
        receiverId: 1001, // 接收者ID（对方用户ID）
        msgType: 'TEXT',
        content: 'https://picsum.photos/id/237/400/300', // 图片消息存URL（实际项目用后端返回的文件地址）
        sendTime: '2025-09-07 14:25:12', // 发送时间（比对方消息晚，符合聊天时序）
        isRead: true, // 是否已读（自己消息默认已读）
        sendStatus: 'SUCCESS', // 发送状态：SUCCESS（成功）、LOADING（发送中）、FAIL（失败）
        msgSource: 'USER', // 消息来源
    }
])
const systemMessages = ref([         // 系统消息列表
    { content: '请友好发言' }
])
const inputContent = ref('')         // 输入框内容
const showEmojiPanel = ref(false)    // 表情面板显示状态
const showActionMenu = ref(false)    // 操作菜单显示状态
const showClearConfirm = ref(false)  // 清空聊天确认弹窗
const previewImageUrl = ref('')      // 图片预览地址
const isLoadingMore = ref(false)     // 加载更多消息中
const hasMore = ref(true)            // 是否有更多历史消息
const pageNo = ref(1)                // 消息分页页码
const pageSize = ref(20)             // 每页消息数量
const isTargetTyping = ref(false)    // 对方正在输入
const isRecording = ref(false)       // 是否正在录制语音
const recordDuration = ref(0)        // 语音录制时长（秒）
const recordTimer = ref(null)        // 录制计时器
const isUploading = ref(false)       // 是否正在上传文件
const uploadProgress = ref(0)        // 上传进度（%）
const uploadType = ref('')           // 上传类型（IMAGE/FILE）
// 1. 通过props接收路由参数（与路由配置中的props映射对应）
// 无需再通过$route.query获取，组件解耦，便于测试
const props = defineProps({
    conversationId: {
        type: String, // 会话ID：通常为字符串（如UUID）或Number（自增ID）
        required: true, // 必传参数（路由beforeEnter已校验，此处双重保障）
        validator: (val) => val.trim() !== '' // 校验非空
    },
    targetUserId: {
        type: String, // 目标用户ID：同conversationId类型
        required: true,
        validator: (val) => val.trim() !== ''
    },
    targetUserName: {
        type: String,
        required: false,
        default: '未知用户' // 默认值（避免显示空）
    },
    targetUserAvatar: {
        type: String,
        required: false,
        default: '/images/default-avatar.jpg' // 默认头像（参数缺失时显示）
    }
})
// 生命周期钩子
onMounted(() => {
    // 1. 初始化页面参数（从路由query获取）
    initPageParams()
    // 2. 获取历史消息
    fetchMessageHistory()
    // 3. 监听WebSocket消息（实时接收新消息）
    initWebSocketListener()
    // 4. 监听对方输入状态
    listenTargetTypingStatus()
})

onUnmounted(() => {
    // 1. 清除录制计时器
    if (recordTimer.value) {
        clearInterval(recordTimer.value)
    }
    // 2. 取消WebSocket监听（避免内存泄漏）
    removeWebSocketListener()
    // 3. 停止语音播放（如有）
    stopVoicePlay()
})

// 监听路由参数变化（如从其他页面返回）
watch(() => route.query, (newQuery) => {
    initPageParams(newQuery)
    fetchMessageHistory()
}, { immediate: true })

// 初始化页面参数
// 3. 原组件逻辑（initPageParams等方法可直接使用props参数，无需再解析$route）
// 示例：原initPageParams方法简化（无需再从route.query获取）
const initPageParams = () => {
    // 直接使用props参数赋值
    targetUserId.value = props.targetUserId
    targetUserName.value = props.targetUserName
    targetUserAvatar.value = props.targetUserAvatar
    conversationId.value = props.conversationId

    // 原校验逻辑（参数缺失已被路由守卫拦截，此处可保留双重校验）
    if (!targetUserId.value || !conversationId.value) {
        showToast('聊天参数错误')
        router.push('/chat')
    }
}


// 接口请求方法
/**
 * 获取消息历史记录
 */
const fetchMessageHistory = async () => {
    try {
        if (!targetUserId.value || !conversationId.value) return

        isLoadingMore.value = true
        const response = await axios.get(`/chat/messages`, {
            params: {
                userId: store.state.user.id,
                conversationId: conversationId.value,
                pageNo: pageNo.value,
                pageSize: pageSize.value,
                order: 'ASC' // 按时间升序获取（旧消息在前）
            }
        })

        if (response.data.code === 200) {
            const { list, total } = response.data.data
            // 第一页消息：直接赋值
            if (pageNo.value === 1) {
                messages.value = list
            } else {
                // 后续页消息： prepend到列表前面（旧消息在前）
                messages.value = [...list, ...messages.value]
            }

            // 判断是否有更多消息
            hasMore.value = pageNo.value * pageSize.value < total

            // 滚动到底部（新消息在底部）
            nextTick(() => scrollToBottom())

            // 更新对方在线状态
            targetUserIsOnline.value = response.data.data.targetUserIsOnline
        }
    } catch (error) {
        console.error('获取消息历史失败:', error)
        showToast('加载聊天记录失败')
    } finally {
        isLoadingMore.value = false
    }
}

/**
 * 发送文本消息
 */
const sendTextMessage = async () => {
    try {
        const content = inputContent.value.trim()
        if (!content) return

        // 1. 本地添加消息（优化体验）
        const tempMsg = {
            msgId: `temp-${Date.now()}`,
            content,
            msgType: 'TEXT',
            sendTime: new Date().toISOString(),
            senderId: store.state.user.id,
            receiverId: targetUserId.value,
            sendStatus: 'LOADING' // 发送中状态
        }
        messages.value.push(tempMsg)
        inputContent.value = '' // 清空输入框
        scrollToBottom() // 滚动到底部

        // 2. 调用接口发送消息
        const response = await axios.post('/chat/send', {
            conversationId: conversationId.value,
            senderId: store.state.user.id,
            receiverId: targetUserId.value,
            msgType: 'TEXT',
            content
        })

        if (response.data.code === 200) {
            // 3. 更新消息状态为成功
            const msgIndex = messages.value.findIndex(m => m.msgId === tempMsg.msgId)
            if (msgIndex !== -1) {
                messages.value[msgIndex] = {
                    ...tempMsg,
                    msgId: response.data.data.msgId,
                    sendStatus: 'SUCCESS',
                    sendTime: response.data.data.sendTime
                }
            }
        } else {
            // 4. 更新消息状态为失败
            throw new Error('发送失败')
        }
    } catch (error) {
        console.error('发送文本消息失败:', error)
        showToast('消息发送失败，请重试')
        // 更新消息状态为失败
        const msgIndex = messages.value.findIndex(m => m.msgId.startsWith('temp-'))
        if (msgIndex !== -1) {
            messages.value[msgIndex].sendStatus = 'FAIL'
        }
    }
}

/**
 * 发送媒体消息（图片/文件/语音）
 */
const sendMediaMessage = async (msgType, content, extra = {}) => {
    try {
        // 1. 本地添加消息
        const tempMsg = {
            msgId: `temp-${Date.now()}`,
            content,
            msgType,
            sendTime: new Date().toISOString(),
            senderId: store.state.user.id,
            receiverId: targetUserId.value,
            sendStatus: 'LOADING',
            ...extra
        }
        messages.value.push(tempMsg)
        scrollToBottom()

        // 2. 调用接口发送消息
        const response = await axios.post('/chat/send', {
            conversationId: conversationId.value,
            senderId: store.state.user.id,
            receiverId: targetUserId.value,
            msgType,
            content,
            ...extra
        })

        if (response.data.code === 200) {
            // 3. 更新消息状态为成功
            const msgIndex = messages.value.findIndex(m => m.msgId === tempMsg.msgId)
            if (msgIndex !== -1) {
                messages.value[msgIndex] = {
                    ...tempMsg,
                    msgId: response.data.data.msgId,
                    sendStatus: 'SUCCESS',
                    sendTime: response.data.data.sendTime
                }
            }
        } else {
            throw new Error('发送失败')
        }
    } catch (error) {
        console.error(`发送${msgType}消息失败:`, error)
        showToast('媒体消息发送失败，请重试')
        // 更新消息状态为失败
        const msgIndex = messages.value.findIndex(m => m.msgId === tempMsg.msgId)
        if (msgIndex !== -1) {
            messages.value[msgIndex].sendStatus = 'FAIL'
        }
    } finally {
        isUploading.value = false
        uploadProgress.value = 0
    }
}

// WebSocket相关方法
/**
 * 初始化WebSocket监听（接收新消息）
 */
const initWebSocketListener = () => {
    const ws = store.state.webSocket
    if (ws && ws.readyState === WebSocket.OPEN) {
        ws.addEventListener('message', handleWebSocketMessage)
    }
}

/**
 * 移除WebSocket监听
 */
const removeWebSocketListener = () => {
    const ws = store.state.webSocket
    if (ws) {
        ws.removeEventListener('message', handleWebSocketMessage)
    }
}

/**
 * 处理WebSocket接收的消息
 */
const handleWebSocketMessage = (event) => {
    try {
        const msg = JSON.parse(event.data)
        // 仅处理当前会话的私信消息
        if (msg.msgType === 'PRIVATE_MSG' && msg.data.conversationId === conversationId.value) {
            const newMsg = msg.data
            messages.value.push(newMsg)
            // 标记消息为已读（如果是对方发送的）
            if (newMsg.senderId !== store.state.user.id) {
                markMessageAsRead(newMsg.msgId)
            }
            // 滚动到底部
            nextTick(() => scrollToBottom())
        }
        // 处理对方正在输入状态
        if (msg.msgType === 'TYPING_STATUS' && msg.data.targetUserId === store.state.user.id) {
            isTargetTyping.value = msg.data.isTyping
            // 5秒后自动关闭正在输入提示
            if (isTargetTyping.value) {
                setTimeout(() => {
                    isTargetTyping.value = false
                }, 5000)
            }
        }
    } catch (error) {
        console.error('处理WebSocket消息失败:', error)
    }
}

/**
 * 监听对方输入状态（发送输入状态给后端）
 */
const listenTargetTypingStatus = () => {
    let typingTimer = null
    // 监听输入框变化
    watch(() => inputContent.value, (newVal) => {
        const ws = store.state.webSocket
        if (!ws || ws.readyState !== WebSocket.OPEN) return

        // 输入时发送"正在输入"状态
        if (newVal.trim()) {
            clearTimeout(typingTimer)
            ws.send(JSON.stringify({
                msgType: 'TYPING_STATUS',
                data: {
                    conversationId: conversationId.value,
                    targetUserId: targetUserId.value,
                    isTyping: true
                }
            }))

            // 停止输入3秒后发送"停止输入"状态
            typingTimer = setTimeout(() => {
                ws.send(JSON.stringify({
                    msgType: 'TYPING_STATUS',
                    data: {
                        conversationId: conversationId.value,
                        targetUserId: targetUserId.value,
                        isTyping: false
                    }
                }))
            }, 3000)
        }
    })
}

/**
 * 标记消息为已读
 */
const markMessageAsRead = async (msgId) => {
    try {
        await axios.post('/chat/mark-read', {
            conversationId: conversationId.value,
            userId: store.state.user.id,
            msgId
        })
    } catch (error) {
        console.error('标记消息已读失败:', error)
    }
}

// 消息输入相关方法
/**
 * 发送消息（文本/媒体）
 */
const handleSendMsg = () => {
    const content = inputContent.value.trim()
    if (content) {
        sendTextMessage()
    }
}

/**
 * 自动调整文本框高度
 */
const autoResizeTextarea = (e) => {
    const textarea = e.target
    textarea.style.height = 'auto'
    textarea.style.height = `${textarea.scrollHeight}px`
}

/**
 * 插入表情到输入框
 */
const insertEmoji = (emoji) => {
    inputContent.value += emoji
    // 触发输入框高度调整
    const event = new Event('input', { bubbles: true })
    document.querySelector('textarea').dispatchEvent(event)
}

// 媒体操作相关方法
/**
 * 处理图片上传
 */
const handleImageUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    // 校验文件类型和大小（仅允许图片，最大5MB）
    const isImage = file.type.startsWith('image/')
    const isLt5M = file.size / 1024 / 1024 < 5
    if (!isImage) {
        showToast('请选择图片文件')
        return
    }
    if (!isLt5M) {
        showToast('图片大小不能超过5MB')
        return
    }

    // 上传图片
    isUploading.value = true
    uploadType.value = 'IMAGE'
    uploadProgress.value = 0

    try {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('type', 'IMAGE')

        const response = await axios.post('/file/upload', formData, {
            onUploadProgress: (progressEvent) => {
                // 计算上传进度
                const percent = Math.round((progressEvent.loaded / progressEvent.total) * 100)
                uploadProgress.value = percent
            }
        })

        if (response.data.code === 200) {
            // 上传成功，发送图片消息
            sendMediaMessage('IMAGE', response.data.data.fileUrl, {
                imageWidth: response.data.data.width,
                imageHeight: response.data.data.height
            })
        } else {
            throw new Error('图片上传失败')
        }
    } catch (error) {
        console.error('图片上传失败:', error)
        showToast('图片上传失败，请重试')
        isUploading.value = false
        uploadProgress.value = 0
    }

    // 重置文件输入框
    e.target.value = ''
}

/**
 * 处理文件上传
 */
const handleFileUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    // 校验文件大小（最大20MB）
    const isLt20M = file.size / 1024 / 1024 < 20
    if (!isLt20M) {
        showToast('文件大小不能超过20MB')
        return
    }

    // 上传文件
    isUploading.value = true
    uploadType.value = 'FILE'
    uploadProgress.value = 0

    try {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('type', 'FILE')

        const response = await axios.post('/file/upload', formData, {
            onUploadProgress: (progressEvent) => {
                const percent = Math.round((progressEvent.loaded / progressEvent.total) * 100)
                uploadProgress.value = percent
            }
        })

        if (response.data.code === 200) {
            // 上传成功，发送文件消息
            sendMediaMessage('FILE', response.data.data.fileUrl, {
                fileName: file.name,
                fileSize: file.size,
                fileType: file.type
            })
        } else {
            throw new Error('文件上传失败')
        }
    } catch (error) {
        console.error('文件上传失败:', error)
        showToast('文件上传失败，请重试')
        isUploading.value = false
        uploadProgress.value = 0
    }

    // 重置文件输入框
    e.target.value = ''
}

/**
 * 开始录制语音
 */
const startRecordVoice = () => {
    isRecording.value = true
    recordDuration.value = 0
    // 启动计时器
    recordTimer.value = setInterval(() => {
        recordDuration.value += 1
        // 限制最长录制时间（60秒）
        if (recordDuration.value >= 60) {
            stopRecordVoice()
        }
    }, 1000)

    // 此处应调用浏览器媒体API开始录制（实际项目需实现）
    showToast('开始录制语音...')
}

/**
 * 停止录制语音
 */
const stopRecordVoice = () => {
    if (!isRecording.value) return

    isRecording.value = false
    clearInterval(recordTimer.value)

    // 校验录制时长（至少1秒）
    if (recordDuration.value < 1) {
        showToast('录制时间过短')
        return
    }

    // 模拟语音上传（实际项目需替换为真实录制文件）
    isUploading.value = true
    uploadType.value = 'VOICE'
    uploadProgress.value = 0

    // 模拟上传进度
    const progressTimer = setInterval(() => {
        uploadProgress.value += 20
        if (uploadProgress.value >= 100) {
            clearInterval(progressTimer)
            // 上传完成，发送语音消息
            sendMediaMessage('VOICE', '/voice/demo.mp3', {
                voiceDuration: recordDuration.value
            })
        }
    }, 500)
}

/**
 * 播放语音
 */
const playVoice = (voiceUrl) => {
    // 此处应调用音频API播放语音（实际项目需实现）
    showToast(`播放语音: ${voiceUrl}`)
}

/**
 * 停止语音播放
 */
const stopVoicePlay = () => {
    // 停止音频播放（实际项目需实现）
}

/**
 * 下载文件
 */
const downloadFile = (fileUrl) => {
    // 创建a标签下载文件
    const a = document.createElement('a')
    a.href = fileUrl
    a.download = fileUrl.split('/').pop()
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
}

/**
 * 预览图片
 */
const previewImage = (imageUrl) => {
    previewImageUrl.value = imageUrl
}

// 消息列表滚动相关方法
/**
 * 滚动到底部（新消息位置）
 */
const scrollToBottom = () => {
    if (messageContainer.value) {
        messageContainer.value.scrollTop = messageContainer.value.scrollHeight
    }
}

/**
 * 处理消息列表滚动（加载更多历史消息）
 */
const handleMessageScroll = () => {
    if (!messageContainer.value || isLoadingMore.value || !hasMore.value) return

    // 滚动到顶部时加载更多
    if (messageContainer.value.scrollTop <= 100) {
        pageNo.value += 1
        fetchMessageHistory()
    }
}

// 其他业务方法
/**
 * 判断是否为自己发送的消息
 */
const isSelfMsg = (msg) => {
    return msg.senderId === store.state.user.id
}

/**
 * 格式化消息时间
 */
const formatMsgTime = (timeStr) => {
    const date = new Date(timeStr)
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

/**
 * 格式化语音时长
 */
const formatVoiceDuration = (seconds) => {
    const min = Math.floor(seconds / 60)
    const sec = seconds % 60
    return `${min > 0 ? `${min}:` : ''}${sec.toString().padStart(2, '0')}`
}

/**
 * 格式化文件大小
 */
const formatFileSize = (bytes) => {
    if (bytes < 1024) {
        return `${bytes} B`
    } else if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`
    } else {
        return `${(bytes / 1024 / 1024).toFixed(1)} MB`
    }
}

/**
 * 格式化录制时长
 */
const formatRecordDuration = (seconds) => {
    const min = Math.floor(seconds / 60)
    const sec = seconds % 60
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`
}

/**
 * 处理清空聊天确认
 */
const handleClearChat = () => {
    showClearConfirm.value = true
}

/**
 * 确认清空聊天
 */
const handleConfirmClear = async () => {
    try {
        await axios.post('/chat/clear', {
            conversationId: conversationId.value,
            userId: store.state.user.id
        })

        // 清空本地消息列表
        messages.value = []
        showToast('聊天记录已清空')
    } catch (error) {
        console.error('清空聊天记录失败:', error)
        showToast('清空聊天记录失败，请重试')
    } finally {
        showClearConfirm.value = false
    }
}

// 导航方法
const goBack = () => {
    router.back()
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

.icon-biaoqing, .icon-tupian, .icon-wenjian, .icon-yuyin, .icon-guanbi, .icon-yuyinbofang, .icon-xiazai, .icon-kongshuju, .icon-yidu, .icon-weidu, .icon-fail, .icon-loading, .icon-shoujihao, .icon-lishijilu, .icon-qingchu, .icon-guanfang {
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
