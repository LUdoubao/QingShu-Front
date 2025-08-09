<template>
  <div class="modal-overlay" @click.self="close" v-if="visible">
    <div 
      class="modal-dialog"
    >
      <!-- 弹窗头部 -->
      <div class="modal-header">
        <h3 class="modal-header__title">分享引文</h3>
        <button 
          class="modal-header__close"
          @click="close"
          aria-label="关闭"
        >
          <i class="iconfont icon-guanbi"></i>
        </button>
      </div>
      
      <!-- 加载状态 -->
      <div v-if="loading" class="modal-loading">
        <div class="modal-loading__spinner"></div>
        <p class="modal-loading__text">{{ loadingText }}</p>
      </div>
      
      <!-- 错误状态 -->
      <div v-else-if="error" class="modal-error">
        <div class="modal-error__icon">
          <i class="iconfont icon-cuowutishi"></i>
        </div>
        <h4 class="modal-error__title">操作失败</h4>
        <p class="modal-error__message">{{ errorMessage }}</p>
        <button 
          class="modal-error__retry"
          @click="resetState"
        >
          重试
        </button>
      </div>
      
      <!-- 表单状态 - 原创内容 -->
      <div v-else-if="quote.original && !shareLink">
        <div class="modal-body">
          <p class="modal-body__instruction">请选择分享方式</p>
          
          <!-- 权限选择 -->
          <div class="access-options">
            <div 
              class="access-option"
              :class="{ 'access-option--selected': accessControl === 'PUBLIC' }"
              @click="accessControl = 'PUBLIC'"
            >
              <div class="access-option__radio">
                <div 
                  class="access-option__indicator"
                  :class="{ 'access-option__indicator--selected': accessControl === 'PUBLIC' }"
                >
                  <i 
                    class="iconfont icon-dui"
                    v-if="accessControl === 'PUBLIC'"
                  ></i>
                </div>
              </div>
              <div class="access-option__content">
                <h4 class="access-option__title">公开分享</h4>
                <p class="access-option__description">任何人都可以通过链接访问此内容</p>
              </div>
            </div>
            
            <div 
              class="access-option"
              :class="{ 'access-option--selected': accessControl === 'PASSWORD' }"
              @click="accessControl = 'PASSWORD'"
            >
              <div class="access-option__radio">
                <div 
                  class="access-option__indicator"
                  :class="{ 'access-option__indicator--selected': accessControl === 'PASSWORD' }"
                >
                  <i 
                    class="iconfont icon-icon-check"
                    v-if="accessControl === 'PASSWORD'"
                  ></i>
                </div>
              </div>
              <div class="access-option__content">
                <h4 class="access-option__title">密码保护</h4>
                <p class="access-option__description">需要输入密码才能访问此内容</p>
                
                <div 
                  class="access-option__password"
                  v-if="accessControl === 'PASSWORD'"
                >
                  <label for="password" class="access-option__label">设置密码</label>
                  <input
                    type="password"
                    id="password"
                    v-model="password"
                    class="access-option__input"
                    placeholder="请输入密码"
                  >
                  <p 
                    class="access-option__error"
                    v-if="passwordError"
                  >
                    {{ passwordError }}
                  </p>
                </div>
              </div>
            </div>
            
            <div 
              class="access-option"
              :class="{ 'access-option--selected': accessControl === 'SPECIFIED' }"
              @click="accessControl = 'SPECIFIED'"
            >
              <div class="access-option__radio">
                <div 
                  class="access-option__indicator"
                  :class="{ 'access-option__indicator--selected': accessControl === 'SPECIFIED' }"
                >
                  <i 
                    class="iconfont icon-icon-check"
                    v-if="accessControl === 'SPECIFIED'"
                  ></i>
                </div>
              </div>
              <div class="access-option__content">
                <h4 class="access-option__title">指定用户</h4>
                <p class="access-option__description">仅指定用户可以访问此内容</p>
                
                <div 
                  class="access-option__users"
                  v-if="accessControl === 'SPECIFIED'"
                >
                  <label class="access-option__label">授权用户ID (用逗号分隔)</label>
                  <input
                    type="text"
                    v-model="authorizedUsers"
                    class="access-option__input"
                    placeholder="例如: 1001,1002,1003"
                  >
                  <p 
                    class="access-option__error"
                    v-if="usersError"
                  >
                    {{ usersError }}
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 有效期选择 - 仅原创内容显示 -->
          <div class="expiry-section">
            <label class="expiry-section__label">有效期</label>
            <select
              v-model="expireDays"
              class="expiry-section__select"
            >
              <option value="1">1天</option>
              <option value="7">7天</option>
              <option value="30">30天</option>
              <option value="90">90天</option>
              <option value="365">1年</option>
              <option value="0">永久有效</option>
            </select>
          </div>
        </div>
        
        <div class="modal-footer">
          <button
            class="modal-footer__cancel"
            @click="close"
          >
            取消
          </button>
          <button
            class="modal-footer__confirm"
            @click="generateShareLink"
          >
            生成分享链接
          </button>
        </div>
      </div>
      
      <!-- 表单状态 - 非原创内容 -->
      <div v-else-if="!quote.original && !shareLink">
        <div class="modal-body">
          <p class="modal-body__instruction">此内容将生成公开分享链接，默认永久有效</p>
          
          <!-- 移除非原创内容的有效期选择 -->
        </div>
        
        <div class="modal-footer">
          <button
            class="modal-footer__cancel"
            @click="close"
          >
            取消
          </button>
          <button
            class="modal-footer__confirm"
            @click="generateShareLink"
          >
            生成分享链接
          </button>
        </div>
      </div>
      
      <!-- 分享链接结果 -->
      <!-- 分享链接结果 -->
      <div v-else-if="shareLink" class="link-result">
        <div class="link-result__header">
          <div class="link-result__icon">
            <i class="iconfont icon-icon-check"></i>
          </div>
          <h4 class="link-result__title">分享链接已生成</h4>
          <p class="link-result__expiry" v-if="expireTime">
            链接有效期至: {{ formatDateTime(expireTime) }}
          </p>
          <p class="link-result__expiry" v-else-if="expireTime == null">
            链接永久有效
          </p>
          <!-- 非原创内容显示永久有效提示 -->
          <p class="link-result__expiry" v-else-if="!quote.original">
            链接永久有效
          </p>
        </div>
        
        <!-- 链接展示 -->
        <div class="link-display">
          <input
            type="text"
            :value="shareLink"
            readonly
            class="link-display__input"
          >
          <button
            class="link-display__copy"
            @click="copyToClipboard"
            :class="{ 'link-display__copy--copied': copied }"
          >
            <i class="iconfont" :class="copied ? 'icon-icon-check' : 'icon-fuzhi'"></i>
            <span>{{ copied ? '已复制' : '复制' }}</span>
          </button>
        </div>
        
        <!-- 分享选项 -->
        <div class="share-options">
          <p class="share-options__label">分享到</p>
          <div class="share-buttons">
            <button 
              class="share-button share-button--wechat"
              title="微信"
              @click="shareTo('wechat')"
            >
              <i class="iconfont icon-weixin"></i>
            </button>
            <button 
              class="share-button share-button--weibo"
              title="微博"
              @click="shareTo('weibo')"
            >
              <i class="iconfont icon-weibo"></i>
            </button>
            <button 
              class="share-button share-button--qq"
              title="QQ"
              @click="shareTo('qq')"
            >
              <i class="iconfont icon-QQ"></i>
            </button>
            <button 
              class="share-button share-button--link"
              title="链接"
              @click="openLink"
            >
              <i class="iconfont icon-link"></i>
            </button>
          </div>
        </div>
      </div>
  
      <!-- 链接结果页脚 - 核心修改点 -->
      <div v-if="shareLink" class="link-footer">
        <!-- 仅原创内容显示重新生成按钮 -->
        <button
          class="link-footer__regenerate"
          @click="resetState"
          v-if="quote.original"
        >
          重新生成
        </button>
        <button
          class="link-footer__done"
          @click="close"
          :style="{ width: quote.original ? '' : '100%' }"
        >
          完成
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import axios from '@/api'
import { showToast } from '@/utils/toast'
import { da } from 'element-plus/es/locales.mjs'

