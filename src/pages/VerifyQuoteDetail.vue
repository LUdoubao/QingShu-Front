<template>
    <!-- 1. 顶部返回栏（保持与通知列表页风格统一） -->
    <div class="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100">
        <div class="h-16 flex items-center justify-between px-4">
            <!-- 返回按钮 -->
            <button @click="goBack" class="p-2 text-gray-800 flex items-center">
                <i class="iconfont icon-fanhui1" style="font-size: 1.5rem !important;"></i>
            </button>
            <!-- 页面标题（匹配数据title） -->
            <h1 class="text-lg font-semibold text-gray-900">{{ quoteData.title }}</h1>
            <!-- 空占位，保持布局平衡 -->
            <div class="w-10"></div>
        </div>
    </div>

    <!-- 主内容区（顶部预留顶部栏高度） -->
    <div class="pt-[64px] bg-gray-50 min-h-screen px-4 pb-20">
        <!-- 加载状态 -->
        <div v-if="loading" class="flex flex-col items-center justify-center py-20">
            <div class="w-8 h-8 border-4 border-gray-200 border-t-gray-800 rounded-full animate-spin mb-3"></div>
            <p class="text-xs text-gray-500">加载引文详情中...</p>
        </div>

        <!-- 数据异常状态 -->
        <div v-else-if="isDataError" class="flex flex-col items-center justify-center py-20 px-4 text-center">
            <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <i class="iconfont icon-cuowu text-2xl text-gray-400"></i>
            </div>
            <h3 class="text-base font-medium text-gray-800 mb-2">数据加载失败</h3>
            <p class="text-xs text-gray-500 mb-4">无法获取引文审核信息，请重试</p>
            <button @click="fetchQuoteNotificationDetail()" class="px-4 py-2 bg-gray-800 text-white text-sm rounded-full hover:bg-gray-700 transition-colors">
                重新加载
            </button>
        </div>

        <!-- 待审核引文详情卡片（核心内容区） -->
        <div v-else class="max-w-md mx-auto mt-4 bg-white rounded-xl shadow-sm overflow-hidden">
            <!-- 卡片头部：审核状态标签 -->
            <div class="px-5 py-3 bg-amber-50 border-b border-amber-100">
        <span class="inline-block px-2 py-0.5  text-xs font-medium rounded-full" :class="status === 0
                                    ? 'bg-amber-100 text-amber-700 '
                                    : 'bg-green-100 text-green-700'">
            {{ status  === 0 ?  '待审核' : '已审核'  }}
        </span>
                <span class="ml-2 text-xs text-gray-500">{{ formatTime(quoteData.createdTime) }}</span>
            </div>

            <!-- 卡片主体：引文内容展示 -->
            <div class="px-5 py-6">
                <!-- 引文内容（核心数据：content.quoteContent） -->
                <div class="mb-6">
                    <h3 class="text-sm font-medium text-gray-500 mb-2">引文内容</h3>
                    <div class="bg-gray-50 p-4 rounded-lg border border-gray-100">
                        <p class="text-base text-gray-800 leading-relaxed italic">
                            "{{ quoteData.content.quoteContent }}"
                        </p>
                    </div>
                </div>

                <!-- 引文关联信息（sourceId、sourceType） -->
                <div class="space-y-3 text-sm">
                    <div class="flex justify-between">
                        <span class="text-gray-500">引文ID</span>
                        <span class="text-gray-800 font-medium">{{ quoteData.sourceId }}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-500">数据类型</span>
                        <span class="text-gray-800 font-medium">{{ formatSourceType(quoteData.sourceType) }}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-500">提交用户ID</span>
                        <span class="text-gray-800 font-medium">{{ quoteData.userId }}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-500">通知ID</span>
                        <span class="text-gray-800 font-medium">{{ quoteData.id }}</span>
                    </div>
                </div>
            </div>

            <!-- 卡片底部：审核操作按钮（通过/拒绝） -->
            <div class="px-5 py-4 border-t border-gray-100 bg-gray-50 flex gap-3" v-if="status === 0">
                <button
                    @click="handleReject()"
                    :disabled="isSubmitting"
                    class="flex-1 py-3 px-4 bg-white border border-gray-200 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    <i v-if="isSubmitting && submitType === 'reject'" class="w-3 h-3 border-2 border-gray-700 border-t-transparent rounded-full animate-spin"></i>
                    <span>拒绝</span>
                </button>
                <button
                    @click="handleApprove()"
                    :disabled="isSubmitting"
                    class="flex-1 py-3 px-4 bg-green-500 text-white text-sm font-medium rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    <i v-if="isSubmitting && submitType === 'approve'" class="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></i>
                    <span>通过</span>
                </button>
            </div>
        </div>
    </div>

    <!-- 审核结果提示弹框（自定义toast） -->
    <div v-if="showResultToast" class="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-lg text-sm font-medium flex items-center gap-2" :class="resultType === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'">
        <i :class="resultType === 'success' ? 'iconfont icon-chenggong' : 'iconfont icon-shibai'"></i>
        <span>{{ resultMessage }}</span>
    </div>
