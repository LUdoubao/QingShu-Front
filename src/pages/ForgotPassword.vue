<template>
    <!-- 遮罩层 -->
    <div
        v-if="visible"
        class="modal-backdrop"
        @click="handleBackdropClick"
        :class="{ 'modal-backdrop-visible': isEntering }"
    >
        <!-- 弹窗容器 -->
        <div class="modal-container" :class="{ 'modal-enter': isEntering, 'modal-leave': isLeaving }">
            <!-- 忘记密码卡片 -->
            <div class="forgot-password-card">
                <!-- 关闭按钮 -->
                <button class="close-btn" @click="closeModal">
                    <i class="iconfont icon-guanbi"></i>
                </button>

                <!-- 卡片头部 -->
                <div class="forgot-password-header">
                    <div class="w-12 h-12 mx-auto mb-4">
                        <!-- 可以放置图标 -->
                    </div>
                    <h2 class="forgot-password-title text-gold-light">青书</h2>
                    <p class="forgot-password-subtitle" v-if="step === 1">请输入您的邮箱以获取验证码</p>
                    <p class="forgot-password-subtitle" v-if="step === 2">请输入验证码重置密码</p>
                </div>

                <!-- 表单主体 -->
                <div class="forgot-password-body">
                    <!-- 第一步：输入邮箱 -->
                    <div v-if="step === 1" class="form-wrapper">
                        <div class="form-group">
                            <svg class="input-icon" viewBox="0 0 24 24">
                                <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" fill="#86909c"></path>
                            </svg>
                            <input
                                v-model="email"
                                type="email"
                                placeholder="请输入您的邮箱"
                                autocomplete="email"
                                @focus="clearError"
                                @keyup.enter="step === 1 ? sendVerificationCode : handleSubmit"
                                class="input-field"
                            >
                        </div>

                        <!-- 验证码输入组 -->
                        <div class="form-group verification-code">
                            <svg class="input-icon" viewBox="0 0 24 24">
                                <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" fill="#86909c"></path>
                            </svg>
                            <input
                                v-model="verificationCode"
                                type="text"
                                placeholder="请输入验证码"
                                @focus="clearError"
                                @keyup.enter="step === 1 ? sendVerificationCode : handleSubmit"
                                class="input-field"
                            >
                            <button
                                class="get-code-btn"
                                @click="sendVerificationCode"
                                :disabled="isCountingDown || !isValidEmail"
                            >
                                {{ countdown > 0 ? `${countdown}s后重新获取` : '获取验证码' }}
                            </button>
                        </div>
                    </div>

                    <!-- 第二步：设置新密码 -->
                    <div v-if="step === 2" class="form-wrapper">
                        <div class="form-group">
                            <svg class="input-icon" viewBox="0 0 24 24">
                                <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" fill="#86909c"></path>
                            </svg>
                            <input
                                v-model="newPassword"
                                type="password"
                                placeholder="请设置新密码（8-20位，含字母和数字）"
                                @focus="clearError"
                                @keyup.enter="handleSubmit"
                                class="input-field"
                            >
                        </div>

                        <div class="form-group">
                            <svg class="input-icon" viewBox="0 0 24 24">
                                <path d="M12 17c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm6-9h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2z" fill="#86909c"></path>
                            </svg>
                            <input
                                v-model="confirmPassword"
                                type="password"
                                placeholder="请确认新密码"
                                @focus="clearError"
                                @keyup.enter="handleSubmit"
                                class="input-field"
                            >
                        </div>
                    </div>

                    <!-- 提交按钮 -->
                    <button class="btn-primary" @click="handleSubmit" :disabled="isSubmitting">
                    <span v-if="isSubmitting" class="loading">
                      <span class="loading-spinner"></span> {{ step === 1 ? '验证中...' : '重置中...' }}
                    </span>
                        <span v-else>{{ step === 1 ? '验证并继续' : '重置密码' }}</span>
                    </button>

                    <!-- 错误提示 -->
                    <transition name="fade">
                        <p v-if="errorMessage" class="error-message">
                            <svg width="16" height="16" viewBox="0 0 24 24" class="error-icon">
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" fill="#f53f3f"></path>
                            </svg>
                            {{ errorMessage }}
                        </p>
                    </transition>

                    <!-- 登录链接 -->
                    <div class="login-link">
                        记得密码了？<button @click="gotoLogin" class="login-link-btn">立即登录</button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import axios from '@/api'