// 接收父组件参数
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  quote: {
    type: Object,
    required: true
  }
})

// 暴露事件
const emit = defineEmits(['close'])

// 状态管理
const loading = ref(false)
const loadingText = ref('加载中...')
const error = ref(false)
const errorMessage = ref('')
const shareLink = ref('')
const expireTime = ref(null)
const copied = ref(false)

// 分享设置
const accessControl = ref('PUBLIC')
const password = ref('')
const passwordError = ref('')
const authorizedUsers = ref('')
const usersError = ref('')
const expireDays = ref('7')
const linkId = ref(null) // 新增：存储当前分享链接ID，用于更新接口
const originalConfig = ref({ // 新增：存储原始配置，用于回显
  accessControl: 'PUBLIC',
  authorizedUsers: '',
  expireDays: '7'
})
// 关闭弹窗
const close = () => {
  emit('close')
}

// 重置状态 - 修改：原创内容回显原配置
const resetState = () => {
  if (!props.quote.original) return;

  loading.value = false
  loadingText.value = '加载中...'
  error.value = false
  errorMessage.value = ''
  shareLink.value = ''
  // 回显原始配置
  accessControl.value = originalConfig.value.accessControl
  authorizedUsers.value = originalConfig.value.authorizedUsers
  expireDays.value = originalConfig.value.expireDays
  password.value = '' // 密码不回显明文
  passwordError.value = ''
  usersError.value = ''
}

