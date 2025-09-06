<template>
    <!-- 1. 顶部返回栏（调整高度适配30px图标，避免内容溢出） -->
    <div class="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100">
        <!-- 顶部操作区：h-14 → h-16（适配30px返回图标，避免高度溢出） -->
        <div class="h-12 flex items-center justify-between px-4">
            <!-- 返回按钮：保持30px图标，调整内边距避免顶边溢出 -->
            <button @click="goBack" class="p-2 text-gray-800 flex items-center">
                <i class="iconfont icon-fanhui " style="font-size: 1.5rem !important;"></i>
            </button>
            <!-- 标题：垂直居中对齐 -->
            <h1 class="text-lg font-semibold text-gray-900">通知消息</h1>
            <!-- 消息管理：保持原有样式，垂直居中 -->
            <button @click="handleMessageManage" class="p-2 text-sm font-medium text-gray-800 flex items-center">
                消息管理
            </button>
        </div>

        <!-- 横向筛选栏：保持原有样式，确认高度稳定 -->
        <div class="px-2 py-3 overflow-x-auto scrollbar-hide">
            <div class="flex gap-3 min-w-max">
                <button
                    v-for="(item, idx) in filterOptions"
                    :key="idx"
                    @click="changeFilter(item.value)"
                    class="px-4 py-1.5 rounded-full text-sm transition-all"
                    :class="activeFilter === item.value
            ? 'bg-gray-800 text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
                >
                    {{ item.label }}
                </button>
            </div>
        </div>
    </div>

    <!-- 主内容区：pt-[82px] → pt-[100px]（计算顶部总高度：h-16(64px)+py-3(24px)=88px，加12px缓冲避免紧贴） -->
    <div class="pt-[100px] bg-gray-50 min-h-screen">
        <!-- 加载状态：保持原有 -->
        <div v-if="loading" class="flex flex-col items-center justify-center py-16">
            <div class="w-8 h-8 border-4 border-gray-200 border-t-gray-800 rounded-full animate-spin mb-3"></div>
            <p class="text-xs text-gray-500">加载通知中...</p>
        </div>

        <!-- 空状态：保持原有 -->
        <div v-else-if="notifications.length === 0" class="flex flex-col items-center justify-center py-16 px-4">
            <div class="w-20 h-20 bg-gray-100 rounded-full-full flex items-center justify-center mb-4">
                <i class="iconfont icon-tongzhi  text-purple-500" c></i>
            </div>
            <h3 class="text-base font-medium text-gray-800 mb-1">暂无通知</h3>
            <p class="text-xs text-gray-500 text-center">
                {{ activeFilter === 'VERIFY_QUOTE' ? '暂无待审核通知' : activeFilter === 'AUDIT_QUOTE' ? '暂无审核结果通知' : '暂无系统通知' }}
            </p>
        </div>
        <!-- 通知卡片列表：新增已读未读标志 -->
        <div v-else class="notification-list px-4 pb-20 mt-2">
            <div
                v-for="(notify, idx) in notifications"
                :key="notify.id"
                class="notification-card notification-card bg-white rounded-xl shadow-sm mb-3 overflow-hidden hover:shadow-md transition transition transition-shadow"
            :class="notify.status === 0 ? 'border-l-2 border-red-500' : ''"
            >
            <!-- 卡片顶部顶部：新增未读红点标志 -->
            <div class="card-header flex items-center justify-between px-4 py-3">
                <div class="flex items-center">
                    <!-- 原有图标容器 -->
                    <div
                        class="w-8 h-8 rounded-full flex items-center justify-center mr-3"
                        :class="getIconBgClass(notify.action)"
                    >
                        <i class="iconfont" :class="getIconClass(notify.action)" style="font-size: 1rem !important;"></i>
                    </div>
                    <!-- 标题：未读通知标题加粗，强化一步强化区分 -->
                    <h3 class="text-sm font-medium text-gray-800" :class="notify.status === 0 ? 'font-bold' : ''">
                        {{ notify.title }}
                    </h3>
                </div>
                <!-- 原有时间与删除按钮 -->
                <div class="flex items-center gap-2">
                    <span
                        v-if="notify.status === 0"
                        class="w-2 h-2 bg-red-500 rounded-full ml-2 align-self-center"
                        title="未读通知"
                    ></span>
                    <span class="text-xs text-gray-400">{{ formatTime(notify.createdTime) }}</span>

                    <button
                        @click.stop="handleDeleteNotify(notify.id, idx)"
                        class="w-6 h-6 rounded-full-full flex items-center justify-center-center text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                    >
                        <i class="iconfont icon-shanchu text-xs text-gray-950"></i>
                    </button>
                </div>
            </div>

            <!-- 卡片中部：保持原有 -->
            <div class="card-body px-4 py-0 pb-3">
                <p class="text-sm text-gray-600 leading-relaxed">{{ notify.content.quoteContent }}</p>
            </div>

            <!-- 卡片底部：保持原有 -->
            <div class="card-footer px-4 py-3 border-t border-gray-100">
                <button
                    @click="goToDetail(notify.id)"
                    class="w-full flex items-center justify-between text-blue-500"
                >
                    <span class="text-sm font-medium">查看详情</span>
                    <i class="iconfont icon-youjiantou text-xs"></i>
                </button>
            </div>
        </div>
        </div>
    </div>

    <!-- 自定义删除确认弹框：保持原有 -->
    <CustomConfirmDialog
        :visible="showDeleteDialog"
        title="删除通知"
        content="确定要删除这条通知吗？删除后无法恢复"
        confirmText="删除"
        cancelText="取消"
        confirmType="danger"
        @confirm="confirmDelete"
        @cancel="showDeleteDialog = false"
    />