import {showToast} from "@/utils/toast.js";

// 弹窗控制
const visible = ref(false)
const isEntering = ref(false)
const isLeaving = ref(false)

// 步骤控制：1-验证邮箱，2-设置新密码
const step = ref(1)

// 表单数据
const email = ref('')
const verificationCode = ref('')
const newPassword = ref('')
const confirmPassword = ref('')

// 状态管理
const isSubmitting = ref(false)
const errorMessage = ref('')
const countdown = ref(0)
const isCountingDown = ref(false)

// 计算属性：邮箱是否有效
const isValidEmail = computed(() => {
    return email.value && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)
})

// 计算属性：密码是否符合复杂度要求
const isPasswordValid = computed(() => {
    // 密码长度8-20位，包含至少1个字母和1个数字
    const lengthValid = newPassword.value.length >= 8 && newPassword.value.length <= 20
    const hasLetter = /[A-Za-z]/.test(newPassword.value)
    const hasNumber = /\d/.test(newPassword.value)
    return lengthValid && hasLetter && hasNumber
})

// 监听弹窗显示状态，添加动画
watch(visible, (newVal) => {
    if (newVal) {
        isLeaving.value = false
        // 使用nextTick确保DOM已更新
        nextTick(() => {
            // 触发进入动画
            setTimeout(() => {
                isEntering.value = true
            }, 10)
        })
        // 阻止页面滚动
        document.body.style.overflow = 'hidden'
    } else {
        isEntering.value = false
        // 触发离开动画
        isLeaving.value = true
        // 恢复页面滚动
        document.body.style.overflow = ''
    }
})

// 打开弹窗
const openModal = () => {
    visible.value = true
    // 重置表单
    resetForm()
}

// 关闭弹窗
const closeModal = () => {
    visible.value = false
    // 清除动画状态
    setTimeout(() => {
        isLeaving.value = false
    }, 300)
}

// 点击遮罩层关闭
const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
        closeModal()
    }
}

// 重置表单
const resetForm = () => {
    step.value = 1
    email.value = ''
    verificationCode.value = ''
    newPassword.value = ''
    confirmPassword.value = ''
    errorMessage.value = ''
    // 清除倒计时
    countdown.value = 0
    isCountingDown.value = false
}

// 发送验证码
const sendVerificationCode = async () => {
    errorMessage.value = ''

    if (!isValidEmail.value) {
        errorMessage.value = '请输入有效的邮箱地址'
        return
    }

    isSubmitting.value = true

    try {
        // 调用发送验证码接口
        await axios.post('/user/forgot-password/code', {
            email: email.value
        })

        // 开始倒计时
        startCountdown()
        // 显示成功消息
        errorMessage.value = ''
    } catch (err) {
        console.error('发送验证码失败:', err)
        errorMessage.value = err.response?.data?.msg || '发送验证码失败，请稍后重试'
    } finally {
        isSubmitting.value = false
    }
}

// 开始倒计时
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

