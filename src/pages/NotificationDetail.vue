<template>
  <NavBar />
  <div class="notification-detail-container max-w-3xl mx-auto px-4 py-6 mt-16">
    <!-- 页面头部 -->
    <div class="notification-header flex items-center mb-6">
      <button class="back-btn flex items-center gap-2 text-amber-600 hover:text-amber-700 transition-colors" @click="goBack">
        <i class="iconfont icon-fanhui1"></i>
        返回
      </button>
      <h2 class="text-2xl font-semibold text-gray-800 ml-4">消息详情</h2>
    </div>
    
    <!-- 消息卡片 -->
    <div class="notification-card bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <!-- 消息头部 -->
      <div class="notification-header p-6 border-b border-amber-50">
        <div class="notification-icon w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
          <i class="iconfont icon-tongzhi text-amber-600 text-xl"></i>
        </div>
        <div class="notification-info ml-4">
          <div class="notification-title text-lg font-medium text-gray-800">{{ notification.title }}</div>
          <div class="notification-time text-sm text-gray-500 mt-1">{{ formatDateTime(notification.createdTime) }}</div>
        </div>
      </div>
      
      <!-- 消息内容 -->
      <div class="notification-content p-6">
        <div v-if="isJsonContent" class="content-section">
          <template v-if="formattedContent.isCustom">
            <!-- 特定格式的消息 -->
            <div class="custom-message space-y-3 text-gray-700 leading-relaxed">
              <p>标题：{{ formattedContent.title }}</p>
              <p>消息：{{ formattedContent.message }}</p>
              <p v-if="formattedContent.contentText">原文内容：{{ formattedContent.contentText }}</p>
              <p v-if="formattedContent.commentContentText">评论内容：{{ formattedContent.commentContentText }}</p>
              <a 
                :href="formattedContent.link" 
                target="_blank"
                class="quote-link inline-flex items-center px-4 py-2 mt-2 text-amber-600 border border-amber-200 rounded-lg hover:bg-amber-50 transition-colors"
              >
                {{ formattedContent.linkText }}
              </a>
            </div>
          </template>
          <template v-else>
            <!-- 默认JSON格式的消息 -->
            <div class="space-y-4">
              <div v-for="(value, key) in formattedContent.content" :key="key" class="content-item py-3 border-b border-amber-50 last:border-0">
                <div class="content-label font-medium text-gray-800">{{ formatKey(key) }}:</div>
                <div class="content-value text-gray-600 mt-1">{{ value }}</div>
              </div>
            </div>
          </template>
        </div>
        <div v-else class="content-text text-gray-700 leading-relaxed whitespace-pre-wrap">
          {{ notification.content }}
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="notification-actions flex justify-end gap-3 p-6 border-t border-amber-50">
        <button 
          v-if="notification.status === 'UNREAD'"
          class="mark-read-btn px-5 py-2.5 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors font-medium text-sm"
          @click="markAsRead"
        >
          标记为已读
        </button>
        <button 
          class="delete-btn px-5 py-2.5 bg-white text-red-500 border border-red-200 rounded-lg hover:bg-red-50 transition-colors font-medium text-sm"
          @click.stop="deleteNotification"
        >
          删除消息
        </button>
      </div>
    </div>
  </div>
  <!-- 移动端底部导航 -->
  <MobileBottomNav />
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from '@/api'
import NavBar from '@/components/NavBar.vue'
import MobileBottomNav from '@/components/MobileBottomNav.vue'
import { useNotificationStore } from '@/store/notification'

const notificationStore = useNotificationStore()

const route = useRoute()
const router = useRouter()

const notification = ref({
  id: null,
  title: '',
  content: '',
  status: '',
  createdTime: ''
})

const loading = ref(true)

// 计算属性
const isJsonContent = computed(() => {
  const content = notification.value.content
  return typeof content === 'object' && content !== null || 
         (typeof content === 'string' && content.startsWith('{'))
})

const parsedContent = computed(() => {
  const content = notification.value.content
  
  if (typeof content === 'object' && content !== null) {
    return content
  }
  
  if (typeof content === 'string') {
    try {
      return JSON.parse(content) || {}
    } catch {
      return {}
    }
  }
  
  return {}
})

// 初始化加载
onMounted(() => {
  fetchNotification()
})

// 获取消息详情
const fetchNotification = async () => {
  loading.value = true
  try {
    const response = await axios.get(`/notifications/detail/${route.params.id}`)
    if (response.data.code === 200) {
      notification.value = response.data.data
    }
  } catch (error) {
    console.error('加载消息详情失败:', error)
  } finally {
    loading.value = false
  }
}