</template>

<script setup>
// 脚本部分完全保持不变，无需修改
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import axios from '@/api'

import CustomConfirmDialog from '@/components/CustomConfirmDialog.vue'
import {showToast} from "@/utils/toast.js";

const router = useRouter()
const store = useStore()

const loading = ref(true)
const notifications = ref([])
const activeFilter = ref('')
const showDeleteDialog = ref(false)
const currentDeleteId = ref('')
const currentDeleteIndex = ref(-1)

const filterOptions = ref([
    { label: '全部', value: '' },
    { label: '待审核', value: 'VERIFY_QUOTE' },
    { label: '审核通知', value: 'AUDIT_QUOTE' }
])

onMounted(() => {
    fetchNotifications()
    const isAdmin = store.state.user?.isAdmin
    if (!isAdmin) {
        filterOptions.value = filterOptions.value.filter(item => item.value !== 'VERIFY_QUOTE')
    }
})

const goBack = () => {
    router.back()
}

const fetchNotifications = async () => {
    loading.value = true
    try {
        const userId = store.state.user?.id
        if (!userId) return

        const response = await axios.post('/notifications/user', {
            userId,
            action: activeFilter.value,
            type: 'SYSTEM',
            page: 1,
            size: 20
        });

        if (response.data.code === 200) {
            notifications.value = response.data.data.records || []
        }
    } catch (error) {
        console.error('加载系统通知失败:', error)
    } finally {
        loading.value = false
    }
}

const changeFilter = (filterValue) => {
    if (activeFilter.value === filterValue) return
    activeFilter.value = filterValue
    fetchNotifications()
}

const handleDeleteNotify = (id, index) => {
    currentDeleteId.value = id
    currentDeleteIndex.value = index
    showDeleteDialog.value = true
}
const confirmDelete = async () => {
    try {
        await axios.get(`/notifications/${currentDeleteId.value}`)
        notifications.value.splice(currentDeleteIndex.value, 1)
        showToast('删除成功')
    } catch (error) {
        console.error('删除通知失败:', error)
        showToast('删除通知失败')
    } finally {
        showDeleteDialog.value = false
        currentDeleteId.value = ''
        currentDeleteIndex.value = -1
    }
}

