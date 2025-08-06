<template>
  <NavBar />
  <div class="notification-detail-container">
    <div class="notification-header">
      <button class="back-btn" @click="goBack">
        <i class="iconfont icon-fanhui"></i>
        返回
      </button>
      <h2>消息详情</h2>
    </div>
    
    <div class="notification-card">
      <div class="notification-header">
        <div class="notification-icon">
          <i class="iconfont icon-tongzhi"></i>
        </div>
        <div class="notification-info">
          <div class="notification-title">{{ notification.title }}</div>
          <div class="notification-time">{{ formatDateTime(notification.createdTime) }}</div>
        </div>
      </div>
      
      <div class="notification-content">
        <div v-if="isJsonContent" class="content-section">
          <template v-if="formattedContent.isCustom">
            <!-- 特定格式的消息 -->
            <div class="custom-message">
              <p>标题：{{ formattedContent.title }}</p>
              <p>消息：{{ formattedContent.message }}</p>
              <p>原文内容：{{ formattedContent.contentText }}</p>
              <p v-if="formattedContent.commentContentText">评论内容：{{ formattedContent.commentContentText }}</p>
              <a 
                :href="formattedContent.link" 
                target="_blank"
                class="quote-link"
              >
                {{formattedContent.linkText}}
              </a>
            </div>
          </template>
          <template v-else>
            <!-- 默认JSON格式的消息 -->
            <div v-for="(value, key) in formattedContent.content" :key="key" class="content-item">
              <div class="content-label">{{ formatKey(key) }}:</div>
              <div class="content-value">{{ value }}</div>
            </div>
          </template>
        </div>
        <div v-else class="content-text">
          {{ notification.content }}
        </div>
      </div>

      
      <div class="notification-actions">
        <button 
          v-if="notification.status === 'UNREAD'"
          class="mark-read-btn"
          @click="markAsRead"
        >
          标记为已读
        </button>
        <button 
          class="delete-btn"
          @click.stop="deleteNotification"
        >
          删除消息
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from '@/api'
import NavBar from '@/components/NavBar.vue'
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
    console.log(contentMap)

    const { target, result, action, id, status, entityType, content, userName, commentContent } = contentMap
    
    // 特定类型的消息格式化
    if (target === 'quote' && result === 'SUCCESS' && action === 'QUOTE_UPDATED' && id) {
      return {
        isCustom: true,
        title: '提交更新成功',
        message: '请耐心等待审核',
        linkText: '查看原引文',
        link: `http://localhost:5173/quote/detail/${id}`
      }
    }

    if (target === 'quote' && result === 'SUCCESS' && action === 'QUOTE_VERIFY' && id) {
      return {
        isCustom: true,
        title: '您有新引文待审核',
        message: '请尽快审核',
        linkText: '查看审核列表',
        link: `http://localhost:5173/quotes/verify`
      }
    }

    if (target === 'quote' && status === 'REJECTED' && id) {
      return {
        isCustom: true,
        title: '审核结果',
        message: '审核不通过',
        contentText: content,
        linkText: '查看原引文',
        link: `http://localhost:5173/quote/detail/${id}`
      }
    }

     if (target === 'quote' && status === 'APPROVED' && id) {
      return {
        isCustom: true,
        title: '审核结果',
        message: '审核通过',
        contentText: content,
        linkText: '查看原引文',
        link: `http://localhost:5173/quote/detail/${id}`
      }
    }

    if(target === 'like' && entityType === 0 && id) {
      return {
        isCustom: true,
        title: '  点赞通知',
        message: userName + (action ? "点赞了您的引文" : "取消点赞您的引文"),
        contentText: content,
        linkText: '查看原引文',
        link: `http://localhost:5173/quote/detail/${id}`
      }
    }
    console.log(target,entityType, action, id, userName)

    if(target === 'comment' && action === true && id) {
      return {
        isCustom: true,
        title: '评论通知',
        message: userName + "评论了您的引文",
        contentText: content,
        commentContentText: commentContent,
        linkText: '查看原引文',
        link: `http://localhost:5173/quote/detail/${id}`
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
        link: `http://localhost:5173/quote/detail/${id}`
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
    router.push('/notifications')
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
.custom-message {
  line-height: 1.8;
}

.quote-link {
  color: #1e80ff;
  text-decoration: none;
  display: inline-block;
  margin-top: 8px;
  padding: 4px 8px;
  border: 1px solid #1e80ff;
  border-radius: 4px;
  transition: all 0.2s;
}

.quote-link:hover {
  background-color: #f0f7ff;
}
.notification-detail-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 24px;
}

.notification-header {
  display: flex;
  align-items: center;
  margin-bottom: 24px;
}

.back-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: none;
  color: #1e80ff;
  font-size: 16px;
  cursor: pointer;
  padding: 8px 0;
}

.back-btn svg {
  width: 20px;
  height: 20px;
  fill: currentColor;
}

.notification-header h2 {
  font-size: 24px;
  font-weight: 600;
  color: #1d2129;
  margin-left: 16px;
}

.notification-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  border: 1px solid #f1f4f9;
}

.notification-header {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f7f8fa;
}

.notification-icon {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #f1f4f9;
  display: flex;
  align-items: center;
  justify-content: center;
}

.notification-icon svg {
  width: 24px;
  height: 24px;
  fill: #1e80ff;
}

.notification-info {
  flex: 1;
}

.notification-title {
  font-size: 18px;
  font-weight: 600;
  color: #1d2129;
  margin-bottom: 4px;
}

.notification-time {
  font-size: 14px;
  color: #86909c;
}

.notification-content {
  padding: 16px 0;
}

.content-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.content-item {
  display: flex;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #f7f8fa;
}

.content-label {
  font-weight: 600;
  color: #1d2129;
  min-width: 120px;
}

.content-value {
  flex: 1;
  color: #4e5969;
}

.content-text {
  font-size: 16px;
  line-height: 1.7;
  color: #4e5969;
  white-space: pre-wrap;
}

.notification-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  padding-top: 24px;
  margin-top: 24px;
  border-top: 1px solid #f7f8fa;
}

.mark-read-btn, .delete-btn {
  padding: 10px 20px;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.mark-read-btn {
  background: #1e80ff;
  color: white;
  border: none;
}

.mark-read-btn:hover {
  background: #1171ee;
}

.delete-btn {
  background: #fff;
  color: #f53f3f;
  border: 1px solid #f53f3f;
}

.delete-btn:hover {
  background: #fff6f6;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .notification-detail-container {
    padding: 16px;
  }
  
  .notification-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .notification-header h2 {
    margin-left: 0;
  }
  
  .notification-card {
    padding: 16px;
  }
  
  .content-item {
    flex-direction: column;
    gap: 4px;
  }
  
  .notification-actions {
    flex-direction: column;
  }
  
  .mark-read-btn, .delete-btn {
    width: 100%;
  }
}
</style>