const formattedContent = computed(() => {
  if (!isJsonContent.value) {
    return {
      isCustom: false,
      content: notification.value.content
    }
  }

  try {
    const contentMap = parsedContent.value

    const { target, result, action, id, status, entityType, content, userName, commentContent } = contentMap
    
    // 特定类型的消息格式化
    if (target === 'quote' && result === 'SUCCESS' && action === 'QUOTE_UPDATED' && id) {
      return {
        isCustom: true,
        title: '提交更新成功',
        message: '请耐心等待审核',
        linkText: '查看原引文',
        link: `https://localhost:5173/quote/detail/${id}`
      }
    }

    if (target === 'quote' && result === 'SUCCESS' && action === 'QUOTE_VERIFY' && id) {
      return {
        isCustom: true,
        title: '您有新引文待审核',
        message: '请尽快审核',
        linkText: '查看审核列表',
        link: `https://localhost:5173/quotes/verify`
      }
    }

    if (target === 'quote' && status === 'REJECTED' && id) {
      return {
        isCustom: true,
        title: '审核结果',
        message: '审核不通过',
        contentText: content,
        linkText: '查看原引文',
        link: `https://localhost:5173/quote/detail/${id}`
      }
    }

    if(target === 'quote' && status === 'APPROVED' && id) {
      return {
        isCustom: true,
        title: '审核结果',
        message: '审核通过',
        contentText: content,
        linkText: '查看原引文',
        link: `https://localhost:5173/quote/detail/${id}`
      }
    }

    if(target === 'like' && entityType === 0 && id) {
      return {
        isCustom: true,
        title: '点赞通知',
        message: userName + (action ? "点赞了您的引文" : "取消点赞您的引文"),
        contentText: content,
        linkText: '查看原引文',
        link: `https://localhost:5173/quote/detail/${id}`
      }
    }

    if(target === 'comment' && action === true && id) {
      return {
        isCustom: true,
        title: '评论通知',
        message: userName + "评论了您的引文",
        contentText: content,
        commentContentText: commentContent,
        linkText: '查看原引文',
        link: `https://localhost:5173/quote/detail/${id}`
      }
    }

    if(target === 'comment' && action === false && id) {
      return {
        isCustom: true,
        title: '回复通知',
        message: userName + "回复了您的评论",
        contentText: content,
        commentContentText: commentContent,
        linkText: '查看原引文',
        link: `https://localhost:5173/quote/detail/${id}`
      }
    }
    
    // 默认格式化
    return {
      isCustom: false,
      content: content
    }
  } catch (error) {
    console.error('格式化消息内容失败:', error)
    return {
      isCustom: false,
      content: notification.value.content
    }
  }
})

// 返回上一页
const goBack = () => {
  router.go(-1)
}

// 标记为已读
const markAsRead = async () => {
  try {
    const response = await axios.get(`/notifications/${notification.value.id}/read`)
    notification.value.status = 'READ'
    notificationStore.setUnreadCount(response.data.data.unreadCount)
  } catch (error) {
    console.error('标记为已读失败:', error)
  }
}

// 删除消息
const deleteNotification = async () => {
  try {
    await axios.get(`/notifications/${notification.value.id}`)
    await router.push('/notifications')
  } catch (error) {
    console.error('删除消息失败:', error)
  }
}

// 工具函数
const formatDateTime = (dateString) => {
  const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
  return new Date(dateString).toLocaleString('zh-CN', options)
}

const formatKey = (key) => {
  try {
    if (key == null) return '未知字段' // 处理null/undefined
    
    const strKey = String(key).trim() // 转为字符串并去空格
    if (!strKey) return '未知字段' // 处理空字符串
    
    const keyMap = {
      'quote_id': '引文ID',
      'status': '状态',
      'reason': '原因',
      'action_time': '操作时间',
      'action': '操作',
      'target': '目标',
      'id': 'ID',
      'result': '结果'
    }
    
    // 优先返回映射值，否则转换下划线格式
    return keyMap[strKey] || strKey.replace(/_/g, ' ')
  } catch (error) {
    console.error('格式化key失败:', error)
    return '字段解析错误'
  }
}
</script>

<style scoped>
/* 仅保留必要的自定义样式 */
.content-section p {
  margin: 0;
}

.quote-link i {
  margin-left: 4px;
}

@media (max-width: 640px) {
  .notification-actions {
    flex-direction: column;
  }
  
  .notification-actions button {
    width: 100%;
  }
}
</style>
    