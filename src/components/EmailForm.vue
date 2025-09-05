<template>
    <!-- 页面外层容器：匹配系统页面边距与背景 -->
    <div class="min-h-screen bg-gray-50">
        <!-- 1. 顶部导航（系统统一置顶样式，替代原组件的$emit('cancel')） -->
        <div class="sticky top-0 z-10 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
            <!-- 返回按钮 -->
            <button class="w-8 h-8 flex items-center justify-center" @click="handleBack">
                <i class="iconfont icon-fanhui text-[24px] text-gray-900"></i>
            </button>
            <!-- 标题 -->
            <h1 class="text-lg font-bold text-gray-900">修改邮箱</h1>
            <!-- 右侧占位（保持布局对称） -->
            <div class="w-8 h-8"></div>
        </div>

        <!-- 2. 表单容器（系统统一间距与布局，独立页面居中展示） -->
        <div class="px-6 py-8 max-w-md mx-auto">
            <form class="email-form bg-white rounded-xl shadow-sm p-6" @submit.prevent="handleSubmit">
                <!-- 当前邮箱组 -->
                <div class="form-group mb-5">
                    <label for="currentEmail" class="block text-sm text-gray-500 mb-2">当前邮箱</label>
                    <input
                        id="currentEmail"
                        type="email"
                        :value="currentUserEmail"
                        disabled
                        class="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                </div>

                <!-- 新邮箱组 -->
                <div class="form-group mb-5">
                    <label for="newEmail" class="block text-sm text-gray-500 mb-2">新邮箱地址</label>
                    <input
                        id="newEmail"
                        v-model="newEmail"
                        type="email"
                        placeholder="输入新邮箱地址"
                        required
                        @input="debouncedCheckEmail"
                        class="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                    <!-- 错误提示：系统统一错误样式 -->
                    <div v-if="emailError" class="text-xs text-red-500 mt-1">{{ emailError }}</div>
                </div>

                <!-- 验证码组：系统横向布局 -->
                <div class="form-group mb-8">
                    <label for="verifyCode" class="block text-sm text-gray-500 mb-2">验证码</label>
                    <div class="verify-code-input flex gap-2">
                        <input
                            id="verifyCode"
                            v-model="verifyCode"
                            type="text"
                            placeholder="输入验证码"
                            required
                            class="flex-1 px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                        >
                        <button
                            type="button"
                            :disabled="isCountingDown || !isEmailValid"
                            @click="sendVerifyCode"
                            class="whitespace-nowrap px-3 py-2.5 text-sm rounded-lg transition-colors
                                ${isCountingDown || !isEmailValid
                                    ? 'border border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed'
                                    : 'border border-blue-500 bg-blue-50 text-blue-500 hover:bg-blue-100'}"
                        >
                            {{ countdown > 0 ? `${countdown}s后重新获取` : '获取验证码' }}
                        </button>
                    </div>
                </div>

                <!-- 按钮组：系统统一按钮样式与间距（取消按钮跳转代替$emit） -->
                <div class="form-actions flex gap-3">
                    <button
                        type="submit"
                        :disabled="!isFormValid"
                        class="flex-1 py-2.5 text-sm font-medium rounded-lg transition-colors
                            ${!isFormValid
                                ? 'bg-blue-100 text-blue-300 cursor-not-allowed'
                                : 'bg-blue-500 text-white hover:bg-blue-600'}"
                    >
                        确认修改
                    </button>
                    <button
                        type="button"
                        @click="handleBack"
                        class="flex-1 py-2.5 text-sm font-medium border border-gray-200 rounded-lg bg-white text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                        取消
                    </button>
                </div>
            </form>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'
import axios from '@/api'
import { debounce } from 'lodash-es'
import { showToast } from '@/utils/toast' // 引入系统提示组件（替代alert）

// 独立页面：路由与状态管理（替代原props传递）
const router = useRouter()
const route = useRoute()
const store = useStore()

// 从Vuex获取当前用户邮箱（独立页面数据来源，不再依赖父组件props）
const currentUserEmail = computed(() => {
    return store.state.user?.email || ''
})

