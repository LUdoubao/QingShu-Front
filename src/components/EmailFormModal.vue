<template>
    <!-- 修改邮箱PC端居中弹窗 -->
    <div
        v-if="modelValue"
        class="fixed inset-0 bg-black/50 z-40 flex justify-center items-center"
        @click="closeUpdateEmailModal"
    >
        <!-- 弹窗主体：适配PC端样式，保留所有表单功能 -->
        <div
            class="bg-white rounded-lg max-w-lg w-full max-h-[80vh] overflow-y-auto z-80 shadow-lg transition-all duration-300"
            :class="{ 'opacity-100 scale-100': modelValue, 'opacity-0 scale-95': !modelValue }"
            @click.stop
        >
            <!-- 弹窗头部：关闭按钮 + 标题（替换原有顶部导航） -->
            <div class="sticky top-0 z-10 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
                <button class="w-8 h-8 flex items-center justify-center" @click="closeUpdateEmailModal">
                    <i class="iconfont icon-guanbi text-[24px] text-gray-900"></i>
                </button>
                <h1 class="text-lg font-bold text-gray-900">修改邮箱</h1>
                <div class="w-8 h-8"></div> <!-- 占位保持布局对称 -->
            </div>

            <!-- 表单容器：放入弹窗内，调整间距适配PC端 -->
            <div class="px-6 py-8">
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
                   border border-blue-500 bg-blue-50 text-blue-500 hover:bg-blue-100
                   max-w-[90px] w-full"
                            >
                                {{ countdown > 0 ? `${countdown}s后重新获取` : '获取验证码' }}
                            </button>
                        </div>
                    </div>

                    <!-- 按钮组：系统统一按钮样式与间距（取消按钮改为关闭弹窗） -->
                    <div class="form-actions flex gap-3">
                        <button
                            type="submit"
                            :disabled="!isFormValid"
                            class="flex-1 py-2.5 text-sm font-medium rounded-lg transition-colors
              bg-blue-500 text-white hover:bg-blue-600"
                        >
                            确认修改
                        </button>
                        <button
                            type="button"
                            @click="closeUpdateEmailModal"
                            class="flex-1 py-2.5 text-sm font-medium border border-gray-200 rounded-lg bg-white text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                            取消
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'
import axios from '@/api'
import { debounce } from 'lodash-es'
import { showToast } from '@/utils/toast'

// 定义Props：控制修改邮箱弹窗显隐（由账号安全弹窗通过v-model控制）
const props = defineProps({
    modelValue: {
        type: Boolean,
        default: false
    }
})

// 定义Emits：更新弹窗显隐状态
const emit = defineEmits(['update:modelValue'])

// 路由与状态管理（保留原有数据来源）
const router = useRouter()
const route = useRoute()
const store = useStore()

// 从Vuex获取当前用户邮箱（逻辑不变）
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

// 重置表单状态（弹窗关闭时重置，避免再次打开残留数据）
const resetFormState = () => {
    newEmail.value = ''
    verifyCode.value = ''
    emailError.value = ''
    countdown.value = 0
    isCountingDown.value = false
    isCheckingEmail.value = false
    // 清除防抖残留
    debouncedCheckEmail.cancel()
}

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

// 计算属性（逻辑不变）
const isEmailValid = computed(() => {
    return newEmail.value &&
        newEmail.value !== currentUserEmail.value &&
        !emailError.value &&
        validateEmail(newEmail.value)
})

const isFormValid = computed(() => {
    return isEmailValid.value && verifyCode.value
})

// 发送验证码（逻辑不变，保留系统提示）
const sendVerifyCode = async () => {
    if (!isEmailValid.value) return

    try {
        const response = await axios.post(`/user/send-email-verify-code?email=${encodeURIComponent(newEmail.value)}`)

        if (response.data.code === 200) {
            startCountdown()
            showToast('验证码已发送至新邮箱，请注意查收')
        }
    } catch (error) {
        console.error('发送验证码失败:', error)
        showToast(error.response?.data?.message || '发送验证码失败')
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

// 提交表单（弹窗场景：关闭弹窗 + 提示，替代路由跳转）
const handleSubmit = async () => {
    if (!isFormValid.value) return

    try {
        const response = await axios.post('/user/update-email', {
            email: newEmail.value,
            code: verifyCode.value,
            userId: store.state.user?.id
        })

        if (response.data.code === 200) {
            // 1. 更新Vuex用户邮箱（保持状态同步）
            store.commit('updateUser', { email: newEmail.value })
            // 2. 关闭弹窗 + 提示成功
            closeUpdateEmailModal()
            showToast('邮箱修改成功')
        }
    } catch (error) {
        console.error('修改邮箱失败:', error)
        showToast(error.response?.data?.message || '修改邮箱失败')
    }
}

// 关闭修改邮箱弹窗
const closeUpdateEmailModal = () => {
    emit('update:modelValue', false)
    // 弹窗关闭后重置表单状态
    resetFormState()
}

// 监听邮箱变化（逻辑不变）
watch(newEmail, (newVal) => {
    if (newVal === currentUserEmail.value) {
        emailError.value = '新邮箱不能与当前邮箱相同'
    }
})

// 监听弹窗显隐状态，关闭时重置表单
watch(() => props.modelValue, (newVal) => {
    if (!newVal) {
        resetFormState()
    }
})
</script>

<style scoped>
/* 保留原有表单样式，适配弹窗布局 */
.email-form {
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.form-group {
    display: flex;
    flex-direction: column;
}

input:focus {
    @apply ring-1 ring-blue-500 border-blue-500;
}

/* PC端弹窗核心样式（与其他弹窗统一） */
.opacity-100 {
    opacity: 1;
    transform: scale(1);
}

.opacity-0 {
    opacity: 0;
    transform: scale(0.95);
}

.max-w-lg {
    max-width: 32rem; /* 与其他弹窗宽度一致 */
}

.max-h-\[80vh\] {
    max-height: 80vh; /* 限制高度，超出可滚动 */
}

.overflow-y-auto {
    overflow-y: auto;
}

.shadow-lg {
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1);
}

.rounded-lg {
    border-radius: 0.5rem;
}

/* 图标样式补充 */
.icon-guanbi {
    width: 24px;
    height: 24px;
}

/* 按钮交互优化 */
button:disabled {
    opacity: 0.7;
    cursor: not-allowed;
}
</style>