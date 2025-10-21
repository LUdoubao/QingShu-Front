<template>
    <!-- 顶部返回栏 -->
    <div class="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100">
        <div class="h-16 flex items-center justify-between px-4">
            <button @click="goBack" class="p-2 text-gray-800 flex items-center">
                <i class="iconfont icon-fanhui1" style="font-size: 1.5rem !important;"></i>
            </button>
            <h1 class="text-lg font-semibold text-gray-900">举报详情</h1>
            <div class="w-10"></div>
        </div>
    </div>

    <!-- 主内容区 -->
    <div class="pt-[64px] bg-gray-50 min-h-screen px-4 pb-20">
        <!-- 加载状态 -->
        <div v-if="loading" class="flex flex-col items-center justify-center py-20">
            <div class="w-8 h-8 border-4 border-gray-200 border-t-gray-800 rounded-full animate-spin mb-3"></div>
            <p class="text-xs text-gray-500">加载举报详情中...</p>
        </div>

        <!-- 数据异常状态 -->
        <div v-else-if="isDataError" class="flex flex-col items-center justify-center py-20 px-4 text-center">
            <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <i class="iconfont icon-cuowu text-2xl text-gray-400"></i>
            </div>
            <h3 class="text-base font-medium text-gray-800 mb-2">数据加载失败</h3>
            <p class="text-xs text-gray-500 mb-4">无法获取举报详情，请重试</p>
            <button @click="fetchReportDetail()" class="px-4 py-2 bg-gray-800 text-white text-sm rounded-full hover:bg-gray-700 transition-colors">
                重新加载
            </button>
        </div>

        <!-- 举报详情卡片 -->
        <div v-else class="max-w-md mx-auto mt-4 bg-white rounded-xl shadow-sm overflow-hidden">
            <!-- 卡片头部：举报状态标签 -->
            <div class="px-5 py-3" :class="getStatusBgClass(reportData.status)">
                <span class="inline-block px-2 py-0.5 rounded-full text-xs font-medium"
                      :class="getStatusLabelClass(reportData.status)">
                    {{ reportData.statusDesc }}
                </span>
                <span class="ml-2 text-xs text-gray-500">{{ formatTime(reportData.createdTime) }}</span>
            </div>

            <!-- 卡片主体 -->
            <div class="px-5 py-6">
                <!-- 举报原因 -->
                <div class="mb-6">
                    <h3 class="text-sm font-medium text-gray-500 mb-2">举报原因描述</h3>
                    <div class="bg-gray-50 p-4 rounded-lg border border-gray-100">
                        <p class="text-base text-gray-800 leading-relaxed">
                            {{ reportData.description || '无详细描述' }}
                        </p>
                    </div>
                </div>

                <!-- 举报状态信息 -->
                <div class="mb-6 space-y-3 text-sm">
                    <div class="flex justify-between">
                        <span class="text-gray-500">当前状态</span>
                        <span class="font-medium" :class="getStatusTextClass(reportData.status)">
                            {{ reportData.statusDesc }}
                        </span>
                    </div>
                </div>

                <!-- 证据信息 -->
                <div v-if="reportData.evidenceUrls && reportData.evidenceUrls.length" class="mb-6">
                    <h3 class="text-sm font-medium text-gray-500 mb-2">举报证据</h3>
                    <div class="flex flex-wrap gap-2">
                        <div v-for="(url, index) in reportData.evidenceUrls" :key="index" class="w-20 h-20 rounded-md overflow-hidden border border-gray-100">
                            <img :src="url" alt="举报证据" class="w-full h-full object-cover" @click="previewEvidence(url)">
                        </div>
                    </div>
                </div>

                <!-- 处理信息（状态为已处理/不通过时显示） -->
                <div v-if="[2,3].includes(reportData.status)" class="mb-6">
                    <h3 class="text-sm font-medium text-gray-500 mb-2">处理信息</h3>
                    <div class="bg-gray-50 p-4 rounded-lg border border-gray-100">
                        <div class="flex justify-between mb-2">
                            <span class="text-gray-600">处理结果</span>
                            <span class="text-gray-800 font-medium">{{ reportData.handleResult || '无结果说明' }}</span>
                        </div>
                        <div class="mt-2 text-xs text-gray-500">
                            处理时间: {{ formatTime(reportData.handleTime) || '未记录' }}
                        </div>
                    </div>
                </div>

                <!-- 关联数据信息 -->
                <div class="space-y-3 text-sm">
                    <div class="flex justify-between">
                        <span class="text-gray-500">举报ID</span>
                        <span class="text-gray-800 font-medium">{{ reportData.reportId }}</span>
                    </div>
                    <div class="flex justify-between" v-if="reportData.createdTime">
                        <span class="text-gray-500">提交时间</span>
                        <span class="text-gray-800 font-medium">{{ formatTime(reportData.createdTime) }}</span>
                    </div>
                </div>
            </div>

            <!-- 卡片底部：返回按钮 -->
            <div class="px-5 py-4 border-t border-gray-100 bg-gray-50">
                <button @click="goBack" class="w-full py-3 bg-gray-800 text-white text-sm font-medium rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center gap-2">
                    <i class="iconfont icon-fanhui1 text-sm"></i>
                    <span>返回列表</span>
                </button>
            </div>
        </div>
    </div>

    <!-- 证据预览弹窗 -->
    <div v-if="previewUrl" class="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" @click="previewUrl = ''">
        <img :src="previewUrl" alt="证据预览" class="max-w-full max-h-[80vh] object-contain" @click.stop>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'
