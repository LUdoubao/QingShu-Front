<template>
  <NavBar />
  <div class="notification-list-container">
    <div class="notification-header">
      <h2>消息中心</h2>
      <div class="actions">
        <button 
          class="btn-filter"
          :class="{ active: filterStatus === 'UNREAD' }"
          @click="toggleFilter"
        >
          <svg viewBox="0 0 24 24">
            <path d="M10 18h4v-2h-4v2zM3 6v2h18V6H3zm3 7h12v-2H6v2z"/>
          </svg>
          只看未读
        </button>
        <button 
          class="btn-mark-all"
          @click="markAllAsRead"
          :disabled="unreadCount === 0"
        >
          <svg viewBox="0 0 24 24">
            <path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z"/>
          </svg>
          全部标记为已读
        </button>
      </div>
    </div>
    
    <div class="notification-stats">
      <div class="stat-item">
        <span class="stat-label">未读消息</span>
        <span class="stat-value">{{ unreadCount }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">总消息数</span>
        <span class="stat-value">{{ totalNotifications }}</span>
      </div>
    </div>
    
    <div class="notification-content">
      <div v-if="loading" class="loading-container">
        <div class="loading-spinner"></div>
        <p>加载中，请稍候...</p>
      </div>
      
      <div v-else-if="notifications.length === 0" class="empty-container">
        <svg viewBox="0 0 24 24" class="empty-icon">
          <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-8 14H7v-2h4v2zm0-4H7v-2h4v2zm0-4H7V7h4v2zm6 8h-4V7h4v10z"/>
        </svg>
        <h3>没有找到消息</h3>
        <p v-if="filterStatus === 'UNREAD'">您没有未读消息</p>
        <p v-else>您还没有收到任何消息</p>
      </div>
      
      <div v-else class="notification-items">
        <div 
          v-for="notification in notifications" 
          :key="notification.id"
          class="notification-item"
          :class="{ unread: notification.status === 0 }"
          @click="viewNotification(notification)"
        >
          <div class="notification-icon">
            <svg viewBox="0 0 24 24">
              <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>
            </svg>
          </div>
          
          <div class="notification-content">
            <div class="notification-header">
              <div class="notification-title">{{ notification.title }}</div>
              <div class="notification-time">{{ formatDateTime(notification.createdTime) }}</div>
            </div>
            
            <div class="notification-preview">
              {{ getPreviewContent(notification.content) }}
            </div>
          </div>
          
          <div class="notification-status">
            <span v-if="notification.status === 'UNREAD'" class="unread-dot"></span>
          </div>
        </div>
      </div>
      
      <!-- 分页控件 -->
      <div v-if="totalPages > 1" class="pagination">
        <button 
          :disabled="pageNo <= 1" 
          class="pagination-btn prev"
          @click="changePage(pageNo - 1)"
        >
          <svg viewBox="0 0 24 24">
            <path d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6 1.41-1.41z"/>
          </svg>
          上一页
        </button>
        
        <div class="page-info">
          <span>第 {{ pageNo }} / {{ totalPages }} 页</span>
          <span>共 {{ totalQuotes }} 条记录</span>
        </div>
        
        <button 
          :disabled="pageNo >= totalPages" 
          class="pagination-btn next"
          @click="changePage(pageNo + 1)"
        >
          下一页
          <svg viewBox="0 0 24 24">
            <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z"/>
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import axios from '@/api'
import NavBar from '@/components/NavBar.vue'

import { useNotificationStore } from '@/store/notification'

const notificationStore = useNotificationStore()
const unreadCount = computed(() => notificationStore.unreadCount)

const router = useRouter()
const store = useStore()

// 状态数据
const notifications = ref([])
const loading = ref(true)
const pageNo = ref(1)
const pageSize = ref(10)
const totalQuotes = ref(0)
const totalNotifications = ref(0)
const filterStatus = ref('ALL') // ALL, UNREAD

// 计算属性
const totalPages = computed(() => {
  return Math.ceil(totalNotifications.value / pageSize.value)
})

// 初始化加载
onMounted(() => {
  fetchNotifications()
  fetchUnreadCount()
})

// 获取消息列表
const fetchNotifications = async () => {
  loading.value = true
  try {
    // 从 store 中获取当前用户 ID
    const userId = store.state.user?.id
    if (!userId) return
    const response = await axios.get(`/notifications/user/${userId}`, {
      params: {
        page: pageNo.value,
        size: pageSize.value,
        status: filterStatus.value === 'ALL' ? undefined : filterStatus.value
      }
    })
    
    if (response.data.code === 200) {
      notifications.value = response.data.data.records
      totalNotifications.value = response.data.data.total
      totalQuotes.value = response.data.data.total
    }
  } catch (error) {
    console.error('加载消息列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 获取未读消息数量
const fetchUnreadCount = async () => {
  try {
    // 从 store 中获取当前用户 ID
    const userId = store.state.user?.id
    if (!userId) return
    
    const response = await axios.get(`/notifications/unread-count/${userId}`)
    if (response.data.code === 200) {
      notificationStore.setUnreadCount(response.data.data.unreadCount)
    }
  } catch (error) {
    console.error('获取未读消息数量失败:', error)
  }
}

// 切换筛选状态
const toggleFilter = () => {
  filterStatus.value = filterStatus.value === 'ALL' ? 'UNREAD' : 'ALL'
  pageNo.value = 1
  fetchNotifications()
}

// 标记所有为已读
const markAllAsRead = async () => {
  try {
    // 获取需要标记的ID数组
    console.log(notifications.value)
    const ids = notifications.value
      .filter(n => n.status === 0 || n.status === 'UNREAD')
      .map(n => n.id)
    
    await axios.post('/notifications/batch-read', ids)
    // 更新本地状态
    notifications.value.forEach(n => n.status = 'READ')
    notificationStore.setUnreadCount(0)
    console.log(filterStatus)
    if(filterStatus.value === 'UNREAD') {
      totalNotifications.value = 0
      notifications.value = []
    }
  } catch (error) {
    console.error('标记全部为已读失败:', error)
  }
}

// 查看通知详情
const viewNotification = (notification) => {
  router.push(`/notifications/detail/${notification.id}`)
  
  console.log(notification.status)
  // 如果未读，标记为已读
  if (notification.status === 0) {
     axios.get(`/notifications/${notification.id}/read`)
      .then((response) => {
        notification.status = 'READ'
         if (response.data?.code === 200 && response.data?.data?.unreadCount !== undefined) {
          notificationStore.setUnreadCount(response.data.data.unreadCount)
        } else {
          // 如果响应结构不符合预期，手动减1
          notificationStore.decrementUnreadCount()
        }
      })
      .catch(error => {
        console.error('标记为已读失败:', error)
      })
  }
}

// 分页
const changePage = (newPage) => {
  pageNo.value = newPage
  fetchNotifications()
}

// 工具函数
const formatDateTime = (dateString) => {
  const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
  return new Date(dateString).toLocaleString('zh-CN', options)
}

const getPreviewContent = (content) => {
  return '点击查看详情'
}
</script>

<style scoped>
.notification-list-container {
  max-width: 900px;
  margin: 0 auto;
  padding: 24px;
}

.notification-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.notification-header h2 {
  font-size: 24px;
  font-weight: 600;
  color: #1d2129;
}

.actions {
  display: flex;
  gap: 12px;
}

.btn-filter, .btn-mark-all {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-filter {
  background: #f7f8fa;
  border: 1px solid #e5e6eb;
  color: #4e5969;
}

.btn-filter:hover {
  background: #f0f2f5;
}

.btn-filter.active {
  background: #1e80ff;
  color: white;
  border-color: #1e80ff;
}

.btn-mark-all {
  background: #1e80ff;
  color: white;
  border: none;
}

.btn-mark-all:hover:not(:disabled) {
  background: #1171ee;
}

.btn-mark-all:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-filter svg, .btn-mark-all svg {
  width: 18px;
  height: 18px;
  fill: currentColor;
}

.notification-stats {
  display: flex;
  gap: 24px;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f1f4f9;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px 24px;
  background: #f7f8fa;
  border-radius: 8px;
}

.stat-label {
  font-size: 14px;
  color: #86909c;
  margin-bottom: 4px;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #1e80ff;
}

.notification-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.notification-item {
  display: flex;
  padding: 16px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  border: 1px solid #f1f4f9;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.notification-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.notification-item.unread {
  background: #f0f7ff;
  border-left: 3px solid #1e80ff;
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
  margin-right: 16px;
}

.notification-icon svg {
  width: 24px;
  height: 24px;
  fill: #1e80ff;
}

.notification-content {
  flex: 1;
}

.notification-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.notification-title {
  font-size: 16px;
  font-weight: 600;
  color: #1d2129;
}

.notification-time {
  font-size: 13px;
  color: #86909c;
}

.notification-preview {
  font-size: 14px;
  color: #4e5969;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.notification-status {
  display: flex;
  align-items: center;
  margin-left: 16px;
}

.unread-dot {
  width: 8px;
  height: 8px;
  background: #1e80ff;
  border-radius: 50%;
}

/* 分页样式 */
.pagination {
  display: flex;
  justify-content: center;
  gap: 20px;
  padding: 24px 0;
  align-items: center;
}

.pagination-btn {
  padding: 8px 20px;
  background: #fff;
  border: 1px solid #e5e6eb;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s;
  font-weight: 500;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-btn:hover:not(:disabled) {
  background: #1e80ff;
  color: white;
  border-color: #1e80ff;
}

.pagination-btn svg {
  width: 18px;
  height: 18px;
  fill: currentColor;
}

.page-info {
  font-size: 14px;
  color: #86909c;
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* 加载状态 */
.loading-container,
.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  padding: 40px;
  text-align: center;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #f1f4f9;
  border-top-color: #1e80ff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 20px;
}

.empty-icon {
  width: 60px;
  height: 60px;
  margin-bottom: 16px;
  fill: #86909c;
}

.empty-container h3 {
  font-size: 20px;
  margin-bottom: 8px;
  color: #1d2129;
}

.empty-container p {
  color: #86909c;
  margin-bottom: 20px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .notification-list-container {
    padding: 16px;
  }
  
  .notification-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .actions {
    width: 100%;
    justify-content: space-between;
  }
  
  .notification-stats {
    flex-direction: column;
    gap: 12px;
  }
  
  .stat-item {
    width: 100%;
  }
  
  .notification-item {
    padding: 12px;
  }
  
  .notification-icon {
    width: 40px;
    height: 40px;
    margin-right: 12px;
  }
  
  .notification-icon svg {
    width: 20px;
    height: 20px;
  }
}
</style>