const goToDetail = (id) => {
    const targetNotify = notifications.value.find(item => item.id === id)
    if (targetNotify) {
        if (targetNotify.action === 'VERIFY_QUOTE') {
            router.push(`/notifications/verifyQuote/detail/${id}`)
        }
        if (targetNotify.action === 'AUDIT_QUOTE') {
            router.push(`/notifications/auditQuote/detail/${id}`)
        }
    }
    if (targetNotify && targetNotify.status === 'UNREAD') {
        targetNotify.status = 'READ'
    }
}

const handleMessageManage = () => {
    router.push('/notifications/settings')
}

const formatTime = (timeString) => {
    const now = new Date()
    const createTime = new Date(timeString)
    const timeDiff = now - createTime

    if (timeDiff < 60 * 1000) {
        return '刚刚'
    } else if (timeDiff < 60 * 60 * 1000) {
        return `${Math.floor(timeDiff / (60 * 1000))}分钟前`
    } else if (timeDiff < 24 * 60 * 60 * 1000) {
        return `${Math.floor(timeDiff / (60 * 60 * 1000))}小时前`
    } else if (timeDiff < 48 * 60 * 60 * 1000) {
        return `昨天 ${createTime.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`
    } else {
        return createTime.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' })
    }
}

const getIconBgClass = (type) => {
    switch (type) {
        case 'SYSTEM':
            return 'bg-blue-100 text-blue-500'
        case 'AUDIT_QUOTE': // 匹配审核通知value
            return 'bg-amber-100 text-amber-500'
        case 'VERIFY_QUOTE': // 匹配待审核审核value
            return 'bg-purple-100 text-purple-500'
        default:
            return 'bg-gray-100 text-gray-500'
    }
}

const getIconClass = (type) => {
    switch (type) {
        case 'AUDIT_QUOTE': // 匹配审核通知value
            return 'icon-a-zu17580-copy'
        case 'VERIFY_QUOTE': // 匹配待审核value
            return 'icon-daishenhe'
        default:
            return 'icon-tongzhi'
    }
}
</script>

<style scoped>
/* 基础动画：保持原有 */
@keyframes spin {
    to { transform: rotate(360deg); }
}

.animate-spin {
    animation: spin 1s linear infinite;
}

/* 横向筛选栏：保持原有 */
.scrollbar-hide::-webkit-scrollbar {
    display: none;
}

.scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
}

/* 通知卡片：优化hover效果，增加阴影过渡平滑度 */
.notification-card {
    border-radius: 12px;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
    transition: shadow 0.3s ease, transform 0.2s ease; /* 新增transform过渡 */
}

.notification-card:hover {
    box-shadow: 0 6px 12px rgba(0, 0, 0, 0.08);
    transform: translateY(-1px); /* 轻微上浮，提升交互感 */
}

/* 卡片底部按钮：保持原有 */
.card-footer button {
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
}

/* 图标样式：统一30px返回图标与其他图标的视觉平衡 */
.icon-fanhui {
    font-size: 30px;
}

.iconfont {
    font-size: 16px;
    display: inline-flex; /* 确保图标垂直居中 */
    align-items: center;
    justify-content: center;
}

/* 响应式适配：调整小屏顶部间距，避免过度留白 */
@media (max-width: 320px) {
    /* 小屏顶部栏高度微调，主内容区pt相应减少 */
    .h-16 {
        height: 56px;
    }

    .card-header .text-sm {
        font-size: 12px;
    }

    .card-body .text-sm {
        font-size: 11px;
    }

    .filter-options .px-4 {
        padding-left: 3px;
        padding-right: 3px;
    }
}

/* 平板/大屏适配：保持顶部间距合理性 */
@media (min-width: 768px) {
    .notification-list {
        max-width: 600px;
        margin: 0 auto; /* 居中显示，提升大屏体验 */
    }
}
</style>
