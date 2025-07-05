<template>
  <div class="login-container">
    <div class="login-card">
      <!-- 登录卡片头部 -->
      <div class="login-header">
        <div class="logo">
          <span class="logo-main">豆包</span>
          <span class="logo-dot">.</span>
        </div>
        <h1 class="login-title">{{ loginMode === 'password' ? '密码登录' : '验证码登录' }}</h1>
        <p class="login-subtitle">欢迎来到豆包社区！</p>
      </div>
      
      <!-- 登录表单主体 -->
      <div class="login-body">
        <!-- 密码登录表单 -->
        <div v-if="loginMode === 'password'">
          <div class="form-group">
            <svg class="input-icon" viewBox="0 0 24 24">
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"></path>
            </svg>
            <input 
              v-model="username" 
              type="text" 
              placeholder="请输入手机号或邮箱" 
              @focus="clearError"
            >
          </div>
          
          <div class="form-group">
            <svg class="input-icon" viewBox="0 0 24 24">
              <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"></path>
            </svg>
            <input 
              v-model="password" 
              type="password" 
              placeholder="请输入密码" 
              @keyup.enter="login"
              @focus="clearError"
            >
          </div>
        </div>
        
        <!-- 短信验证码登录表单 -->
        <div v-else>
          <div class="form-group">
            <svg class="input-icon" viewBox="0 0 24 24">
              <path d="M17 1.01L7 1c-1.1 0-2 .9-2 2v18c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V3c0-1.1-.9-1.99-2-1.99zM17 19H7V5h10v14zm-5-1c0-.55-.45-1-1-1s-1 .45-1 1 .45 1 1 1 1-.45 1-1z"></path>
            </svg>
            <input 
              v-model="phone" 
              type="text" 
              placeholder="请输入手机号" 
              @focus="clearError"
            >
          </div>
          
          <div class="form-group">
            <svg class="input-icon" viewBox="0 0 24 24">
              <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V8l8 5 8-5v10zm-8-7L4 6h16l-8 5z"></path>
            </svg>
            <input 
              v-model="smsCode" 
              type="text" 
              placeholder="请输入验证码" 
              @keyup.enter="login"
              @focus="clearError"
            >
            <button 
              class="get-sms" 
              :disabled="smsCountdown > 0"
              @click="getSMSCode"
            >
              {{ smsCountdown > 0 ? `${smsCountdown}秒后重发` : '获取验证码' }}
            </button>
          </div>
        </div>
        
        <!-- 登录模式切换 -->
        <p class="switch-mode" @click="toggleLoginMode">
          {{ loginMode === 'password' ? '使用短信验证码登录' : '使用密码登录' }}
        </p>
        
        <!-- 额外选项 -->
        <div class="extra-options">
          <div class="remember-me">
            <input type="checkbox" id="remember" v-model="rememberMe">
            <label for="remember">记住我</label>
          </div>
          <a class="forgot-password" href="#">忘记密码</a>
        </div>
        
        <!-- 登录按钮 -->
        <button class="btn-primary" @click="login" :disabled="isLoggingIn">
          <span v-if="isLoggingIn" class="loading">
            <span class="loading-spinner"></span> 登录中...
          </span>
          <span v-else>登录</span>
        </button>
        
        <!-- 错误提示 -->
        <p v-if="errorMessage" class="error-message">
          <svg width="16" height="16" viewBox="0 0 24 24" style="margin-right: 6px; fill: #f53f3f;">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"></path>
          </svg>
          {{ errorMessage }}
        </p>
        
        <!-- 第三方登录 -->
        <div class="divider">
          <span>其他登录方式</span>
        </div>
        <div class="social-login">
          <div class="social-btn" @click="socialLogin('wechat')">
            <svg viewBox="0 0 24 24" style="fill:#07c160">
              <path d="M8.2 14.9c-1.5.1-2.8-.9-2.9-2.4-.1-1.3.9-2.5 2.2-2.6 1.5-.1 2.8.9 2.9 2.4.1 1.4-1 2.5-2.2 2.6zm7.6 0c-1.3.1-2.4-1-2.5-2.4-.1-1.3 1-2.5 2.2-2.6 1.5-.1 2.8.9 2.9 2.4.1 1.3-.9 2.5-2.2 2.6-.1.1-.2.1-.4.1zM12 2C6.5 2 2 6.5 2 12c0 2.4.9 4.6 2.4 6.3l-1.4 4.1 4.3-1.4c1.6.9 3.5 1.4 5.4 1.4 5.5 0 10-4.5 10-10S17.5 2 12 2zm.5 15.6c-1.1 0-2.2-.3-3.1-.8l-.2-.1-2.3.8.7-2.1-.1-.2c-.7-1.2-1.1-2.6-1.1-4.1 0-4.4 3.6-8 8-8s8 3.6 8 8-3.6 8-8 8z"></path>
            </svg>
            <span>微信</span>
          </div>
          <div class="social-btn" @click="socialLogin('github')">
            <svg viewBox="0 0 24 24" style="fill:#333">
              <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2 0 1.9 1.2 1.9 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8 0 3.2.9.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1 .9 2.2v3.3c0 .3.1.7.8.6A12 12 0 0 0 12 .3"></path>
            </svg>
            <span>GitHub</span>
          </div>
          <div class="social-btn" @click="socialLogin('qq')">
            <svg viewBox="0 0 24 24" style="fill:#12b7f5">
              <path d="M10.25 15.95c-2.34 0-4.25-2.5-4.25-5.55C6 7.32 7.8 5 10.2 5c2.38 0 4.25 2.38 4.25 5.2 0 3.1-1.91 5.75-4.2 5.75zm-1.02-5.4c-.4.14-.49.42-.36.57.14.14.42.14.56 0 .14-.14.36-1.19.14-1.35-.14-.14-.42-.07-.56.07-.14.22-.1 1.01.22.71zm3.51 0c.4.14.48.42.36.57-.14.14-.42.14-.56 0-.14-.14-.37-1.19-.15-1.35.14-.14.41-.07.56.07.13.22.09 1.01-.21.71zM19.7 15.74a15.5 15.5 0 0 0 1.05-5.52c0-3.73-3.39-6.96-8.31-7.1C7.6 2.95 4.3 6 4.3 9.88c0 2.33 1.39 4.34 3.33 5.47.2.1.3.25.25.4-.05.2-.2.25-.4.3-.24-.1-1.05 1.34-.85.55.2-.6.35-1.14.35-1.8-1.86-1.1-3-3.06-3-5.3 0-3.4 2.95-6.2 6.55-6.2 3.6 0 6.5 2.8 6.5 6.25 0 2.3-1.2 4.3-3 5.3 0 .65.2 1.25.4 1.8.15-.5-.6-.65-.8-.55-.2 0-.35-.05-.4-.25-.05-.2.05-.35.2-.4a6.1 6.1 0 0 0 3.4-5.5c0-1.6-.8-3.2-2.1-4.1.85.15 1.65.45 2.35.95a6.8 6.8 0 0 1 2.45 5.05c0 1.95-.7 3.8-2 5.4z"></path>
            </svg>
            <span>QQ</span>
          </div>
        </div>
        
        <!-- 注册按钮 -->
        <button class="btn-secondary" @click="gotoRegister">
          注册账号
        </button>
      </div>
      
      <!-- 登录页脚 -->
      <div class="login-footer">
        <p>登录即同意 <a href="#" class="footer-link">用户协议</a> 和 <a href="#" class="footer-link">隐私政策</a></p>
        <p>© 2024 豆包 京ICP备xxxxxxxx号</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useStore } from 'vuex'
