<template>
  <form class="email-form" @submit.prevent="handleSubmit">
    <div class="form-group">
      <label for="currentEmail">当前邮箱</label>
      <input 
        id="currentEmail"
        type="email"
        :value="email"
        disabled
      >
    </div>
    
    <div class="form-group">
      <label for="newEmail">新邮箱地址</label>
      <input 
        id="newEmail"
        v-model="newEmail"
        type="email"
        placeholder="输入新邮箱地址"
        required
        @input="debouncedCheckEmail"
      >
      <div v-if="emailError" class="error-message">{{ emailError }}</div>
    </div>
    
    <div class="form-group">
      <label for="verifyCode">验证码</label>
      <div class="verify-code-input">
        <input 
          id="verifyCode"
          v-model="verifyCode"
          type="text"
          placeholder="输入验证码"
          required
        >
        <button 
          type="button"
          class="send-code-btn"
          :disabled="isCountingDown || !isEmailValid"
          @click="sendVerifyCode"
        >
          {{ countdown > 0 ? `${countdown}s后重新获取` : '获取验证码' }}
        </button>
      </div>
    </div>
    
    <div class="form-actions">
      <button 
        type="submit" 
        class="submit-btn"
        :disabled="!isFormValid"
      >
        确认修改
      </button>
      <button type="button" class="cancel-btn" @click="$emit('cancel')">取消</button>
    </div>
  </form>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import axios from '@/api'
import { debounce } from 'lodash-es'

const props = defineProps({
  email: String
})

const emit = defineEmits(['submit', 'cancel'])

// 表单数据
const newEmail = ref('')
const verifyCode = ref('')

// 状态管理
const countdown = ref(0)
const isCountingDown = ref(false)
const emailError = ref('')
const isCheckingEmail = ref(false)

// 检查邮箱是否可用
const checkEmail = async () => {
  if (!newEmail.value || newEmail.value === props.email) {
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

// 防抖函数
const debouncedCheckEmail = debounce(checkEmail, 500)

// 验证邮箱格式
const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

// 计算属性
const isEmailValid = computed(() => {
  return newEmail.value && 
         newEmail.value !== props.email && 
         !emailError.value && 
         validateEmail(newEmail.value)
})

const isFormValid = computed(() => {
  return isEmailValid.value && verifyCode.value
})

// 发送验证码
const sendVerifyCode = async () => {
  if (!isEmailValid.value) return
  
  try {
    const response = await axios.post(`/user/send-email-verify-code?email=${encodeURIComponent(newEmail.value)}`)
    
    if (response.data.code === 200) {
      startCountdown()
    }
  } catch (error) {
    console.error('发送验证码失败:', error)
    alert(error.response?.data?.message || '发送验证码失败')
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

// 提交表单
const handleSubmit = async () => {
  if (!isFormValid.value) return
  
  try {
    const response = await axios.post('/user/update-email', {
      email: newEmail.value,
      code: verifyCode.value
    })
    
    if (response.data.code === 200) {
      emit('submit', newEmail.value)
    }
  } catch (error) {
    console.error('修改邮箱失败:', error)
    alert(error.response?.data?.message || '修改邮箱失败')
  }
}

// 监听邮箱变化
watch(newEmail, (newVal) => {
  if (newVal === props.email) {
    emailError.value = '新邮箱不能与当前邮箱相同'
  }
})
</script>

<style scoped>
.email-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 14px;
  color: #666;
}

.form-group input {
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.form-group input:disabled {
  background: #f5f5f5;
}

.error-message {
  color: #f53f3f;
  font-size: 12px;
  margin-top: 4px;
}

.verify-code-input {
  display: flex;
  gap: 8px;
}

.verify-code-input input {
  flex: 1;
}

.send-code-btn {
  background: #f0f8ff;
  color: #1e80ff;
  border: 1px solid #1e80ff;
  border-radius: 4px;
  padding: 0 12px;
  font-size: 14px;
  cursor: pointer;
  white-space: nowrap;
}

.send-code-btn:hover {
  background: #e6f7ff;
}

.send-code-btn:disabled {
  background: #f5f5f5;
  color: #999;
  border-color: #ddd;
  cursor: not-allowed;
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 16px;
}

.submit-btn {
  background: #1e80ff;
  color: white;
  border: none;
  padding: 10px 16px;
  border-radius: 4px;
  cursor: pointer;
  flex: 1;
}

.submit-btn:hover {
  background: #1171ee;
}

.submit-btn:disabled {
  background: #a0c6ff;
  cursor: not-allowed;
}

.cancel-btn {
  background: white;
  color: #666;
  border: 1px solid #ddd;
  padding: 10px 16px;
  border-radius: 4px;
  cursor: pointer;
  flex: 1;
}

.cancel-btn:hover {
  background: #f5f5f5;
}
</style>