// 提交重置密码
const handleSubmit = async () => {
    errorMessage.value = ''

    if (step.value === 1) {
        // 验证验证码
        if (!verificationCode.value) {
            errorMessage.value = '请输入验证码'
            return
        }

        isSubmitting.value = true

        try {
            // 验证验证码
            await axios.post('/user/forgot-password/verify', {
                email: email.value,
                code: verificationCode.value
            })

            showToast('验证码验证成功')
            // 验证成功，进入第二步
            step.value = 2
        } catch (err) {
            console.error('验证码验证失败:', err)
            errorMessage.value = err.response?.data?.message || '验证码错误或已过期，请重新获取'
        } finally {
            isSubmitting.value = false
        }
    } else {
        // 验证新密码
        if (!newPassword.value) {
            errorMessage.value = '请设置新密码'
            return
        }

        // 密码长度验证（8-20位）
        if (newPassword.value.length < 8 || newPassword.value.length > 20) {
            errorMessage.value = '密码长度必须在8-20位之间'
            return
        }

        // 密码复杂度验证（包含至少1个字母和1个数字）
        if (!/[A-Za-z]/.test(newPassword.value) || !/\d/.test(newPassword.value)) {
            errorMessage.value = '密码必须包含至少1个字母和1个数字'
            return
        }

        // 密码一致性验证
        if (newPassword.value !== confirmPassword.value) {
            errorMessage.value = '两次输入的密码不一致'
            return
        }

        isSubmitting.value = true

        try {
            // 提交重置密码请求
            await axios.post('/user/forgot-password/reset', {
                email: email.value,
                code: verificationCode.value,
                newPassword: newPassword.value
            })
            showToast('密码重置成功')
            // 重置成功，关闭弹窗并通知父组件
            closeModal()
            emit('resetSuccess')
        } catch (err) {
            console.error('重置密码失败:', err)
            errorMessage.value = err.response?.data?.msg || '重置密码失败，请稍后重试'
        } finally {
            isSubmitting.value = false
        }
    }
}

// 跳转到登录
const gotoLogin = () => {
    closeModal()
    // 通知父组件打开登录弹窗
    emit('showLogin')
}

// 清除错误信息
const clearError = () => {
    errorMessage.value = ''
}

// 定义emit事件
const emit = defineEmits(['resetSuccess', 'showLogin'])

// 暴露方法给父组件
defineExpose({
    openModal,
    closeModal
})
</script>

<style scoped>
/* 遮罩层 */
.modal-backdrop {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 10, 25, 0.7);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    opacity: 0;
    transition: opacity 0.3s ease;
    pointer-events: none;
}

/* 遮罩层可见状态 */
.modal-backdrop-visible {
    opacity: 1;
    pointer-events: auto;
}

/* 弹窗容器动画 */
.modal-container {
    transform: translateY(20px) scale(0.98);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    width: 100%;
    max-width: 420px;
    padding: 0 20px;
    opacity: 0;
}

/* 弹窗进入动画 */
.modal-enter {
    transform: translateY(0) scale(1);
    opacity: 1;
}

/* 弹窗离开动画 */
.modal-leave {
    transform: translateY(20px) scale(0.98);
    opacity: 0;
}

/* 忘记密码卡片 */
.forgot-password-card {
    background-color: rgba(15, 52, 96, 0.85);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 215, 0, 0.15);
    border-radius: 12px;
    padding: 24px;
    position: relative;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}

/* 关闭按钮 */
.close-btn {
    position: absolute;
    top: 16px;
    right: 16px;
    background: transparent;
    border: none;
    color: #86909c;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s ease;
}

.close-btn:hover {
    background-color: rgba(255, 255, 255, 0.05);
    color: #FFD700;
}

/* 头部样式 */
.forgot-password-header {
    text-align: center;
    margin-bottom: 28px;
}

.forgot-password-title {
    font-size: 24px;
    font-weight: 700;
    margin-bottom: 8px;
    font-family: serif;
}

.forgot-password-subtitle {
    color: #86909c;
    font-size: 14px;
    margin: 0;
}

/* 表单主体 */
.forgot-password-body {
    margin-top: 16px;
}

.form-wrapper {
    margin-bottom: 24px;
}

.form-group {
    margin-bottom: 16px;
    position: relative;
}