import axios from 'axios'
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const store = useStore() 

// 登录模式（密码/验证码）
const loginMode = ref('password')

// 表单数据
const username = ref('')
const password = ref('')
const phone = ref('')
const smsCode = ref('')
const rememberMe = ref(false)

// 状态管理
const isLoggingIn = ref(false)
const errorMessage = ref('')
const smsCountdown = ref(0)

// 切换登录模式
const toggleLoginMode = () => {
  loginMode.value = loginMode.value === 'password' ? 'sms' : 'password'
  errorMessage.value = ''
}

// 获取短信验证码
const getSMSCode = () => {
  if (!phone.value || !/^1[3-9]\d{9}$/.test(phone.value)) {
    errorMessage.value = '请输入有效的手机号码'
    return
  }
  
  // 模拟发送短信验证码
  smsCountdown.value = 60
  const timer = setInterval(() => {
    smsCountdown.value--
    if (smsCountdown.value <= 0) {
      clearInterval(timer)
    }
  }, 1000)
  
  // 实际应用中应调用API
  console.log(`发送验证码到：${phone.value}`)
}

// 执行登录
const login = async () => {
  errorMessage.value = ''
  
  if (loginMode.value === 'password') {
    if (!username.value || !password.value) {
      errorMessage.value = '请填写用户名和密码'
      return
    }
  } else {
    if (!phone.value || !smsCode.value) {
      errorMessage.value = '请填写手机号和验证码'
      return
    }
  }
  
  isLoggingIn.value = true
  
  try {
     // 登录请求时不应该带 Authorization
    delete axios.defaults.headers.common['Authorization']
    const response = await axios.post('/auth/login', {
      username: username.value,
      password: password.value
    })

    const result = response.data

    if (result.code === 200) {
    console.log(result.data)

      store.dispatch('login', {
        id: result.data.id,
        username: result.data.username,
        isAdmin: result.data.id === 1
      })
      localStorage.setItem('token', result.data.token)
      localStorage.setItem('user', JSON.stringify(result.data))
      // 设置默认请求头
      axios.defaults.headers.common['Authorization'] = 'Bearer ' + result.data.token
      router.push('/quotes')
    } else {
      errorMessage.value = result.msg || '登录失败'
    }
  } catch (err) {
     console.error('登录错误详情:', err) // 打印具体错误
    errorMessage.value = '服务器异常，请稍后重试'
  } finally {
    isLoggingIn.value = false
  }
}