// 验证表单
const validateForm = () => {
  let isValid = true
  
  // 密码验证
  if (accessControl.value === 'PASSWORD') {
    if (!password.value || password.value.length < 6) {
      passwordError.value = '密码长度不能少于6位'
      isValid = false
    } else {
      passwordError.value = ''
    }
  }
  
  // 授权用户验证
  if (accessControl.value === 'SPECIFIED') {
    if (!authorizedUsers.value) {
      usersError.value = '请输入至少一个授权用户ID'
      isValid = false
    } else {
      const userIds = authorizedUsers.value.split(',').map(id => id.trim())
      if (userIds.some(id => !id)) {
        usersError.value = '用户ID格式不正确'
        isValid = false
      } else {
        usersError.value = ''
      }
    }
  }
  
  return isValid
}

// 计算过期时间 - 非原创内容返回null（永久有效）
const calculateExpireTime = () => {
  // 非原创内容默认永久有效，返回null
  if (!props.quote.original) {
    return null
  }
  
  // 原创内容根据选择计算有效期
  if (expireDays.value === '0') {
    return null
  }
  
  const now = new Date()
  now.setDate(now.getDate() + parseInt(expireDays.value))
  return now
}

// 生成分享链接
const generateShareLink = async () => {
  if (!validateForm()) {
    return
  }
  
  loading.value = true
  loadingText.value = '生成分享链接中...'
  error.value = false
  
  try {
    // 构建请求参数
    const dto = {
      quoteId: props.quote.id,
      shareType: props.quote.original ? 'ORIGINAL' : 'NON_ORIGINAL',
      accessControl: props.quote.original ? accessControl.value : 'PUBLIC',
      password: accessControl.value === 'PASSWORD' ? password.value : null,
      authorizedUserIds: accessControl.value === 'SPECIFIED' 
        ? authorizedUsers.value.split(',').map(id => id.trim()) 
        : null,
      // 非原创内容传递null，实现永久有效
      expireTime: calculateExpireTime()
    }
    
    let response;
    if (linkId.value) {
      // 调用更新接口
      response = await axios.post(`/share/update/${linkId.value}`, dto)
    } else {
      // 调用创建接口
      response = await axios.post('/share/links', dto)
      // 保存新创建的linkId
      linkId.value = response.data.data.id
    }
    
    if (response.data.code === 200) {
      shareLink.value = response.data.data.shareLink
      expireTime.value = response.data.data.expireTime
      
      // 更新原始配置缓存
      if (props.quote.original) {
        originalConfig.value = {
          accessControl: accessControl.value,
          authorizedUsers: authorizedUsers.value,
          expireDays: expireDays.value
        }
      }
    } else {
      throw new Error(response.data.message || (linkId.value ? '更新分享链接失败' : '生成分享链接失败'))
    }
  } catch (err) {
    error.value = true
    errorMessage.value = err.message || '生成分享链接时发生错误，请重试'
    console.error('生成分享链接失败:', err)
  } finally {
    loading.value = false
  }
}