import axios from '@/api'
import { showToast } from "@/utils/toast.js";

const router = useRouter()
const route = useRoute()
const store = useStore()

// 状态管理
const loading = ref(true)
const isDataError = ref(false)
const previewUrl = ref('') // 证据预览图URL

// 核心数据（匹配新后端字段）
const reportData = ref({
    reportId: '', // 举报ID（原id改为reportId）
    status: 0, // 状态码
    statusDesc: '', // 状态描述
    handleResult: '', // 处理结果
    handleTime: '', // 处理时间
    evidenceUrls: [], // 证据链接
    description: '', // 举报描述
    createdTime: '' // 提交时间（保留，可能接口仍返回）
})

onMounted(() => {
    const reportId = route.params.id
    if (reportId) {
        fetchReportDetail(reportId)
    } else {
        isDataError.value = true
        loading.value = false
    }

    window.addEventListener('popstate', goBack)
})

onUnmounted(() => {
    window.removeEventListener('popstate', goBack)
})

// 获取举报详情（适配新接口）
const fetchReportDetail = async (reportId) => {
    loading.value = true
    isDataError.value = false
    try {
        const response = await axios.get(`/user/report/status/${reportId}`)
        if (response.data.code === 200) {
            // 直接赋值后端返回的字段（包含reportId等新字段）
            reportData.value = { ...reportData.value, ...response.data.data }
        } else {
            isDataError.value = true
        }
    } catch (error) {
        console.error('加载举报详情失败:', error)
        isDataError.value = true
    } finally {
        loading.value = false
    }
}

// 返回上一页
const goBack = () => {
    router.back()
}

// 预览证据图片
const previewEvidence = (url) => {
    previewUrl.value = url
}

// 格式化时间
const formatTime = (timeString) => {
    if (!timeString) return ''

    const now = new Date()
    const targetTime = new Date(timeString)
    const timeDiff = now - targetTime

    if (timeDiff < 60 * 1000) {
        return '刚刚'
    } else if (timeDiff < 60 * 60 * 1000) {
        return `${Math.floor(timeDiff / (60 * 1000))}分钟前`
    } else if (timeDiff < 24 * 60 * 60 * 1000) {
        return `${Math.floor(timeDiff / (60 * 60 * 1000))}小时前`
    } else if (timeDiff < 48 * 60 * 60 * 1000) {
        return `昨天 ${targetTime.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`
    } else {
        return targetTime.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        })
    }
}

// 状态背景样式（状态码：0=待审核/1=审核中/2=通过/3=不通过/4=待复核）
const getStatusBgClass = (status) => {
    switch (status) {
        case 0: return 'bg-yellow-50 border-b border-yellow-100'
        case 1: return 'bg-blue-50 border-b border-blue-100'
        case 2: return 'bg-green-50 border-b border-green-100'
        case 3: return 'bg-red-50 border-b border-red-100'
        case 4: return 'bg-purple-50 border-b border-purple-100'
        default: return 'bg-gray-50 border-b border-gray-100'
    }
}

// 状态标签样式
const getStatusLabelClass = (status) => {
    switch (status) {
        case 0: return 'bg-yellow-100 text-yellow-700'
        case 1: return 'bg-blue-100 text-blue-700'
        case 2: return 'bg-green-100 text-green-700'
        case 3: return 'bg-red-100 text-red-700'
        case 4: return 'bg-purple-100 text-purple-700'
        default: return 'bg-gray-100 text-gray-700'
    }
}

// 状态文本样式
const getStatusTextClass = (status) => {
    switch (status) {
        case 0: return 'text-yellow-600'
        case 1: return 'text-blue-600'
        case 2: return 'text-green-600'
        case 3: return 'text-red-600'
        case 4: return 'text-purple-600'
        default: return 'text-gray-600'
    }
}
</script>

<style scoped>
@keyframes spin {
    to { transform: rotate(360deg); }
}

.animate-spin {
    animation: spin 1s linear infinite;
}

.max-w-md {
    max-width: 28rem;
}

/* 证据预览图样式 */
img {
    cursor: zoom-in;
}

@media (max-width: 320px) {
    .px-5 {
        padding-left: 12px;
        padding-right: 12px;
    }
    .py-6 {
        padding-top: 16px;
        padding-bottom: 16px;
    }
}
</style>