// 清除错误信息
const clearError = () => {
  errorMessage.value = ''
}

// 第三方登录
const socialLogin = (provider) => {
  console.log(`使用 ${provider} 登录`)
  // 实际应用中这里会根据不同平台调用不同的登录API
  alert(`正在使用${provider === 'wechat' ? '微信' : provider === 'github' ? 'GitHub' : 'QQ'}登录`)
}

// 跳转注册
const gotoRegister = () => {
  router.push('/register')
}
</script>

<style scoped>
.login-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 20px;
  background: linear-gradient(135deg, #f7f9fc 0%, #e6ecf0 100%);
}

.login-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  width: 100%;
  max-width: 400px;
  overflow: hidden;
  animation: slideIn 0.5s ease-out;
}

.login-header {
  padding: 28px 28px 24px;
  text-align: center;
  background: white;
  border-bottom: 1px solid #ebedf0;
}

.logo {
  color: #1e80ff;
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 8px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.logo-main {
  font-weight: 800;
}

.logo-dot {
  color: #515767;
  font-weight: 700;
}

.login-title {
  font-size: 20px;
  font-weight: 600;
  color: #1d2129;
  margin-bottom: 6px;
}

.login-subtitle {
  color: #86909c;
  font-size: 14px;
  margin-bottom: 10px;
}

.login-body {
  padding: 20px 28px;
}

.form-group {
  margin-bottom: 20px;
  position: relative;
}

.input-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: #86909c;
  width: 18px;
  height: 18px;
  fill: currentColor;
}

input {
  width: 100%;
  height: 48px;
  padding: 0 20px 0 40px;
  border: 1px solid #e4e6eb;
  border-radius: 4px;
  font-size: 16px;
  outline: none;
  transition: all 0.3s;
}

input:focus {
  border-color: #1e80ff;
  box-shadow: 0 0 0 2px rgba(30, 128, 255, 0.2);
}

.get-sms {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #1e80ff;
  font-size: 14px;
  cursor: pointer;
  padding: 0;
  font-weight: 500;
}

.get-sms:disabled {
  color: #c9cdd4;
  cursor: not-allowed;
}

.switch-mode {
  color: #1e80ff;
  font-size: 14px;
  margin-top: -10px;
  margin-bottom: 20px;
  text-align: right;
  cursor: pointer;
  transition: color 0.2s;
}

.switch-mode:hover {
  color: #1171ee;
}

.extra-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  font-size: 14px;
}

.remember-me {
  display: flex;
  align-items: center;
  color: #515767;
  cursor: pointer;
}

.remember-me input {
  width: auto;
  height: auto;
  margin-right: 8px;
}

.forgot-password {
  color: #1e80ff;
  text-decoration: none;
  transition: color 0.2s;
}

.forgot-password:hover {
  color: #1171ee;
}

.btn-primary {
  background: #1e80ff;
  color: white;
  border: none;
  border-radius: 4px;
  height: 48px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  width: 100%;
  transition: all 0.3s;
}

.btn-primary:hover {
  background: #1171ee;
}

.btn-primary:disabled {
  background: #a0c6ff;
  cursor: not-allowed;
}

.btn-secondary {
  background: white;
  color: #1e80ff;
  border: 1px solid #1e80ff;
  border-radius: 4px;
  height: 48px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  width: 100%;
  margin-top: 16px;
  transition: all 0.3s;
}

.btn-secondary:hover {
  background: #f0f8ff;
}

.login-footer {
  padding: 20px 28px 28px;
  text-align: center;
  color: #86909c;
  font-size: 14px;
  background: #fafbfc;
  border-top: 1px solid #ebedf0;
  line-height: 1.6;
}

.error-message {
  color: #f53f3f;
  font-size: 14px;
  margin-top: 8px;
  margin-bottom: 4px;
  display: flex;
  align-items: center;
}

.divider {
  display: flex;
  align-items: center;
  margin: 20px 0;
  color: #c9cdd4;
  font-size: 14px;
}

.divider::before,
.divider::after {
  content: "";
  flex: 1;
  border-bottom: 1px solid #e5e6eb;
}

.divider span {
  padding: 0 12px;
}

.social-login {
  display: flex;
  justify-content: center;
  gap: 24px;
  margin: 24px 0;
}

.social-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  width: 64px;
  color: #4e5969;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.social-btn:hover {
  color: #1e80ff;
}

.social-btn svg {
  width: 30px;
  height: 30px;
}

.social-btn span {
  white-space: nowrap;
}

.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 1s linear infinite;
  margin-right: 8px;
}

.footer-link {
  color: #1e80ff;
  text-decoration: none;
}

.footer-link:hover {
  text-decoration: underline;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 480px) {
  .login-container {
    padding: 0;
  }
  
  .login-card {
    border-radius: 0;
    height: 100vh;
    max-width: none;
  }
}
</style>