// 查询已存在的分享链接
const fetchExistingShareLink = async () => {
  if (!props.visible || !props.quote?.id) return
  
  loading.value = true
  loadingText.value = '查询分享链接中...'
  error.value = false
  
  try {
    // 调用查询接口
    const response = await axios.get(`/share/link/${props.quote.id}`)
    
    if (response.data.code === 200 && response.data.data) {
      const data = response.data.data 
      // 如果存在分享链接，直接回显
      shareLink.value = response.data.data.shareUrl
      expireTime.value = response.data.data.expireTime
      linkId.value = response.data.data.id // 保存linkId用于更新
       // 原创内容保存原始配置用于回显
      if (props.quote.original) {
        data.accessControl = data.accessControl == 1 ? 'PUBLIC' : data.accessControl == 2 ? 'PASSWORD' : 'SPECIFIED'
        // 计算有效期天数
        const days = data.expireTime ? calculateExpireDays(data.expireTime) : '0'
        
        originalConfig.value = {
          accessControl: data.accessControl || 'PUBLIC',
          authorizedUsers: data.authorizedUserIds?.join(',') || '',
          expireDays: days
        }
        
        // 初始回显配置
        accessControl.value = originalConfig.value.accessControl
        authorizedUsers.value = originalConfig.value.authorizedUsers
        expireDays.value = originalConfig.value.expireDays
      }
    }
  } catch (err) {
    error.value = true
    errorMessage.value = err.message || '查询分享链接时发生错误，请重试'
    console.error('查询分享链接失败:', err)
  } finally {
    loading.value = false
  }
}
// 新增：根据过期时间计算天数，用于回显
const calculateExpireDays = (expireTimeStr) => {
  if (!expireTimeStr) return '0' // 永久有效
  
  const expireTime = new Date(expireTimeStr)
  const now = new Date()
  const days = Math.ceil((expireTime - now) / (1000 * 60 * 60 * 24))
  
  // 匹配预设的天数选项
  const validDays = ['1', '7', '30', '90', '365', '0']
  return validDays.includes(String(days)) ? String(days) : '7'
}
// 复制到剪贴板
const copyToClipboard = () => {
  if (!shareLink.value) return
  
  navigator.clipboard.writeText(shareLink.value)
    .then(() => {
      copied.value = true
      showToast('链接已复制到剪贴板')
      
      // 2秒后恢复按钮状态
      setTimeout(() => {
        copied.value = false
      }, 2000)
    })
    .catch(err => {
      console.error('复制失败:', err)
      showToast('复制失败，请手动复制')
    })
}

// 打开链接
const openLink = () => {
  if (shareLink.value) {
    window.open(shareLink.value, '_blank')
  }
}

// 分享到社交媒体
const shareTo = (platform) => {
  if (!shareLink.value) return
  
  let shareUrl = ''
  const title = '我发现了一段很棒的引文，快来看看吧！'
  
  switch (platform) {
    case 'weibo':
      shareUrl = `https://service.weibo.com/share/share.php?url=${encodeURIComponent(shareLink.value)}&title=${encodeURIComponent(title)}`
      break
    case 'qq':
      shareUrl = `https://connect.qq.com/widget/shareqq/index.html?url=${encodeURIComponent(shareLink.value)}&title=${encodeURIComponent(title)}`
      break
    case 'wechat':
      showToast('请在微信中打开链接分享')
      return
    default:
      return
  }
  
  window.open(shareUrl, '_blank', 'width=600,height=400')
}

