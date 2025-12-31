<template>
    <div class="min-h-screen bg-gray-50 flex flex-col">
        <!-- 顶部导航栏 -->
        <NavBar class="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm" />

        <!-- 主内容区 -->
        <main class="flex-1 px-4 sm:px-6 lg:px-8 py-8">
            <div class="max-w-3xl mx-auto">
                <!-- 页面标题与返回按钮 -->
                <div class="mb-6 flex items-center gap-4">
                    <button @click="goBack" class="p-2 text-gray-800 flex items-center">
                        <i class="iconfont icon-fanhui1" style="font-size: 1.5rem !important;"></i>
                    </button>
                    <div>
                        <h1 class="text-2xl font-semibold text-gray-900">引文审核详情</h1>
                        <p class="text-gray-500 mt-1">审核用户提交的引文内容</p>
                    </div>
                </div>

                <!-- 加载状态 -->
                <div v-if="loading" class="flex flex-col items-center justify-center py-24 bg-white rounded-xl shadow-sm">
                    <div class="w-10 h-10 border-4 border-gray-200 border-t-gray-800 rounded-full animate-spin mb-4"></div>
                    <p class="text-sm text-gray-500">加载引文详情中...</p>
                </div>

                <!-- 数据异常状态 -->
                <div v-else-if="isDataError" class="bg-white rounded-xl shadow-sm p-8 text-center">
                    <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4 mx-auto">
                        <i class="iconfont icon-cuowu text-2xl text-gray-400"></i>
                    </div>
                    <h3 class="text-lg font-medium text-gray-800 mb-2">数据加载失败</h3>
                    <p class="text-sm text-gray-500 mb-6 max-w-md mx-auto">无法获取引文审核信息，请尝试重新加载</p>
                    <button @click="fetchQuoteNotificationDetail()" class="px-5 py-2.5 bg-gray-800 text-white text-sm rounded-lg hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-600 focus:ring-offset-2">
                        重新加载
                    </button>
                </div>

                <!-- 待审核引文详情卡片（核心内容区） -->
                <div v-else class="bg-white rounded-xl shadow-sm overflow-hidden transition-all duration-300 hover:shadow-md">
                    <!-- 卡片头部：审核状态标签 -->
                    <div class="px-6 py-4 bg-amber-50 border-b border-amber-100 flex items-center justify-between">
                        <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium"
                              :class="status === 0 ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'">
                            {{ status === 0 ? '待审核' : '已审核' }}
                        </span>
                        <span class="text-sm text-gray-500">{{ formatTime(quoteData.createdTime) }}</span>
                    </div>

                    <!-- 卡片主体：引文内容展示 -->
                    <div class="px-6 py-6">
                        <!-- 引文内容（核心数据：content.quoteContent） -->
                        <div class="mb-8">
                            <h3 class="text-sm font-medium text-gray-500 mb-3">引文内容</h3>
                            <div class="bg-gray-50 p-5 rounded-lg border border-gray-100 transition-all duration-200 hover:border-gray-200">
                                <p class="text-lg text-gray-800 leading-relaxed italic">
                                    "{{ quoteData.content.quoteContent }}"
                                </p>
                            </div>
                        </div>

                        <!-- 引文关联信息（sourceId、sourceType） -->
                        <div class="border-t border-gray-100 pt-6">
                            <h3 class="text-sm font-medium text-gray-500 mb-4">引文信息</h3>
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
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
                    </div>

                    <!-- 卡片底部：审核操作按钮（通过/拒绝） -->
                    <div v-if="status === 0" class="px-6 py-5 border-t border-gray-100 bg-gray-50 flex justify-end gap-4">
                        <button
                            @click="handleReject()"
                            :disabled="isSubmitting"
                            class="px-5 py-2.5 bg-white border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                        >
                            <i v-if="isSubmitting && submitType === 'reject'" class="w-4 h-4 border-2 border-gray-700 border-t-transparent rounded-full animate-spin"></i>
                            <span>拒绝</span>
                        </button>
                        <button
                            @click="handleApprove()"
                            :disabled="isSubmitting"
                            class="px-5 py-2.5 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
                        >
                            <i v-if="isSubmitting && submitType === 'approve'" class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></i>
                            <span>通过</span>
                        </button>
                    </div>
                </div>
            </div>
        </main>

        <!-- 审核结果提示弹框 -->
        <div v-if="showResultToast" class="fixed top-24 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-lg text-sm font-medium flex items-center gap-2 shadow-lg transform transition-all duration-300"
             :class="resultType === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'">
            <i :class="resultType === 'success' ? 'iconfont icon-chenggong' : 'iconfont icon-shibai'"></i>
            <span>{{ resultMessage }}</span>
        </div>
    </div>
