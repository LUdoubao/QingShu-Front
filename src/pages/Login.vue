<template>
    <!-- 遮罩层 -->
    <ForgotPassword ref="forgotPasswordModal"
                    @resetSuccess="handleShowForgotPassword"
                    @showLogin="visible = true"
    />
    <div
        v-if="visible"
        class="modal-backdrop"
        @click="handleBackdropClick"
        :class="{ 'modal-backdrop-visible': isEntering }"
    >
        <!-- 弹窗容器 -->
        <div class="modal-container" :class="{ 'modal-enter': isEntering, 'modal-leave': isLeaving }">
            <!-- 登录卡片 -->
            <div class="login-card">
                <!-- 关闭按钮 -->
                <button class="close-btn" @click="closeModal">
                    <i class="iconfont icon-guanbi"></i>
                </button>

                <!-- 登录卡片头部 -->
                <div class="login-header">
                    <div class="w-12 h-12 mx-auto mb-4">

                    </div>
                    <h2 class="login-title text-gold-light">青书</h2>
                    <p class="login-subtitle">欢迎回来，请登录您的账号</p>
                </div>

                <!-- 登录表单主体 -->
                <div class="login-body">
                    <!-- 密码登录表单 -->
                    <div v-if="loginMode === 'password'" class="form-wrapper">
                        <div class="form-group">
                            <svg class="input-icon" viewBox="0 0 24 24">
                                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" fill="#86909c"></path>
                            </svg>
                            <input
                                v-model="username"
                                type="text"
                                placeholder="请输入用户名"
                                @focus="clearError"
                                class="input-field"
                            >
                        </div>

                        <div class="form-group">
                            <svg class="input-icon" viewBox="0 0 24 24">
                                <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" fill="#86909c"></path>
                            </svg>
                            <input
                                v-model="password"
                                :type="showPassword ? 'text' : 'password'"
                                placeholder="请输入密码"
                                @keyup.enter="login"
                                @focus="clearError"
                                class="input-field input-field-with-eye"
                            >
                            <!-- 密码显示/隐藏切换按钮 -->
                            <button
                                type="button"
                                class="eye-btn"
                                @click="togglePasswordVisibility"
                                :title="showPassword ? '隐藏密码' : '显示密码'"
                            >
                                <!-- 睁眼图标（密码可见） -->
                                <svg v-if="showPassword" class="eye-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                    <circle cx="12" cy="12" r="3"></circle>
                                </svg>
                                <!-- 闭眼图标（密码隐藏） -->
                                <svg v-else class="eye-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                                    <line x1="1" y1="1" x2="23" y2="23"></line>
                                </svg>
                            </button>
                        </div>

                        <div class="form-actions">
                            <button @click="openForgotPasswordModal" class="forgot-password hover:text-gold-light transition-colors">忘记密码?</button>
                        </div>
                    </div>

                    <!-- 登录按钮 -->
                    <button class="btn-primary" @click="login" :disabled="isLoggingIn">
            <span v-if="isLoggingIn" class="loading">
              <span class="loading-spinner"></span> 登录中...
            </span>
                        <span v-else>登录</span>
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

                    <!-- 注册按钮 -->
                    <div class="register-section">
                        <span class="register-text">还没有账号?</span>
                        <button class="btn-secondary" @click="gotoRegister">
                            立即注册
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'
import axios from '@/api'
import ForgotPassword from './ForgotPassword.vue';
const forgotPasswordModal = ref(null)

// 弹窗控制
const visible = ref(false)
const isEntering = ref(false)
const isLeaving = ref(false)

// 登录模式（密码/验证码）
const loginMode = ref('password')

// 表单数据
const username = ref('')
const password = ref('')

// 密码显示/隐藏状态
const showPassword = ref(false)

// 状态管理
const isLoggingIn = ref(false)
const errorMessage = ref('')

// 路由和状态管理
const router = useRouter()
const route = useRoute();
const store = useStore()
const openForgotPasswordModal = () => {
    visible.value = false
    forgotPasswordModal.value?.openModal();
};

const handleShowForgotPassword = () => {
    visible.value = true
    forgotPasswordModal.value?.closeModal()
}

// 切换密码显示/隐藏
const togglePasswordVisibility = () => {
    showPassword.value = !showPassword.value
}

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
    username.value = ''
    password.value = ''
    errorMessage.value = ''
    showPassword.value = false // 重置密码显示状态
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