// 格式化日期时间
const formatDateTime = (dateString) => {
  if (!dateString) return ''
  
  const options = { 
    year: 'numeric', 
    month: '2-digit', 
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }
  
  return new Date(dateString).toLocaleString('zh-CN', options).replace(/\//g, '-')
}

// 监听visible变化
watch(() => props.visible, (newVal) => {
  if (newVal) {
    // 当弹窗打开时查询已有分享链接
    fetchExistingShareLink()
  } else {
    // 当弹窗关闭时重置状态
    resetState()
  }
})

// 当组件挂载且visible为true时查询链接
onMounted(() => {
  if (props.visible) {
    fetchExistingShareLink()
  }
})
</script>

<!-- <style scoped>
/* 样式保持不变，省略... */
/* 覆盖层样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.4); /* 遮罩层 */
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

/* 对话框样式 */
.modal-dialog {
  background: #fff;
  padding: 24px;
  border-radius: 10px;
  width: 400px;
  max-width: 90%;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.2);
  position: relative;
}

/* 弹窗头部 */
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e5e7eb;
}

.modal-header__title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1f2937;
}

.modal-header__close {
  color: #9ca3af;
  background: none;
  border: none;
  cursor: pointer;
  transition: color 0.2s;
}

.modal-header__close:hover {
  color: #6b7280;
}

.modal-header__close .iconfont {
  font-size: 1.25rem;
}

/* 加载状态 */
.modal-loading {
  padding: 32px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.modal-loading__spinner {
  width: 48px;
  height: 48px;
  border: 4px solid #f3f4f6;
  border-top-color: #3b82f6;
  border-radius: 50%;
  margin-bottom: 16px;
  animation: spinner 1s linear infinite;
}

.modal-loading__text {
  color: #6b7280;
}

@keyframes spinner {
  to { transform: rotate(360deg); }
}

/* 错误状态 */
.modal-error {
  padding: 32px 0;
  text-align: center;
}

.modal-error__icon {
  width: 64px;
  height: 64px;
  background-color: #fef2f2;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
}

.modal-error__icon .iconfont {
  color: #ef4444;
  font-size: 2rem;
}

.modal-error__title {
  font-size: 1.125rem;
  font-weight: 500;
  color: #1f2937;
  margin-bottom: 8px;
}

.modal-error__message {
  color: #6b7280;
  margin-bottom: 24px;
}

.modal-error__retry {
  padding: 8px 16px;
  background-color: #3b82f6;
  color: white;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  transition: background-color 0.2s;
}

.modal-error__retry:hover {
  background-color: #2563eb;
}

/* 表单主体 */
.modal-body {
  margin-bottom: 16px;
}

.modal-body__instruction {
  color: #6b7280;
  margin-bottom: 24px;
}

/* 访问选项 */
.access-options {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
}

.access-option {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
}

.access-option--selected {
  border-color: #3b82f6;
  background-color: #eff6ff;
}

.access-option:hover:not(.access-option--selected) {
  border-color: #d1d5db;
  background-color: #f9fafb;
}

.access-option__radio {
  margin-top: 2px;
}

.access-option__indicator {
  width: 20px;
  height: 20px;
  border: 1px solid #d1d5db;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.access-option__indicator--selected {
  border-color: #3b82f6;
  background-color: #3b82f6;
  color: white;
}

.access-option__indicator .iconfont {
  font-size: 0.75rem;
}

.access-option__content {
  margin-left: 12px;
  flex: 1;
}

.access-option__title {
  font-size: 1rem;
  font-weight: 500;
  color: #1f2937;
}

.access-option__description {
  font-size: 0.875rem;
  color: #6b7280;
  margin-top: 4px;
}

.access-option__password,
.access-option__users {
  margin-top: 12px;
}

.access-option__label {
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
  margin-bottom: 4px;
}

.access-option__input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
}

.access-option__input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
}

