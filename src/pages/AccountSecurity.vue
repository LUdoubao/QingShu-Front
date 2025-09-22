<template>
    <div class="min-h-screen bg-white">
        <!-- 1. 顶部导航（置顶） -->
        <div class="sticky top-0 z-10 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
            <!-- 返回按钮 -->
            <button class="w-8 h-8 flex items-center justify-center" @click="handleBack">
                <i class="iconfont icon-fanhui1 text-[24px] text-gray-900"></i>
            </button>
            <!-- 标题 -->
            <h1 class="text-lg font-bold text-gray-900">账号安全</h1>
            <!-- 右侧占位（保持布局对称） -->
            <div class="w-8 h-8"></div>
        </div>

        <!-- 2. 主体内容区 -->
        <div class="px-6 py-8">
            <!-- 2.1 用户头像 -->
            <div class="flex justify-center mb-4">
                <img
                    :src="userAvatar"
                    alt="用户头像"
                    class="w-16 h-16 rounded-full object-cover border-2 border-gray-100"
                >
            </div>

            <!-- 2.2 用户昵称 -->
            <div class="flex justify-center mb-1">
                <h2 class="text-base font-medium text-gray-900">{{ userName }}</h2>
            </div>

            <!-- 2.3 用户账号（脱敏展示，示例：手机号/用户名） -->
            <div class="flex justify-center mb-10">
                <p class="text-sm text-gray-500">@{{ formattedUserAccount }}</p>
            </div>

            <!-- 2.4 账号安全设置列表 -->
            <div class="space-y-1">
                <!-- 邮箱设置（脱敏展示） -->
                <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg" @click="navigateToUpdateEmail">
                    <!-- 左侧：图标 + 文字 -->
                    <div class="flex items-center gap-3">
                        <div class="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-500">
                            <i class="iconfont icon-youxiang"></i>
                        </div>
                        <span class="text-sm text-gray-900">邮箱地址</span>
                    </div>
                    <!-- 右侧：脱敏邮箱 + 箭头（表示可进入编辑，此处仅展示） -->
                    <div class="flex items-center gap-2">
                        <span class="text-sm text-gray-900">{{ formattedEmail }}</span>
                        <i class="iconfont icon-right text-gray-400 text-xs"></i>
                    </div>
                </div>

                <!-- 密码设置 -->
                <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg" @click="navigateToChangePassword">
                    <div class="flex items-center gap-3">
                        <div class="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-500">
                            <i class="iconfont icon-xiugaimima"></i>
                        </div>
                        <span class="text-sm text-gray-900">修改密码</span>
                    </div>
                    <i class="iconfont icon-right text-gray-400 text-xs"></i>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'
import {computed, onMounted, ref} from 'vue'
import axios from '@/api'

// 路由与状态管理
const router = useRouter()
const route = useRoute()
const store = useStore()

// 获取当前用户信息（从Vuex中获取，需确保用户状态已初始化）
const userInfo = computed(() => store.state.user || {})
const formattedEmail = ref('')

// 1. 基础信息（处理默认值）
const userAvatar = computed(() => {
    return userInfo.value.avatarUrl || '/images/default-avatar.jpg' // 默认头像路径
})
const userName = computed(() => {
    return userInfo.value.nickname  || '未知用户'
})
// 新增：跳转修改密码页面（指向独立页面路由）
const navigateToChangePassword = () => {
    router.push({ name: 'ChangePassword' }) // 匹配路由配置的name
}
// 2. 脱敏处理函数
/**
 * 手机号脱敏：保留前3位 + 后4位，中间用*代替（示例：138****5678）
 * @param {string} phone - 原始手机号
 * @returns {string} 脱敏后手机号
 */
const formatPhone = (phone) => {
    if (!phone || phone.length !== 11) return '未绑定'
    return phone.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2')
}

/**
 * 邮箱脱敏：保留前2位 + @ + 域名，中间用*代替（示例：zh***@163.com）
 * @param {string} email - 原始邮箱
 * @returns {string} 脱敏后邮箱
 */
const formatEmail = (email) => {
    if (!email || !email.includes('@')) return '未绑定'
    const [prefix, suffix] = email.split('@')
    if (prefix.length <= 2) return `${prefix}***@${suffix}` // 前缀≤2位时，直接加***
    return `${prefix.slice(0, 2)}***@${suffix}`
}

const formattedUserAccount = computed(() => {
    return userInfo.value.username || '未设置'
})

const getEmail = async() => {
    if (userInfo.value.email) {
        formattedEmail.value = userInfo.value.email
    } else {
        const response = await axios.get(`/user/editGetEmail`)
        if (response.data.code === 200) {
            formattedEmail.value = formatEmail(response.data.data.email)
            store.commit('updateUser', {email: response.data.data})
        } else {
            formattedEmail.value = '未绑定'
        }
    }
}
// 新增：跳转至独立的邮箱修改页面（替代原组件嵌入逻辑）
const navigateToUpdateEmail = () => {
    router.push({ name: 'UpdateEmail' }) // 指向独立页面路由
}
// 4. 返回上一页
const handleBack = () => {
    router.back()
}
onMounted(() => {
    getEmail()
})
</script>

<style scoped>
/* 列表项点击反馈（仿抖音交互） */
.bg-gray-50 {
    transition: background-color 0.15s ease;
}
.bg-gray-50:active {
    background-color: #f0f0f0; /* 点击时深色背景 */
}

/* 顶部导航粘性定位保障 */
.sticky.top-0 {
    position: sticky !important;
    top: 0 !important;
    z-index: 10 !important;
}

/* 头像边框样式优化 */
.rounded-full {
    border-radius: 9999px !important;
}
</style>
