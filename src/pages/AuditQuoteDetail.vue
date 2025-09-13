<template>
    <!-- 1. 顶部返回栏（与待审核页风格统一，保持体验一致） -->
    <div class="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100">
        <div class="h-16 flex items-center justify-between px-4">
            <!-- 返回按钮 -->
            <button @click="goBack" class="p-2 text-gray-800 flex items-center">
                <i class="iconfont icon-fanhui1 " style="font-size: 1.5rem !important;"></i>
            </button>
            <!-- 页面标题（直接使用数据中的title字段） -->
            <h1 class="text-lg font-semibold text-gray-900">{{ auditData.title }}</h1>
            <!-- 空占位保持布局平衡 -->
            <div class="w-10"></div>
        </div>
    </div>

    <!-- 主内容区（顶部预留顶部栏高度，避免遮挡） -->
    <div class="pt-[64px] bg-gray-50 min-h-screen px-4 pb-20">
        <!-- 加载状态（复用通用加载样式） -->
        <div v-if="loading" class="flex flex-col items-center justify-center py-20">
            <div class="w-8 h-8 border-4 border-gray-200 border-t-gray-800 rounded-full animate-spin mb-3"></div>
            <p class="text-xs text-gray-500">加载审核结果中...</p>
        </div>

        <!-- 数据异常状态（错误提示+重试按钮） -->
        <div v-else-if="isDataError" class="flex flex-col items-center justify-center py-20 px-4 text-center">
            <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <i class="iconfont icon-cuowu text-2xl text-gray-400"></i>
            </div>
            <h3 class="text-base font-medium text-gray-800 mb-2">数据加载失败</h3>
            <p class="text-xs text-gray-500 mb-4">无法获取引文审核结果，请重试</p>
            <button @click="fetchAuditDetail()" class="px-4 py-2 bg-gray-800 text-white text-sm rounded-full hover:bg-gray-700 transition-colors">
                重新加载
            </button>
        </div>

        <!-- 审核结果详情卡片（核心内容区，按AUDIT_QUOTE数据定制） -->
        <div v-else class="max-w-md mx-auto mt-4 bg-white rounded-xl shadow-sm overflow-hidden">
            <!-- 卡片头部：审核结果标签（突出显示，用颜色区分结果） -->
            <div class="px-5 py-3" :class="auditResult === 'APPROVED' ? 'bg-green-50 border-b border-green-100' : 'bg-red-50 border-b border-red-100'">
        <span class="inline-block px-2 py-0.5 rounded-full text-xs font-medium"
              :class="auditResult === 'APPROVED' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'">
          {{ formatAuditResult(auditResult) }}
        </span>
                <span class="ml-2 text-xs text-gray-500">{{ formatTime(auditData.createdTime) }}</span>
            </div>

            <!-- 卡片主体：分区域展示核心数据 -->
            <div class="px-5 py-6">
                <!-- 1. 引文内容（复用待审核页样式，保持一致性） -->
                <div class="mb-6">
                    <h3 class="text-sm font-medium text-gray-500 mb-2">引文内容</h3>
                    <div class="bg-gray-50 p-4 rounded-lg border border-gray-100">
                        <p class="text-base text-gray-800 leading-relaxed italic">
                            "{{ auditData.content.quoteContent }}"
                        </p>
                    </div>
                    <!-- 查看原文按钮：sourceId存在时显示，跳转至引文详情页 -->
                    <button
                        v-if="auditData.sourceId"
                        @click="goToQuoteDetail()"
                        class="flex items-center text-blue-500 text-sm font-medium hover:text-blue-600 transition-colors"
                    >
                        <span>查看原文</span>
                        <i class="iconfont icon-jiantouyou ml-1 text-xs"></i>
                    </button>
                </div>

                <!-- 2. 审核核心信息（AUDIT_QUOTE特有：提交者、结果、原因） -->
                <div class="mb-6 space-y-3 text-sm">
                    <div class="flex justify-between">
                        <span class="text-gray-500">提交者</span>
                        <span class="text-gray-800 font-medium">{{ auditData.content.submitterName || '未知用户' }}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-500">审核结果</span>
                        <span class="font-medium" :class="auditResult === 'APPROVED' ? 'text-green-600' : 'text-red-600'">
              {{ formatAuditResult(auditResult) }}
            </span>
                    </div>
                    <div>
                        <span class="block text-gray-500 mb-1">审核原因</span>
                        <div class="bg-gray-50 p-3 rounded-lg border border-gray-100">
                            <p class="text-gray-800 text-sm">{{ auditData.content.reason || '无额外说明' }}</p>
                        </div>
                    </div>
                </div>

                <!-- 3. 关联数据信息（引文ID、通知ID等，供溯源） -->
                <div class="space-y-3 text-sm">
                    <div class="flex justify-between">
                        <span class="text-gray-500">引文ID</span>
                        <span class="text-gray-800 font-medium">{{ auditData.sourceId }}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-500">数据类型</span>
                        <span class="text-gray-800 font-medium">{{ formatSourceType(auditData.sourceType) }}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-500">通知ID</span>
                        <span class="text-gray-800 font-medium">{{ auditData.id }}</span>
                    </div>
                </div>
            </div>

            <!-- 卡片底部：仅返回按钮（审核结果页无需操作，简化布局） -->
            <div class="px-5 py-4 border-t border-gray-100 bg-gray-50">
                <button @click="goBack" class="w-full py-3 bg-gray-800 text-white text-sm font-medium rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center gap-2">
                    <i class="iconfont icon-fanhui1 text-sm"></i>
                    <span>返回通知列表</span>
                </button>
            </div>
        </div>
    </div>

    <!-- 标记已读成功提示（轻量反馈，3秒自动消失） -->
    <div v-if="showReadToast" class="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-lg text-sm font-medium flex items-center gap-2 bg-green-50 text-green-700 animate-fadeIn">
        <i class="iconfont icon-chenggong"></i>
        <span>已标记为已读</span>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'