.access-option__error {
  font-size: 0.75rem;
  color: #ef4444;
  margin-top: 4px;
}

/* 有效期设置 */
.expiry-section {
  margin-bottom: 24px;
}

.expiry-section__label {
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
  margin-bottom: 8px;
}

.expiry-section__select {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  background-color: white;
}

/* 页脚 */
.modal-footer {
  display: flex;
  justify-content: flex-end;
  padding-top: 16px;
  border-top: 1px solid #e5e7eb;
}

.modal-footer__cancel {
  padding: 8px 16px;
  background-color: #f3f4f6;
  color: #4b5563;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  transition: background-color 0.2s;
  margin-right: 12px;
}

.modal-footer__cancel:hover {
  background-color: #e5e7eb;
}

.modal-footer__confirm {
  padding: 8px 24px;
  background-color: #3b82f6;
  color: white;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  transition: background-color 0.2s;
}

.modal-footer__confirm:hover {
  background-color: #2563eb;
}

/* 链接结果 */
.link-result {
  padding-bottom: 16px;
}

.link-result__header {
  text-align: center;
  margin-bottom: 24px;
}

.link-result__icon {
  width: 64px;
  height: 64px;
  background-color: #f0fdf4;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
}

.link-result__icon .iconfont {
  color: #22c55e;
  font-size: 2rem;
}

.link-result__title {
  font-size: 1.125rem;
  font-weight: 500;
  color: #1f2937;
  margin-bottom: 8px;
}

.link-result__expiry {
  color: #6b7280;
}

/* 链接显示 */
.link-display {
  display: flex;
  margin-bottom: 24px;
}

.link-display__input {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px 0 0 8px;
  background-color: #f9fafb;
  font-size: 0.875rem;
}

.link-display__copy {
  padding: 0 16px;
  background-color: #3b82f6;
  color: white;
  border: none;
  border-radius: 0 8px 8px 0;
  cursor: pointer;
  transition: background-color 0.2s;
  display: flex;
  align-items: center;
}

.link-display__copy:hover {
  background-color: #2563eb;
}

.link-display__copy--copied {
  background-color: #22c55e;
}

.link-display__copy--copied:hover {
  background-color: #16a34a;
}

/* 分享选项 */
.share-options {
  margin-top: 16px;
}

.share-options__label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
  margin-bottom: 12px;
}

.share-buttons {
  display: flex;
  gap: 16px;
}

.share-button {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.25rem;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
}

.share-button:hover {
  transform: scale(1.05);
  opacity: 0.9;
}

.share-button--wechat {
  background-color: #07C160;
}

.share-button--weibo {
  background-color: #E6162D;
}

.share-button--qq {
  background-color: #12B7F5;
}

.share-button--link {
  background-color: #0078D7;
}

/* 链接结果页脚 */
.link-footer {
  display: flex;
  justify-content: space-between;
  padding-top: 16px;
  border-top: 1px solid #e5e7eb;
}

.link-footer__regenerate {
  padding: 8px 16px;
  background-color: #f3f4f6;
  color: #4b5563;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  transition: background-color 0.2s;
}

.link-footer__regenerate:hover {
  background-color: #e5e7eb;
}

.link-footer__done {
  padding: 8px 24px;
  background-color: #3b82f6;
  color: white;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  transition: background-color 0.2s;
}

.link-footer__done:hover {
  background-color: #2563eb;
}

/* 动画效果 */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.access-option__password,
.access-option__users {
  animation: fadeIn 0.3s ease forwards;
}

/* 响应式设计 */
@media (max-width: 640px) {
  .modal-dialog {
    padding: 16px;
    width: 95%;
  }
  
  .modal-footer,
  .link-footer {
    flex-direction: column;
    gap: 12px;
  }
  
  .modal-footer__cancel,
  .modal-footer__confirm,
  .link-footer__regenerate,
  .link-footer__done {
    width: 100%;
    margin: 4px 0;
    text-align: center;
  }
  
  .share-buttons {
    justify-content: center;
  }
}
</style> -->
<style scoped>
/* 优化后的样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
  backdrop-filter: blur(2px);
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.modal-dialog {
  background: #fff;
  padding: 28px;
  border-radius: 12px;
  width: 450px;
  max-width: 90%;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
  position: relative;
  transform: translateY(0);
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

/* 弹窗头部 */
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.modal-header__title {
  font-size: 1.3rem;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0;
}

