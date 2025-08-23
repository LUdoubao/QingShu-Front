<template>
  <div 
    class="modal-overlay fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" 
    @click.self="close" 
    v-if="visible"
  >
    <div 
      class="modal-dialog bg-white rounded-xl shadow-lg w-full max-w-md mx-4 p-6 animate-slide-up"
    >
      <!-- 弹窗头部 -->
      <div class="modal-header flex justify-between items-center mb-6 pb-4 border-b border-amber-100">
        <h3 class="modal-header__title text-xl font-semibold text-gray-800">分享引文</h3>
        <button 
          class="modal-header__close w-9 h-9 rounded-full flex items-center justify-center text-gray-500 hover:bg-amber-50 transition-colors"
          @click="close"
          aria-label="关闭"
        >
          <i class="iconfont icon-guanbi"></i>
        </button>
      </div>
      
      <!-- 加载状态 -->
      <div v-if="loading" class="modal-loading py-10 flex flex-col items-center justify-center">
        <div class="modal-loading__spinner w-10 h-10 border-4 border-amber-100 border-t-amber-500 rounded-full animate-spin mb-4"></div>
        <p class="modal-loading__text text-gray-600">{{ loadingText }}</p>
      </div>
      
      <!-- 错误状态 -->
      <div v-else-if="error" class="modal-error py-10 text-center">
        <div class="modal-error__icon w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <i class="iconfont icon-cuowutishi text-2xl text-red-500"></i>
        </div>
        <h4 class="modal-error__title text-lg font-medium text-gray-800 mb-2">操作失败</h4>
        <p class="modal-error__message text-gray-600 mb-6">{{ errorMessage }}</p>
        <button 
          class="modal-error__retry px-5 py-2 bg-amber-100 text-amber-800 rounded-md hover:bg-amber-200 transition-colors"
          @click="resetState"
        >
          重试
        </button>
      </div>
      
      <!-- 表单状态 - 原创内容 -->
      <div v-else-if="quote.original && !shareLink">
        <div class="modal-body mb-4">
          <p class="modal-body__instruction text-gray-600 mb-6">请选择分享方式</p>
          
          <!-- 权限选择 -->
          <div class="access-options space-y-3 mb-6">
            <div 
              class="access-option border rounded-lg p-4 cursor-pointer transition-all"
              :class="{ 'border-amber-500 bg-amber-50': accessControl === 'PUBLIC' }"
              @click="accessControl = 'PUBLIC'"
            >
              <div class="access-option__radio">
                <div 
                  class="access-option__indicator w-5 h-5 rounded-full border flex items-center justify-center transition-all"
                  :class="{ 'border-amber-500 bg-amber-500 text-white': accessControl === 'PUBLIC' }"
                >
                  <i 
                    class="iconfont icon-icon-check text-xs"
                    v-if="accessControl === 'PUBLIC'"
                  ></i>
                </div>
              </div>
              <div class="access-option__content ml-3">
                <h4 class="access-option__title font-medium text-gray-800">公开分享</h4>
                <p class="access-option__description text-sm text-gray-600">任何人都可以通过链接访问此内容</p>
              </div>
            </div>
            
            <div 
              class="access-option border rounded-lg p-4 cursor-pointer transition-all"
              :class="{ 'border-amber-500 bg-amber-50': accessControl === 'PASSWORD' }"
              @click="accessControl = 'PASSWORD'"
            >
              <div class="access-option__radio">
                <div 
                  class="access-option__indicator w-5 h-5 rounded-full border flex items-center justify-center transition-all"
                  :class="{ 'border-amber-500 bg-amber-500 text-white': accessControl === 'PASSWORD' }"
                >
                  <i 
                    class="iconfont icon-icon-check text-xs"
                    v-if="accessControl === 'PASSWORD'"
                  ></i>
                </div>
              </div>
              <div class="access-option__content ml-3">
                <h4 class="access-option__title font-medium text-gray-800">密码保护</h4>
                <p class="access-option__description text-sm text-gray-600">需要输入密码才能访问此内容</p>
                
                <div 
                  class="access-option__password pt-4 mt-4 border-t border-amber-100 animate-fade-in"
                  v-if="accessControl === 'PASSWORD'"
                >
                  <label for="password" class="access-option__label block text-sm font-medium text-gray-700 mb-2">设置密码</label>
                  <input
                    type="password"
                    id="password"
                    v-model="password"
                    class="access-option__input w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-500"
                    placeholder="请输入密码"
                  >
                  <p 
                    class="access-option__error text-xs text-red-500 mt-1"
                    v-if="passwordError"
                  >
                    {{ passwordError }}
                  </p>
                </div>
              </div>
            </div>
            
            <div 
              class="access-option border rounded-lg p-4 cursor-pointer transition-all"
              :class="{ 'border-amber-500 bg-amber-50': accessControl === 'SPECIFIED' }"
              @click="accessControl = 'SPECIFIED'"
            >
              <div class="access-option__radio">
                <div 
                  class="access-option__indicator w-5 h-5 rounded-full border flex items-center justify-center transition-all"
                  :class="{ 'border-amber-500 bg-amber-500 text-white': accessControl === 'SPECIFIED' }"
                >
                  <i 
                    class="iconfont icon-icon-check text-xs"
                    v-if="accessControl === 'SPECIFIED'"
                  ></i>
                </div>
              </div>
              <div class="access-option__content ml-3">
                <h4 class="access-option__title font-medium text-gray-800">指定用户</h4>
                <p class="access-option__description text-sm text-gray-600">仅指定用户可以访问此内容</p>
                
                <div 
                  class="access-option__users pt-4 mt-4 border-t border-amber-100 animate-fade-in"
                  v-if="accessControl === 'SPECIFIED'"
                >
                  <label class="access-option__label block text-sm font-medium text-gray-700 mb-2">授权用户ID (用逗号分隔)</label>
                  <input
                    type="text"
                    v-model="authorizedUsers"
                    class="access-option__input w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-500"
                    placeholder="例如: 1001,1002,1003"
                  >
                  <p 
                    class="access-option__error text-xs text-red-500 mt-1"
                    v-if="usersError"
                  >
                    {{ usersError }}
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 有效期选择 - 仅原创内容显示 -->
          <div class="expiry-section mb-6">
            <label class="expiry-section__label block text-sm font-medium text-gray-700 mb-2">有效期</label>
            <select
              v-model="expireDays"
              class="expiry-section__select w-full px-3 py-2 border border-gray-300 rounded-md bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-500 bg-[url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23666%22 stroke-width=%222%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpolyline points=%226 9 12 15 18 9%22%3E%3C/polyline%3E%3C/svg%3E')] bg-no-repeat bg-right-[12px] bg-center"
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
        
        <div class="modal-footer flex justify-end pt-4 border-t border-amber-100">
          <button
            class="modal-footer__cancel px-5 py-2 bg-gray-100 text-gray-800 rounded-md hover:bg-gray-200 transition-colors mr-3"
            @click="close"
          >
            取消
          </button>
          <button
            class="modal-footer__confirm px-5 py-2 bg-amber-500 text-white rounded-md hover:bg-amber-600 transition-colors"
            @click="generateShareLink"
          >
            生成分享链接
          </button>
        </div>
      </div>
      
      <!-- 表单状态 - 非原创内容 -->
      <div v-else-if="!quote.original && !shareLink">
        <div class="modal-body mb-4">
          <p class="modal-body__instruction text-gray-600 mb-6">此内容将生成公开分享链接，默认永久有效</p>
        </div>
        
        <div class="modal-footer flex justify-end pt-4 border-t border-amber-100">
          <button
            class="modal-footer__cancel px-5 py-2 bg-gray-100 text-gray-800 rounded-md hover:bg-gray-200 transition-colors mr-3"
            @click="close"
          >
            取消
          </button>
          <button
            class="modal-footer__confirm px-5 py-2 bg-amber-500 text-white rounded-md hover:bg-amber-600 transition-colors"
            @click="generateShareLink"
          >
            生成分享链接
          </button>
        </div>
      </div>
      
      <!-- 分享链接结果 -->
      <div v-else-if="shareLink" class="link-result pb-4">
        <div class="link-result__header text-center mb-6">
          <div class="link-result__icon w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <i class="iconfont icon-icon-check text-2xl text-green-500"></i>
          </div>
          <h4 class="link-result__title text-lg font-medium text-gray-800 mb-2">分享链接已生成</h4>
          <p class="link-result__expiry text-gray-600 text-sm" v-if="expireTime">
            链接有效期至: {{ formatDateTime(expireTime) }}
          </p>
          <p class="link-result__expiry text-gray-600 text-sm" v-else-if="expireTime == null">
            链接永久有效
          </p>
          <!-- 非原创内容显示永久有效提示 -->
          <p class="link-result__expiry text-gray-600 text-sm" v-else-if="!quote.original">
            链接永久有效
          </p>
        </div>
        
        <!-- 链接展示 -->
        <div class="link-display flex mb-6 border border-amber-100 rounded-lg overflow-hidden">
          <input
            type="text"
            :value="shareLink"
            readonly
            class="link-display__input flex-1 px-4 py-3 bg-amber-50 text-gray-800 text-sm truncate"
          >
          <button
            class="link-display__copy px-4 flex items-center gap-2 text-white transition-colors"
            :class="{ 'bg-green-500 hover:bg-green-600': copied, 'bg-amber-500 hover:bg-amber-600': !copied }"
            @click="copyToClipboard"
          >
            <i class="iconfont" :class="copied ? 'icon-icon-check' : 'icon-fuzhi'"></i>
            <span>{{ copied ? '已复制' : '复制' }}</span>
          </button>
        </div>  
        
        <!-- 分享选项 -->
        <div class="share-options mt-6">
          <p class="text-sm font-medium text-gray-700 mb-4">分享到</p>
          <div class="flex justify-center space-x-4">
            <!-- 微信分享 -->
            <button 
              class="w-12 h-12 rounded-full flex items-center justify-center text-white bg-green-500 shadow hover:bg-green-600 hover:scale-105 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-green-300"
              title="微信"
              @click="shareTo('wechat')"
            >
              <i class="iconfont icon-weixin text-xl"></i>
            </button>
            
            <!-- 微博分享 -->
            <button 
              class="w-12 h-12 rounded-full flex items-center justify-center text-white bg-red-500 shadow hover:bg-red-600 hover:scale-105 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-300"
              title="微博"
              @click="shareTo('weibo')"
            >
              <i class="iconfont icon-weibo text-xl"></i>
            </button>
            
            <!-- QQ分享 -->
            <button 
              class="w-12 h-12 rounded-full flex items-center justify-center text-white bg-blue-400 shadow hover:bg-blue-500 hover:scale-105 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-300"
              title="QQ"
              @click="shareTo('qq')"
            >
              <i class="iconfont icon-QQ text-xl"></i>
            </button>
            
            <!-- 复制链接 -->
            <button 
              class="w-12 h-12 rounded-full flex items-center justify-center text-white bg-blue-600 shadow hover:bg-blue-700 hover:scale-105 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400"
              title="复制链接"
              @click="openLink"
            >
              <i class="iconfont icon-link text-xl"></i>
            </button>
          </div>
        </div>
    
      </div>
  
      <!-- 链接结果页脚 -->
      <div v-if="shareLink" class="link-footer flex justify-between pt-4 border-t border-amber-100">
        <!-- 仅原创内容显示重新生成按钮 -->
        <button
          class="link-footer__regenerate px-5 py-2 bg-gray-100 text-gray-800 rounded-md hover:bg-gray-200 transition-colors"
          @click="resetState"
          v-if="quote.original"
        >
          重新生成
        </button>
        <button
          class="link-footer__done px-5 py-2 bg-amber-500 text-white rounded-md hover:bg-amber-600 transition-colors"
          @click="close"
          :class="{ 'w-full': !quote.original }"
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
import { da, id } from 'element-plus/es/locales.mjs'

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
const platform = ref('')