import axios from '@/api'

const router = useRouter()
const route = useRoute()
const store = useStore()
import { useNotificationStore } from '@/store/notification'

const notificationStore = useNotificationStore()
// 1. 状态管理（聚焦审核结果展示所需状态）
const loading = ref(true)
const isDataError = ref(false)
const showReadToast = ref(false) // 标记已读成功提示

// 2. 核心数据（严格匹配后端AUDIT_QUOTE结构）
const auditData = ref({
    id: '',
    userId: '',
    type: 'SYSTEM',
    title: '引文审核结果',
    action: 'AUDIT_QUOTE',
    content: {
        result: '', // 审核结果：APPROVED/REJECTED
        reason: '', // 审核原因
        submitterName: '', // 提交者姓名
        quoteContent: '' // 关联引文内容
    },
    status: 'UNREAD',
    sourceId: '', // 关联引文ID
    sourceType: 'quote',
    createdTime: '',
    updatedTime: ''
})

// 3. 计算属性：提取审核结果（简化模板中判断逻辑）
const auditResult = computed(() => auditData.value.content.result || '')

// 4. 生命周期：初始化加载+返回键监听
onMounted(() => {
    // 从路由参数获取通知ID（路由示例：/notifications/audit-quote/:id）
    const notifyId = route.params.id
    if (notifyId) {
        fetchAuditDetail(notifyId)
    } else {
        isDataError.value = true
        loading.value = false
    }

    // 监听移动端物理返回键
    window.addEventListener('popstate', goBack)
})

onUnmounted(() => {
    window.removeEventListener('popstate', goBack)
})

// 5. 核心方法（适配AUDIT_QUOTE数据接口）
// 获取审核结果详情
const fetchAuditDetail = async (notifyId) => {
    loading.value = true
    isDataError.value = false
    try {
        const response = await axios.get(`/notifications/detail/${notifyId}`)
        // 校验数据类型：仅处理AUDIT_QUOTE类型
        if (response.data.code === 200 && response.data.data.action === 'AUDIT_QUOTE') {
            auditData.value = response.data.data
            // 若未读，则标记为已读（自动触发，无需用户操作）
            if (auditData.value.status === 0) {
                await markAsRead(auditData.value.id)
                // showReadToast.value = true
                // // 3秒后关闭提示
                // setTimeout(() => showReadToast.value = false, 3000)
            }
        } else {
            isDataError.value = true
        }
    } catch (error) {
        console.error('加载引文审核结果失败:', error)
        isDataError.value = true
    } finally {
        loading.value = false
    }
}

// 标记通知为已读（复用通知模块通用逻辑）
const markAsRead = async (notifyId) => {
    try {
        const response = await axios.get(`/notifications/${notifyId}/read`)
        auditData.value.status = 'READ'
        notificationStore.setUnreadCount(response.data.data.unreadCount)
    } catch (error) {
        console.error('标记为已读失败:', error)
    }
}
// 返回上一页（统一导航逻辑）
const goBack = () => {
    router.back()
}
// 新增：跳转至引文原文详情页（通过sourceId路由跳转）
const goToQuoteDetail = () => {
    router.push(`/quotes/${auditData.value.sourceId}`)
}
// 6. 工具函数（针对AUDIT_QUOTE数据定制）
// 格式化审核结果（APPROVED→审核通过，REJECTED→审核拒绝）
const formatAuditResult = (result) => {
    const resultMap = {
        'APPROVED': '审核通过',
        'REJECTED': '审核拒绝'
    }
    return resultMap[result] || '未知结果'
}

// 格式化时间（与通知列表、待审核页保持完全一致）
const formatTime = (timeString) => {
    const now = new Date()
    const createTime = new Date(timeString)
    const timeDiff = now - createTime

    if (now.toDateString() === createTime.toDateString()) {
        return `今天 ${createTime.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`
    } else if (timeDiff < 24 * 60 * 60 * 1000) {
        return `昨天 ${createTime.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`
    } else {
        return createTime.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        })
    }
}

// 格式化数据类型（复用待审核页逻辑，保持统一）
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
/* 基础动画：加载动画+提示框淡入 */
@keyframes spin {
    to { transform: rotate(360deg); }
}
@keyframes fadeIn {
    from { opacity: 0; transform: translate(-50%, -10px); }
    to { opacity: 1; transform: translate(-50%, 0); }
}

.animate-spin {
    animation: spin 1s linear infinite;
}
.animate-fadeIn {
    animation: fadeIn 0.3s ease-out;
}

/* 卡片样式优化：保持与待审核页视觉统一 */
.max-w-md {
    max-width: 28rem; /* 移动端最优宽度，避免内容过宽 */
}
.italic {
    font-style: italic; /* 引文内容斜体，符合阅读习惯 */
}

/* 审核结果标签样式：强化视觉区分 */
.bg-green-100.text-green-700 {
    background-color: rgba(34, 197, 94, 0.1);
    color: #16a34a;
}
.bg-red-100.text-red-700 {
    background-color: rgba(239, 68, 68, 0.1);
    color: #dc2626;
}

/* 响应式适配：小屏设备优化 */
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
    .text-sm {
        font-size: 13px;
    }
}
</style>