.input-icon {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    width: 18px;
    height: 18px;
    transition: all 0.3s ease;
}

.input-field {
    width: 100%;
    height: 48px;
    padding: 0 20px 0 42px;
    background-color: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 215, 0, 0.2);
    border-radius: 8px;
    font-size: 15px;
    color: #f2f3f5;
    outline: none;
    transition: all 0.3s ease;
    box-sizing: border-box;
}

.input-field::placeholder {
    color: #86909c;
}

.input-field:focus {
    border-color: #FFD700;
    box-shadow: 0 0 0 3px rgba(255, 215, 0, 0.1);
    background-color: rgba(255, 255, 255, 0.08);
}

.input-field:focus + .input-icon {
    fill: #FFD700;
}

/* 验证码输入框特殊样式 */
.verification-code {
    position: relative;
}

.verification-code .input-field {
    padding-right: 120px;
}

.get-code-btn {
    position: absolute;
    right: 8px;
    top: 50%;
    transform: translateY(-50%);
    background: #FFD700;
    color: #0F3460;
    border: none;
    border-radius: 6px;
    height: 32px;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    padding: 0 12px;
    transition: all 0.3s ease;
    z-index: 3;
}

.get-code-btn:hover {
    background: #e6c200;
}

.get-code-btn:disabled {
    background: rgba(255, 215, 0, 0.5);
    cursor: not-allowed;
    opacity: 0.7;
}

/* 按钮样式 */
.btn-primary {
    background: #FFD700;
    color: #0F3460;
    border: none;
    border-radius: 8px;
    height: 48px;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    width: 100%;
    transition: all 0.3s ease;
    margin-top: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.btn-primary:hover {
    background: #e6c200;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(255, 215, 0, 0.2);
}

.btn-primary:active {
    transform: translateY(0);
}

.btn-primary:disabled {
    background: rgba(255, 215, 0, 0.5);
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
}

/* 错误提示 */
.error-message {
    color: #f53f3f;
    font-size: 14px;
    margin: 12px 0 4px;
    display: flex;
    align-items: center;
    padding: 8px 12px;
    background-color: rgba(245, 63, 63, 0.1);
    border-radius: 6px;
}

.error-icon {
    margin-right: 8px;
    flex-shrink: 0;
}

/* 登录链接 */
.login-link {
    text-align: center;
    margin-top: 16px;
    color: #86909c;
    font-size: 14px;
}

.login-link-btn {
    color: #FFD700;
    background: none;
    border: none;
    padding: 0;
    cursor: pointer;
    text-decoration: none;
    transition: all 0.3s ease;
}

.login-link-btn:hover {
    text-decoration: underline;
}

/* 加载动画 */
.loading {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
}

.loading-spinner {
    width: 18px;
    height: 18px;
    border: 2px solid rgba(15, 52, 96, 0.3);
    border-radius: 50%;
    border-top-color: #0F3460;
    animation: spin 1s linear infinite;
}

/* 动画效果 */
@keyframes spin {
    to { transform: rotate(360deg); }
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

/* 移动端样式优化 */
@media (max-width: 480px) {
    .forgot-password-card {
        height: auto;
        min-height: auto;
        max-height: 90vh;
        overflow-y: auto;
        border-radius: 12px 12px 0 0;
        padding: 30px 20px 24px;
        margin-top: auto;
    }

    .modal-container {
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        max-width: none;
        padding: 0;
    }

    .forgot-password-header {
        margin-bottom: 24px;
    }

    .form-wrapper {
        margin-bottom: 20px;
    }

    .login-link {
        margin-top: 16px;
        margin-bottom: 8px;
    }

    .input-field {
        height: 44px;
        font-size: 14px;
    }

    .btn-primary {
        height: 44px;
        font-size: 15px;
    }

    .get-code-btn {
        font-size: 11px;
        padding: 0 8px;
    }
}
</style>