// 表单数据（逻辑不变）
const newEmail = ref('')
const verifyCode = ref('')

// 状态管理（逻辑不变）
const countdown = ref(0)
const isCountingDown = ref(false)
const emailError = ref('')
const isCheckingEmail = ref(false)

// 检查邮箱是否可用（逻辑不变）
const checkEmail = async () => {
    if (!newEmail.value || newEmail.value === currentUserEmail.value) {
        emailError.value = ''
        return
    }

    if (!validateEmail(newEmail.value)) {
        emailError.value = '请输入有效的邮箱地址'
        return
    }

    isCheckingEmail.value = true
    try {
        const response = await axios.post(`/user/check/email?email=${encodeURIComponent(newEmail.value)}`)
        if (response.data.code === 200) {
            if (response.data.data === false) {
                emailError.value = '该邮箱已被注册'
            } else {
                emailError.value = ''
            }
        }
    } catch (error) {
        console.error('检查邮箱失败:', error)
        emailError.value = '检查邮箱失败，请稍后重试'
    } finally {
        isCheckingEmail.value = false
    }
}

// 防抖函数（逻辑不变）
const debouncedCheckEmail = debounce(checkEmail, 500)

// 验证邮箱格式（逻辑不变）
const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return re.test(email)
}

// 计算属性（逻辑不变，依赖改为currentUserEmail）
const isEmailValid = computed(() => {
    return newEmail.value &&
        newEmail.value !== currentUserEmail.value &&
        !emailError.value &&
        validateEmail(newEmail.value)
})

const isFormValid = computed(() => {
    return isEmailValid.value && verifyCode.value
})

// 发送验证码（逻辑不变，替换alert为系统toast）
const sendVerifyCode = async () => {
    if (!isEmailValid.value) return

    try {
        const response = await axios.post(`/user/send-email-verify-code?email=${encodeURIComponent(newEmail.value)}`)

        if (response.data.code === 200) {
            startCountdown()
            showToast('验证码已发送至新邮箱，请注意查收') // 系统提示替代alert
        }
    } catch (error) {
        console.error('发送验证码失败:', error)
        showToast(error.response?.data?.message || '发送验证码失败') // 系统提示替代alert
    }
}

// 开始倒计时（逻辑不变）
const startCountdown = () => {
    countdown.value = 60
    isCountingDown.value = true

    const timer = setInterval(() => {
        countdown.value--
        if (countdown.value <= 0) {
            clearInterval(timer)
            isCountingDown.value = false
        }
    }, 1000)
}

// 提交表单（独立页面：路由跳转替代$emit('submit')）
const handleSubmit = async () => {
    if (!isFormValid.value) return

    try {
        const response = await axios.post('/user/update-email', {
            email: newEmail.value,
            code: verifyCode.value
        })

        if (response.data.code === 200) {
            // 1. 更新Vuex用户邮箱（保持状态同步）
            store.commit('updateUserEmail', newEmail.value) // 假设Vuex有更新邮箱的mutation
            // 2. 提示成功并跳转回上一页（如账号安全页）
            showToast('邮箱修改成功')
            router.back() // 替代原$emit('submit')，返回触发页面
        }
    } catch (error) {
        console.error('修改邮箱失败:', error)
        showToast(error.response?.data?.message || '修改邮箱失败') // 系统提示替代alert
    }
}

// 监听邮箱变化（逻辑不变，依赖改为currentUserEmail）
watch(newEmail, (newVal) => {
    if (newVal === currentUserEmail.value) {
        emailError.value = '新邮箱不能与当前邮箱相同'
    }
})

// 独立页面：返回上一页（替代原$emit('cancel')）
const handleBack = () => {
    router.back()
}
</script>

<style scoped>
/* 保持系统样式统一，复用已有设计规范 */
.email-form {
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

/* 表单组基础样式（与系统其他表单保持一致） */
.form-group {
    display: flex;
    flex-direction: column;
}

/* 输入框聚焦样式（系统统一高亮） */
input:focus {
    @apply ring-1 ring-blue-500 border-blue-500;
}
</style>