.modal-header__close {
  color: #888;
  background: none;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-header__close:hover {
  color: #333;
  background-color: #f5f5f5;
}

.modal-header__close .iconfont {
  font-size: 1.1rem;
}

/* 加载状态 */
.modal-loading {
  padding: 40px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.modal-loading__spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #f0f0f0;
  border-top-color: #4285f4;
  border-radius: 50%;
  margin-bottom: 18px;
  animation: spinner 1s linear infinite;
}

@keyframes spinner {
  to { transform: rotate(360deg); }
}

.modal-loading__text {
  color: #666;
  font-size: 0.95rem;
}

/* 错误状态 */
.modal-error {
  padding: 40px 0;
  text-align: center;
}

.modal-error__icon {
  width: 60px;
  height: 60px;
  background-color: #fff5f5;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 18px;
}

.modal-error__icon .iconfont {
  color: #ff4d4f;
  font-size: 1.8rem;
}

.modal-error__title {
  font-size: 1.1rem;
  font-weight: 500;
  color: #1a1a1a;
  margin-bottom: 8px;
}

.modal-error__message {
  color: #666;
  margin-bottom: 24px;
  font-size: 0.95rem;
  line-height: 1.5;
}

.modal-error__retry {
  padding: 9px 20px;
  background-color: #4285f4;
  color: white;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  transition: background-color 0.2s;
  font-size: 0.9rem;
  font-weight: 500;
}

.modal-error__retry:hover {
  background-color: #3367d6;
}

/* 表单主体 */
.modal-body {
  margin-bottom: 20px;
}

.modal-body__instruction {
  color: #666;
  margin-bottom: 24px;
  font-size: 0.95rem;
  line-height: 1.5;
}

/* 访问选项 */
.access-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 28px;
}

.access-option {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  position: relative;
  overflow: hidden;
}

.access-option--selected {
  border-color: #4285f4;
  background-color: #f8fbff;
}

.access-option:hover:not(.access-option--selected) {
  border-color: #d0d0d0;
  background-color: #fafafa;
}

.access-option__radio {
  margin-top: 2px;
}

.access-option__indicator {
  width: 20px;
  height: 20px;
  border: 1.5px solid #b0b0b0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.access-option__indicator--selected {
  border-color: #4285f4;
  background-color: #4285f4;
  color: white;
}

.access-option__indicator .iconfont {
  font-size: 0.75rem;
}

.access-option__content {
  margin-left: 14px;
  flex: 1;
}

.access-option__title {
  font-size: 1rem;
  font-weight: 500;
  color: #1a1a1a;
  margin: 0 0 4px 0;
}

.access-option__description {
  font-size: 0.85rem;
  color: #666;
  margin: 0;
  line-height: 1.4;
}

.access-option__password,
.access-option__users {
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px dashed #f0f0f0;
  animation: fadeIn 0.3s ease forwards;
}

.access-option__label {
  display: block;
  font-size: 0.85rem;
  font-weight: 500;
  color: #333;
  margin-bottom: 6px;
}

.access-option__input {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #d0d0d0;
  border-radius: 6px;
  font-size: 0.9rem;
  transition: all 0.2s;
}

.access-option__input:focus {
  outline: none;
  border-color: #4285f4;
  box-shadow: 0 0 0 3px rgba(66, 133, 244, 0.15);
}

.access-option__error {
  font-size: 0.8rem;
  color: #ff4d4f;
  margin-top: 4px;
  min-height: 1.2rem;
}

/* 有效期设置 */
.expiry-section {
  margin-bottom: 28px;
}

.expiry-section__label {
  display: block;
  font-size: 0.85rem;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
}

