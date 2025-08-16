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
      <!-- 注册卡片 -->
      <div class="register-card">
        <!-- 关闭按钮 -->
        <button class="close-btn" @click="closeModal">
          <i class="iconfont icon-guanbi"></i>
        </button>
        
        <!-- 注册卡片头部 -->
        <div class="register-header">
          <div class="w-12 h-12 mx-auto mb-4">
           
          </div>
          <h2 class="register-title text-gold-light">飞文</h2>
          <p class="register-subtitle">加入我们，开启文字之旅</p>
        </div>
        
        <!-- 注册表单主体 -->
        <div class="register-body">
          <!-- 注册表单 -->
          <div class="form-wrapper">
            <div class="form-group">
              <svg class="input-icon" viewBox="0 0 24 24">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" fill="#86909c"></path>
              </svg>
              <input 
                v-model="form.username" 
                type="text" 
                placeholder="请输入用户名" 
                autocomplete="username"
                @focus="clearError"
                class="input-field"
              >
            </div>
            
            <div class="form-group">
              <svg class="input-icon" viewBox="0 0 24 24">
                <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" fill="#86909c"></path>
              </svg>
              <input 
                v-model="form.email" 
                type="email" 
                placeholder="请输入邮箱" 
                autocomplete="email"
                @focus="clearError"
                class="input-field"
              >
            </div>
            
            <div class="form-group">
              <svg class="input-icon" viewBox="0 0 24 24">
                <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" fill="#86909c"></path>
              </svg>
              <input 
                v-model="form.password" 
                type="password" 
                placeholder="请输入密码" 
                @focus="clearError"
                class="input-field"
              >
            </div>
            
            <div class="form-group">
              <svg class="input-icon" viewBox="0 0 24 24">
                <path d="M12 17c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm6-9h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2z" fill="#86909c"></path>
              </svg>
              <input 
                v-model="form.confirmPassword" 
                type="password" 
                placeholder="请确认密码" 
                @focus="clearError"
                @keyup.enter="handleSubmit"
                class="input-field"
              >
            </div>
            
            <!-- 验证码输入组 -->
            <div class="form-group verification-code">
                  <svg class="input-icon" viewBox="0 0 24 24">
                  <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" fill="#86909c"></path>
                  </svg>
                  <input 
                  v-model="form.verificationCode" 
                  type="text" 
                  placeholder="请输入验证码" 
                  @focus="clearError"
                  class="input-field"
                  >
                  <button 
                  class="get-code-btn" 
                  @click="sendVerificationCode"
                  :disabled="isCountingDown || !canSendCode"
                  >
                  {{ countdown > 0 ? `${countdown}s后重新获取` : '获取验证码' }}
                  </button>
            </div>
          </div>
          
          <!-- 注册按钮 -->
          <button class="btn-primary" @click="handleSubmit" :disabled="isSubmitting">
            <span v-if="isSubmitting" class="loading">
              <span class="loading-spinner"></span> 注册中...
            </span>
            <span v-else>立即注册</span>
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
          
          <!-- 已有账号登录 -->
          <div class="login-link">
            已有账号？<button @click="gotoLogin" class="login-link-btn">立即登录</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import axios from '@/api'

const router = useRouter()

// 弹窗控制
const visible = ref(false)
const isEntering = ref(false)
const isLeaving = ref(false)

// 表单数据
const form = ref({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  verificationCode: ''
})

// 状态管理
const isSubmitting = ref(false)
const errorMessage = ref('')
const countdown = ref(0)
const isCountingDown = ref(false)

// 计算属性：是否可以发送验证码
const canSendCode = computed(() => {
  return form.value.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email)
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
  form.value = {
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    verificationCode: ''
  }
  errorMessage.value = ''
  // 清除倒计时
  countdown.value = 0
  isCountingDown.value = false
}

// 发送验证码
const sendVerificationCode = async () => {
  if (!canSendCode.value) {
    errorMessage.value = '请输入有效的邮箱地址'
    return
  }
  
  try {
    // 调用发送验证码接口
    await axios.post('/user/register', {
      email: form.value.email,
      username: form.value.username
    })
    
    // 开始倒计时
    startCountdown()
    errorMessage.value = ''
  } catch (err) {
    console.error('发送验证码失败:', err)
    errorMessage.value = err.response?.data?.msg || '发送验证码失败，请稍后重试'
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

// 提交注册
const handleSubmit = async () => {
  errorMessage.value = ''
  
  // 表单验证
  if (!form.value.username) {
    errorMessage.value = '请输入用户名'
    return
  }
  
  if (!form.value.email) {
    errorMessage.value = '请输入邮箱'
    return
  }
  
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email)) {
    errorMessage.value = '请输入有效的邮箱地址'
    return
  }
  
  if (!form.value.password) {
    errorMessage.value = '请输入密码'
    return
  }
  
  if (form.value.password.length < 6) {
    errorMessage.value = '密码长度不能少于6位'
    return
  }
  
  if (form.value.password !== form.value.confirmPassword) {
    errorMessage.value = '两次输入的密码不一致'
    return
  }
  
  if (!form.value.verificationCode) {
    errorMessage.value = '请输入验证码'
    return
  }
  
  isSubmitting.value = true
  
  try {
    // 调用验证接口
    await axios.post('/user/verify', {
      email: form.value.email,
      code: form.value.verificationCode,
      username: form.value.username,
      password: form.value.password
    })
    
    // 注册成功，关闭弹窗并通知父组件打开登录弹窗
    closeModal()
    // 可以通过emit事件通知父组件打开登录弹窗
    emit('registerSuccess')
  } catch (err) {
    console.error('注册失败:', err)
    errorMessage.value = err.response?.data?.msg || '注册失败，请稍后重试'
  } finally {
    isSubmitting.value = false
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
const emit = defineEmits(['registerSuccess', 'showLogin'])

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

/* 注册卡片 */
.register-card {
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
.register-header {
  text-align: center;
  margin-bottom: 28px;
}

.register-title {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 8px;
  font-family: serif;
}

.register-subtitle {
  color: #86909c;
  font-size: 14px;
  margin: 0;
}

/* 表单主体 */
.register-body {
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

/* 移动端样式优化 - 解决高度过大问题 */
@media (max-width: 480px) {
  .register-card {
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
  
  .register-header {
    margin-bottom: 24px; /* 减少头部间距 */
  }
  
  .form-wrapper {
    margin-bottom: 20px; /* 减少表单间距 */
  }
  
  .login-link {
    margin-top: 16px; /* 减少登录链接间距 */
    margin-bottom: 8px; /* 增加底部间距 */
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