</template>

<script setup>
import {ref, onMounted, onUnmounted, nextTick} from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'
import axios from '@/api'
import { useNotificationStore } from '@/store/notification'
import {showToast} from "@/utils/toast.js";

const notificationStore = useNotificationStore()
const router = useRouter()
const route = useRoute()
const store = useStore()

// 1. 状态管理
const loading = ref(true)
const isDataError = ref(false)
const isSubmitting = ref(false) // 审核操作加载状态
const submitType = ref('') // 区分当前是“通过”还是“拒绝”操作
const showResultToast = ref(false) // 结果提示弹框
const resultType = ref('success') // 结果类型：success/error
const resultMessage = ref('') // 结果提示文字
const quote = ref(null)
const status = ref(0)
// 2. 核心数据（匹配后端VERIFY_QUOTE类型结构）
const quoteData = ref({
    id: '',
    userId: '',
    type: 'SYSTEM',
    title: '新引文待审核',
    action: 'VERIFY_QUOTE',
    content: {
        quoteContent: '',
        quoteCreatedId: '',
    },
    status: "UNREAD",
    sourceId: '', // 引文ID
    sourceType: 'quote', // 数据类型（固定为quote）
    createdTime: '',
    updatedTime: ''
})

// 3. 生命周期：初始化加载详情
onMounted(() => {
    // 从路由参数获取通知ID（假设路由为 /notifications/verify-quote/:id）
    const notifyId = route.params.id
    if (notifyId) {
        fetchQuoteNotificationDetail(notifyId)
    } else {
        isDataError.value = true
        loading.value = false
    }

    // 监听返回键（移动端）
    window.addEventListener('popstate', goBack)
})

onUnmounted(() => {
    window.removeEventListener('popstate', goBack)
})

// 4. 核心方法
// 获取引文审核详情（调用后端接口，传入通知ID）
const fetchQuoteNotificationDetail = async (notifyId) => {
    loading.value = true
    isDataError.value = false
    try {
        const response = await axios.get(`/notifications/detail/${notifyId}`)
        // 获取引文详情
        if (response.data.code === 200 && response.data.data.action === 'VERIFY_QUOTE') {
            quoteData.value = response.data.data
            if (quoteData.value.status === 0){
                // 标记通知为已读（调用后端接口）
                await markAsRead(notifyId)
            }
            // 获取引文详情
            await fetchQuoteDetail(quoteData.value.sourceId)
        } else {
            isDataError.value = true
        }
    } catch (error) {
        console.error('加载引文审核详情失败:', error)
        isDataError.value = true
    } finally {
        loading.value = false
    }
}
// 标记通知为已读
const markAsRead = async (notifyId) => {
    try {
        const response = await axios.get(`/notifications/${notifyId}/read`)
        quoteData.value.status = 'READ'
        notificationStore.setUnreadCount(response.data.data.unreadCount)
    } catch (error) {
        console.error('标记为已读失败:', error)
    }
}
// 审核通过
const handleApprove = async () => {
    isSubmitting.value = true
    submitType.value = 'approve'
    try {
        console.log('quoteCreatedId', quoteData.value.content.quoteCreatedId)
        // 调用审核通过接口（传入引文ID和通知ID）
        const response = await axios.post('/quote/verify', {
            id: quoteData.value.sourceId,
            status: 1, // 1通过 0拒绝
            createdId: quoteData.value.content.quoteCreatedId,
            content: quoteData.value.content.quoteContent
        })
        if (response.data.code === 200) {
            showResult('审核通过成功！')
            // 2秒后返回上一页
            setTimeout(() => goBack(), 2000)
        } else {
            showResult('error', '审核通过失败，请重试')
            isSubmitting.value = false
        }
    } catch (error) {
        console.error('引文审核通过失败:', error)
        showResult('error', '网络异常，审核通过失败')
        isSubmitting.value = false
    }
}

