<template>
  <div class="login-container">
    <div class="login-card">
      <!-- 登录卡片头部 -->
      <div class="login-header">
        <p class="login-subtitle">欢迎来到豆包社区！</p>
      </div>
      
      <!-- 登录表单主体 -->
      <div class="login-body">
        <!-- 密码登录表单 -->
        <div v-if="loginMode === 'password'" class="form-wrapper">
          <div class="form-group">
            <svg class="input-icon" viewBox="0 0 24 24">
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"></path>
            </svg>
            <input 
              v-model="username" 
              type="text" 
              placeholder="请输入手机号或邮箱" 
              @focus="clearError"
              class="input-field"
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
              class="input-field"
            >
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
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"></path>
            </svg>
            {{ errorMessage }}
          </p>
        </transition>
        
        <!-- 注册按钮 -->
        <button class="btn-secondary" @click="gotoRegister">
          注册账号
        </button>
      </div>
      
      <!-- 登录页脚 -->
    </div>
    
    <!-- 背景装饰元素 -->
    <div class="decorator decorator-1"></div>
    <div class="decorator decorator-2"></div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import axios from 'axios'

const router = useRouter()
const store = useStore()

// 登录模式（密码/验证码）
const loginMode = ref('password')

// 表单数据
const username = ref('')
const password = ref('')

// 状态管理
const isLoggingIn = ref(false)
const errorMessage = ref('')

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
      store.dispatch('login', {
        id: result.data.id,
        username: result.data.username,
        isAdmin: result.data.id === 1,
        nickname: result.data.nickname,
        email: result.data.email,
        avatar: result.data.avatarUrl
      })
      localStorage.setItem('token', result.data.token)
      localStorage.setItem('user', JSON.stringify(result.data))
      
      axios.defaults.headers.common['Authorization'] = 'Bearer ' + result.data.token
      axios.defaults.headers.common['X-User-Id'] = result.data.id
      axios.defaults.headers.common['X-User-Role'] = result.data.role
      
      router.push('/quotes')
    } else {
      errorMessage.value = result.msg || '登录失败'
    }
  } catch (err) {
    console.error('登录错误详情:', err)
    if(err.response.data.errorCode !== "" && err.response.data.errorCode) {
      errorMessage.value = err.response.data.message
    }
    else {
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
  router.push('/register')
}
</script>

<style scoped>
/* 基础样式 */
:root {
  --primary-color: #1e80ff;
  --primary-hover: #1171ee;
  --error-color: #f53f3f;
  --text-primary: #1d2129;
  --text-secondary: #4e5969;
  --text-tertiary: #86909c;
  --border-color: #e4e6eb;
  --bg-color: #f7f9fc;
  --card-bg: #ffffff;
  --shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  --transition: all 0.3s ease;
}

/* 重置默认边距和滚动条 */
html, body {
  margin: 0;
  padding: 0;
  overflow: hidden;
  height: 100%;
}

/* 布局样式 */
.login-container {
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

.login-card {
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

/* 头部样式 */
.login-header {
  padding: 28px 32px 20px;
  text-align: center;
  background: var(--card-bg);
  border-bottom: 1px solid var(--border-color);
}

.logo {
  color: var(--primary-color);
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
  letter-spacing: -1px;
}

.logo-main {
  font-weight: 800;
}

.login-subtitle {
  color: var(--text-tertiary);
  font-size: 30px;
  margin-bottom: 0;
}

/* 表单主体 */
.login-body {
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

/* 按钮样式 */
.btn-primary {
  background: var(--primary-color);
  color: blue;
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

.btn-secondary {
  background: white;
  color: var(--primary-color);
  border: 1px solid var(--primary-color);
  border-radius: 8px;
  height: 48px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  width: 100%;
  margin-top: 16px;
  transition: var(--transition);
}

.btn-secondary:hover {
  background: #f0f8ff;
  transform: translateY(-1px);
}

.btn-secondary:active {
  transform: translateY(0);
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

/* 页脚样式 */
.login-footer {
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
  html, body {
    overflow: auto;
  }
  
  .login-container {
    padding: 0;
    background: var(--card-bg);
    min-height: 100%;
    display: block;
  }
  
  .login-card {
    border-radius: 0;
    min-height: 100vh;
    max-width: none;
    box-shadow: none;
    display: flex;
    flex-direction: column;
  }
  
  .login-header {
    padding-top: 40px;
    flex-shrink: 0;
  }
  
  .login-body {
    padding: 24px;
    flex-grow: 1;
  }
  
  .login-footer {
    flex-shrink: 0;
  }
  
  .decorator {
    display: none;
  }
  
  .input-field {
    height: 44px;
    font-size: 14px;
  }
  
  .btn-primary,
  .btn-secondary {
    height: 44px;
    font-size: 15px;
  }
}
</style>