// 分享设置
const accessControl = ref('PUBLIC')
const password = ref('')
const passwordError = ref('')
const authorizedUsers = ref('')
const usersError = ref('')
const expireDays = ref('7')
const linkId = ref(null) // 存储当前分享链接ID，用于更新接口
const originalConfig = ref({ // 存储原始配置，用于回显
  accessControl: 'PUBLIC',
  authorizedUsers: '',
  expireDays: '7'
})

// 关闭弹窗
const close = () => {
  emit('close')
}

// 重置状态 - 原创内容回显原配置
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
          authorizedUsers: JSON.parse(data.authorizedUsers).join(',') || '',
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

// 根据过期时间计算天数，用于回显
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
const shareTo = (platformName) => {
  if (!shareLink.value) return;
  
  platform.value = platformName;
  
  let shareUrl = ''
  const title = '我发现了一段很棒的引文，快来看看吧！'
  
  switch (platformName) {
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
  
  // 重置平台状态
  setTimeout(() => {
    platform.value = ''
  }, 500)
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

<style scoped>
/* 仅保留必要的动画样式 */
@keyframes fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slide-up {
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

.animate-fade-in {
  animation: fade-in 0.2s ease-out forwards;
}

.animate-slide-up {
  animation: slide-up 0.3s ease-out forwards;
}
</style>