const fetchQuoteDetail = async (quoteId) => {
    try {
        const response = await axios.get(`/quote/detail/${quoteId}`, {
            skipErrorHandler: true
        })
        if (response.data.code === 200) {
            quote.value = response.data.data
            status.value = 1
        }
    } catch (error) {
        console.error('加载引文详情失败:', error)
        status.value = 0
    }
}


// 审核拒绝
const handleReject = async () => {

    isSubmitting.value = true
    submitType.value = 'reject'
    try {
        // 调用审核拒绝接口
        const response = await axios.post('/quote/verify', {
            id: quoteData.value.sourceId,
            status: 0, // 1通过 0拒绝
            createdId: quoteData.value.content.quoteCreatedId,
            content: quoteData.value.content.quoteContent
        })
        if (response.data.code === 200) {
            showResult('success', '审核拒绝成功！')
            setTimeout(() => goBack(), 2000)
        } else {
            showResult('error', '审核拒绝失败，请重试')
            isSubmitting.value = false
        }
    } catch (error) {
        console.error('引文审核拒绝失败:', error)
        showResult('error', '网络异常，审核拒绝失败')
        isSubmitting.value = false
    }
}

// 显示操作结果提示
const showResult = (type, message) => {
    resultType.value = type
    resultMessage.value = message
    showResultToast.value = true
    // 3秒后自动关闭提示
    setTimeout(() => {
        showResultToast.value = false
    }, 3000)
}

// 返回上一页
const goBack = () => {
    router.back()
}

// 5. 工具函数
// 格式化时间（与通知列表页保持一致）
const formatTime = (timeString) => {
    const now = new Date()
    const createTime = new Date(timeString)
    const timeDiff = now - createTime

    // 今天：今天 HH:MM
    if (now.toDateString() === createTime.toDateString()) {
        return `今天 ${createTime.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`
    }
    // 昨天：昨天 HH:MM
    else if (timeDiff < 24 * 60 * 60 * 1000) {
        return `昨天 ${createTime.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`
    }
    // 更早：YYYY-MM-DD HH:MM
    else {
        return createTime.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        })
    }
}

// 格式化数据类型（sourceType）
const formatSourceType = (type) => {
    const typeMap = {
        'quote': '引文数据',
        'article': '文章数据',
        'comment': '评论数据'
    }
    return typeMap[type] || type
}
</script>

<style scoped>
/* 基础动画 */
@keyframes spin {
    to { transform: rotate(360deg); }
}

.animate-spin {
    animation: spin 1s linear infinite;
}

/* 详情卡片样式优化 */
.max-w-md {
    max-width: 28rem; /* 适配移动端，避免内容过宽 */
}

/* 引文内容样式：斜体+灰色背景，突出展示 */
.italic {
    font-style: italic;
}

/* 结果提示弹框动画 */
.fixed {
    animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translate(-50%, -10px);
    }
    to {
        opacity: 1;
        transform: translate(-50%, 0);
    }
}

/* 响应式适配：小屏优化 */
@media (max-width: 320px) {
    .px-5 {
        padding-left: 12px;
        padding-right: 12px;
    }
    .py-6 {
        padding-top: 16px;
        padding-bottom: 16px;
    }
    .text-base {
        font-size: 14px;
    }
    .button-text {
        font-size: 13px;
    }
}
</style>