</template>

<script setup>
import {ref, onMounted, onUnmounted} from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'
import axios from '@/api'
import { useNotificationStore } from '@/store/notification'
import NavBar from "@/components/NavBar.vue";

const notificationStore = useNotificationStore()
const router = useRouter()
const route = useRoute()
const store = useStore()

// 状态管理
const loading = ref(true)
const isDataError = ref(false)
const isSubmitting = ref(false) // 审核操作加载状态
const submitType = ref('') // 区分当前是“通过”还是“拒绝”操作
const showResultToast = ref(false) // 结果提示弹框
const resultType = ref('success') // 结果类型：success/error
const resultMessage = ref('') // 结果提示文字
const quote = ref(null)
const status = ref(0)

// 核心数据（匹配后端VERIFY_QUOTE类型结构）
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

// 生命周期：初始化加载详情
onMounted(() => {
    // 从路由参数获取通知ID
    const notifyId = route.params.id
    if (notifyId) {
        fetchQuoteNotificationDetail(notifyId)
    } else {
        isDataError.value = true
        loading.value = false
    }

    // 监听返回键
    window.addEventListener('popstate', goBack)
})

onUnmounted(() => {
    window.removeEventListener('popstate', goBack)
})

// 核心方法
// 获取引文审核详情
const fetchQuoteNotificationDetail = async (notifyId) => {
    loading.value = true
    isDataError.value = false
    try {
        const response = await axios.get(`/notifications/detail/${notifyId}`)
        // 获取引文详情
        if (response.data.code === 200 && response.data.data.action === 'VERIFY_QUOTE') {
            quoteData.value = response.data.data
            if (quoteData.value.status === 0){
                // 标记通知为已读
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
        // 调用审核通过接口
        const response = await axios.post('/quote/verify', {
            id: quoteData.value.sourceId,
            status: 1, // 1通过 0拒绝
            createdId: quoteData.value.content.quoteCreatedId,
            content: quoteData.value.content.quoteContent
        })
        if (response.data.code === 200) {
            showResult('success', '审核通过成功！')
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

// 获取引文详情
const fetchQuoteDetail = async (quoteId) => {
    try {
        const response = await axios.get(`/quote/updateDetail/${quoteId}`, {
            skipErrorHandler: true
        })
        if (response.data.code === 200) {
            quote.value = response.data.data
            status.value = quote.value.status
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

// 工具函数
// 格式化时间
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

/* 引文内容样式优化 */
.italic {
    font-style: italic;
}

/* 结果提示弹框动画 */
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

/* 卡片悬停效果 */
.hover\:shadow-md {
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}

/* 焦点状态优化 */
.focus\:ring-2 {
    box-shadow: 0 0 0 2px var(--tw-ring-color);
}

.focus\:ring-offset-2 {
    --tw-ring-offset-width: 2px;
}

/* 响应式调整 */
@media (max-width: 768px) {
    .max-w-3xl {
        max-width: 100%;
    }

    .grid-cols-1.md\:grid-cols-2 {
        grid-template-columns: 1fr;
    }
}
</style>