// 执行登录
const login = async () => {
    errorMessage.value = ''

    if (loginMode.value === 'password') {
        if (!username.value || !password.value) {
            errorMessage.value = '请填写用户名和密码'
            return
        }
    }

    isLoggingIn.value = true

    try {
        delete axios.defaults.headers.common['Authorization']
        const response = await axios.post('/user/login', {
            username: username.value,
            password: password.value
        })

        const result = response.data

        if (result.code === 200) {
            // 保存到本地存储
            localStorage.setItem('token', result.data.token)
            localStorage.setItem('user', JSON.stringify(result.data))

            // 设置请求头
            axios.defaults.headers.common['Authorization'] = 'Bearer ' + result.data.token
            axios.defaults.headers.common['X-User-Id'] = result.data.id
            axios.defaults.headers.common['X-User-Role'] = result.data.role

            // 保存用户信息到store
            await store.dispatch('login', {
                id: result.data.id,
                username: result.data.username,
                isAdmin: result.data.id === 1,
                nickname: result.data.nickname,
                avatarUrl: result.data.avatarUrl,
                token: result.data.token
            })
            // assistantStore.setUserInfo(result.data);
            console.log('登录成功',JSON.stringify(result.data))

            // 初始化websocket连接，失败不影响登录流程
            store.dispatch('initWebSocket')
                .catch(error => {
                    console.warn('WebSocket初始化失败:', error.message)
                    // 不抛出错误，仅在控制台记录警告
                })

            // 关闭弹窗并跳转
            closeModal()
            const redirectPath = route.query.redirect || '/quotes';
            await router.push(redirectPath)
        } else {
            errorMessage.value = result.msg || '登录失败'
        }
    } catch (err) {
        console.error('登录错误详情:', err)
        if(err.response?.data?.errorCode) {
            errorMessage.value = err.response.data.message
        } else {
            errorMessage.value = '服务器异常，请稍后重试'
        }
    } finally {
        isLoggingIn.value = false
    }
}

// 清除错误信息
const clearError = () => {
    errorMessage.value = ''
}

// 跳转注册
const gotoRegister = () => {
    closeModal()
    // 发送事件通知父组件打开注册弹窗
    emit('showRegister')
}
// 定义emit事件
const emit = defineEmits(['showRegister'])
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
    z-index: 1000; /* 提高z-index确保在最上层 */
    opacity: 0;
    transition: opacity 0.3s ease;
    pointer-events: none; /* 默认不可点击 */
}

/* 遮罩层可见状态 */
.modal-backdrop-visible {
    opacity: 1;
    pointer-events: auto; /* 可见时可点击 */
}

/* 弹窗容器动画 */
.modal-container {
    transform: translateY(20px) scale(0.98);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    width: 100%;
    max-width: 420px;
    padding: 0 20px;
    opacity: 0; /* 初始透明 */
}

/* 弹窗进入动画 */
.modal-enter {
    transform: translateY(0) scale(1);
    opacity: 1; /* 显示弹窗 */
}

/* 弹窗离开动画 */
.modal-leave {
    transform: translateY(20px) scale(0.98);
    opacity: 0;
}

/* 登录卡片 */
.login-card {
    background-color: rgba(15, 52, 96, 0.85);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 215, 0, 0.15);
    border-radius: 12px;
    padding: 24px;
    position: relative;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}

/* 其他样式保持不变... */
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

.login-header {
    text-align: center;
    margin-bottom: 28px;
}

.login-title {
    font-size: 24px;
    font-weight: 700;
    margin-bottom: 8px;
    font-family: serif;
}

.login-subtitle {
    color: #86909c;
    font-size: 14px;
    margin: 0;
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

/* 带眼睛图标的输入框，右侧增加padding */
.input-field-with-eye {
    padding-right: 48px;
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

/* 眼睛图标按钮样式 */
.eye-btn {
    position: absolute;
    right: 14px;
    top: 50%;
    transform: translateY(-50%);
    background: transparent;
    border: none;
    color: #86909c;
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s ease;
    padding: 0;
}

.eye-btn:hover {
    color: #FFD700;
}

.eye-icon {
    width: 20px;
    height: 20px;
}

.form-actions {
    display: flex;
    justify-content: flex-end;
    margin-top: -8px;
    margin-bottom: 12px;
}

.forgot-password {
    color: #86909c;
    font-size: 14px;
    text-decoration: none;
    transition: all 0.3s ease;
}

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

.register-section {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    margin-top: 20px;
}

.register-text {
    color: #86909c;
    font-size: 14px;
}

.btn-secondary {
    background: transparent;
    color: #FFD700;
    border: 1px solid #FFD700;
    border-radius: 8px;
    height: 44px;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    padding: 0 16px;
    transition: all 0.3s ease;
}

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

/* 移动端样式优化 - 解决高度过大问题 */
@media (max-width: 480px) {
    .login-card {
        /* 移除100vh高度，改为自适应内容 */
        height: auto;
        min-height: auto;
        max-height: 90vh; /* 限制最大高度为视口的90% */
        overflow-y: auto; /* 内容过多时可滚动 */
        border-radius: 12px 12px 0 0; /* 底部无边框圆角 */
        padding: 30px 20px 24px; /* 调整内边距 */
        margin-top: auto; /* 推到屏幕底部 */
    }

    .modal-container {
        /* 让容器占满屏幕底部 */
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        max-width: none;
        padding: 0;
    }

    .login-header {
        margin-bottom: 24px; /* 减少头部间距 */
    }

    .form-wrapper {
        margin-bottom: 20px; /* 减少表单间距 */
    }

    .register-section {
        margin-top: 16px; /* 减少注册区域间距 */
        margin-bottom: 8px; /* 增加底部间距 */
    }
}
</style>