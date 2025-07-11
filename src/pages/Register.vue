<template>
  <div class="register-container">
    <div class="register-card">
      <!-- 注册卡片头部 -->
      <div class="register-header">
        <div class="logo">
          <span class="logo-main">豆包</span>
        </div>
        <p class="register-subtitle">加入豆包社区，发现更多精彩</p>
      </div>
      
      <!-- 注册表单主体 -->
      <div class="register-body">
        <!-- 注册表单 -->
        <div class="form-wrapper">
          <div class="form-group">
            <svg class="input-icon" viewBox="0 0 24 24">
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"></path>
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
              <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"></path>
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
              <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"></path>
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
              <path d="M12 17c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm6-9h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2z"></path>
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
                <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"></path>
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
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"></path>
            </svg>
            {{ errorMessage }}
          </p>
        </transition>
        
        <!-- 已有账号登录 -->
        <div class="login-link">
          已有账号？<router-link to="/login">立即登录</router-link>
        </div>
      </div>
      
      <!-- 注册页脚 -->
    </div>
    
    <!-- 背景装饰元素 -->
    <div class="decorator decorator-1"></div>
    <div class="decorator decorator-2"></div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()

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
    
    // 注册成功，跳转到登录页
    router.push('/login?from=register')
  } catch (err) {
    console.error('注册失败:', err)
    errorMessage.value = err.response?.data?.msg || '注册失败，请稍后重试'
  } finally {
    isSubmitting.value = false
  }
}

// 清除错误信息
const clearError = () => {
  errorMessage.value = ''
}
</script>

<style scoped>
/* 继承登录页面的基础样式 */
.register-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 20px;
  background-color: var(--bg-color);
  position: relative;
  overflow: hidden;
  box-sizing: border-box;
}

.register-card {
  background: var(--card-bg);
  border-radius: 12px;
  box-shadow: var(--shadow);
  width: 100%;
  max-width: 420px;
  overflow: hidden;
  position: relative;
  z-index: 10;
  animation: slideIn 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  margin: 0 auto;
}

.register-header {
  padding: 28px 32px 20px;
  text-align: center;
  background: var(--card-bg);
  border-bottom: 1px solid var(--border-color);
}

.register-subtitle {
  color: var(--text-tertiary);
  font-size: 14px;
  margin-bottom: 0;
}

.register-body {
  padding: 20px 32px;
}

.form-wrapper {
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 16px;
  position: relative;
  transition: var(--transition);
}

.input-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-tertiary);
  width: 18px;
  height: 18px;
  fill: currentColor;
  transition: var(--transition);
  z-index: 2;
}

.input-field {
  width: 100%;
  height: 48px;
  padding: 0 20px 0 42px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  font-size: 15px;
  outline: none;
  transition: var(--transition);
  background-color: #fafbfc;
  position: relative;
  z-index: 1;
  box-sizing: border-box;
}

.input-field:focus {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(30, 128, 255, 0.15);
  background-color: #fff;
}

.input-field:focus + .input-icon {
  color: var(--primary-color);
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
  background: var(--primary-color);
  color: blue;
  border: none;
  border-radius: 6px;
  height: 32px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  padding: 0 12px;
  transition: var(--transition);
  z-index: 3;
}

.get-code-btn:hover {
  background: var(--primary-hover);
}

.get-code-btn:disabled {
  background: #a0c6ff;
  cursor: not-allowed;
  opacity: 0.7;
}

/* 按钮样式 */
.btn-primary {
  background: var(--primary-color);
  color: white;
  border: none;
  border-radius: 8px;
  height: 48px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  width: 100%;
  transition: var(--transition);
  margin-top: 8px;
}

.btn-primary:hover {
  background: var(--primary-hover);
  transform: translateY(-1px);
}

.btn-primary:active {
  transform: translateY(0);
}

.btn-primary:disabled {
  background: #a0c6ff;
  cursor: not-allowed;
  transform: none;
}

/* 错误提示 */
.error-message {
  color: var(--error-color);
  font-size: 14px;
  margin: 12px 0 4px;
  display: flex;
  align-items: center;
  padding: 8px 12px;
  background-color: rgba(245, 63, 63, 0.08);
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
  color: var(--text-tertiary);
  font-size: 14px;
}

.login-link a {
  color: var(--primary-color);
  text-decoration: none;
  transition: var(--transition);
}

.login-link a:hover {
  text-decoration: underline;
}

/* 页脚样式 */
.register-footer {
  padding: 16px 32px 20px;
  text-align: center;
  color: var(--text-tertiary);
  font-size: 13px;
  background: #fafbfc;
  border-top: 1px solid var(--border-color);
  line-height: 1.6;
}

.footer-link {
  color: var(--primary-color);
  text-decoration: none;
  transition: var(--transition);
}

.footer-link:hover {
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
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 1s linear infinite;
}

/* 装饰元素 */
.decorator {
  position: absolute;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(30, 128, 255, 0.1) 0%, rgba(30, 128, 255, 0.05) 100%);
  z-index: 1;
}

.decorator-1 {
  width: 300px;
  height: 300px;
  top: -100px;
  left: -100px;
}

.decorator-2 {
  width: 200px;
  height: 200px;
  bottom: -50px;
  right: -50px;
}

/* 动画效果 */
@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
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

/* 响应式设计 */
@media (max-width: 480px) {
  .register-container {
    padding: 0;
    background: var(--card-bg);
    min-height: 100%;
    display: block;
  }
  
  .register-card {
    border-radius: 0;
    min-height: 100vh;
    max-width: none;
    box-shadow: none;
    display: flex;
    flex-direction: column;
  }
  
  .register-header {
    padding-top: 40px;
    flex-shrink: 0;
  }
  
  .register-body {
    padding: 24px;
    flex-grow: 1;
  }
  
  .register-footer {
    flex-shrink: 0;
  }
  
  .decorator {
    display: none;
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