.expiry-section__select {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #d0d0d0;
  border-radius: 6px;
  font-size: 0.9rem;
  background-color: white;
  transition: all 0.2s;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 14px center;
}

.expiry-section__select:focus {
  outline: none;
  border-color: #4285f4;
  box-shadow: 0 0 0 3px rgba(66, 133, 244, 0.15);
}

/* 页脚按钮 */
.modal-footer,
.link-footer {
  display: flex;
  justify-content: flex-end;
  padding-top: 18px;
  border-top: 1px solid #f0f0f0;
}

.modal-footer__cancel,
.link-footer__regenerate {
  padding: 9px 20px;
  background-color: #f5f5f5;
  color: #333;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
  margin-right: 10px;
  font-size: 0.9rem;
  font-weight: 500;
}

.modal-footer__cancel:hover,
.link-footer__regenerate:hover {
  background-color: #e8e8e8;
}

.modal-footer__confirm,
.link-footer__done {
  padding: 9px 24px;
  background-color: #4285f4;
  color: white;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.9rem;
  font-weight: 500;
}

.modal-footer__confirm:hover,
.link-footer__done:hover {
  background-color: #3367d6;
  transform: translateY(-1px);
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

/* 链接结果 */
.link-result {
  padding-bottom: 20px;
}

.link-result__header {
  text-align: center;
  margin-bottom: 28px;
  padding: 10px 0;
}

.link-result__icon {
  width: 64px;
  height: 64px;
  background-color: #f0fff4;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 18px;
}

.link-result__icon .iconfont {
  color: #10b981;
  font-size: 2rem;
}

.link-result__title {
  font-size: 1.1rem;
  font-weight: 500;
  color: #1a1a1a;
  margin-bottom: 10px;
}

.link-result__expiry {
  color: #666;
  font-size: 0.9rem;
  margin: 0;
}

/* 链接显示 */
.link-display {
  display: flex;
  margin-bottom: 28px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  transition: border-color 0.2s;
}

.link-display:hover {
  border-color: #d0d0d0;
}

.link-display__input {
  flex: 1;
  padding: 12px 16px;
  background-color: #fafafa;
  font-size: 0.9rem;
  border: none;
  color: #333;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.link-display__copy {
  padding: 0 18px;
  background-color: #4285f4;
  color: white;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  font-size: 0.9rem;
  font-weight: 500;
}

.link-display__copy:hover {
  background-color: #3367d6;
}

.link-display__copy--copied {
  background-color: #10b981;
}

.link-display__copy--copied:hover {
  background-color: #059669;
}

.link-display__copy i {
  margin-right: 6px;
  font-size: 1rem;
}

/* 分享选项 */
.share-options {
  margin-top: 20px;
}

.share-options__label {
  font-size: 0.85rem;
  font-weight: 500;
  color: #333;
  margin-bottom: 14px;
}

.share-buttons {
  display: flex;
  gap: 16px;
  justify-content: center;
}

.share-button {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.1rem;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

.share-button:hover {
  transform: translateY(-2px) scale(1.05);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.share-button--wechat {
  background-color: #07c160;
}

.share-button--weibo {
  background-color: #e6162d;
}

.share-button--qq {
  background-color: #12b7f5;
}

.share-button--link {
  background-color: #0078d7;
}

/* 响应式设计 */
@media (max-width: 640px) {
  .modal-dialog {
    padding: 20px 16px;
  }
  
  .modal-header {
    margin-bottom: 20px;
    padding-bottom: 12px;
  }
  
  .modal-header__title {
    font-size: 1.2rem;
  }
  
  .modal-footer,
  .link-footer {
    flex-direction: column;
    gap: 10px;
  }
  
  .modal-footer__cancel,
  .modal-footer__confirm,
  .link-footer__regenerate,
  .link-footer__done {
    width: 100%;
    margin: 0;
    padding: 10px;
    text-align: center;
  }
  
  .access-option {
    padding: 14px;
  }
  
  .share-buttons {
    gap: 12px;
  }
  
  .share-button {
    width: 40px;
    height: 40px;
    font-size: 1rem;
  }
}
</style>