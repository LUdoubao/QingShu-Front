<template>
  <nav class="navbar">
    <div class="navbar-container">
      <router-link to="/quotes" class="nav-logo">
        <span>Quote Manager</span>
      </router-link>
      
      <div class="nav-links">
        <router-link to="/quotes" class="nav-link" exact-active-class="active">
          首页
        </router-link>
        <router-link to="/quotes/manager" class="nav-link" active-class="active">
          引文管理
        </router-link>
        <router-link 
          v-if="isAdmin"
          to="/quotes/verify" 
          class="nav-link"
          active-class="active"
        >
          <span class="verify-icon">
            <svg viewBox="0 0 24 24">
              <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/>
            </svg>
          </span>
          审核引文
        </router-link>
        <router-link to="/like/hot" class="nav-link" active-class="active">
          <svg class="hot-icon" viewBox="0 0 1024 1024">
            <path d="M834.1 469.2A347.49 347.49 0 00751.2 354l-29.1-26.7a8.09 8.09 0 00-13 3.3l-13 37.3c-8.1 23.4-23 47.3-44.1 70.8-1.4 1.5-3 1.9-4.1 2-1.1.1-2.8-.1-4.3-1.5-1.4-1.2-2.1-3-2-4.8 3.7-60.2-14.3-128.1-53.7-202C555.3 171 510 123.1 453.4 89.7l-41.3-24.3c-5.4-3.2-12.3 1-12 7.3l2.2 48c1.5 32.8-2.3 61.8-11.3 85.9-11 29.5-26.8 56.9-47 80.8a473.91 473.91 0 01-47.5 46.3 352.1 352.1 0 00-100.3 121.5A347.75 347.75 0 0014 559.9l-8 39.8c0 2 .7 4 2 5.5 1.4 1.5 3.1 2.3 5.1 2.3h48.1c4.2 0 7.6-3.3 7.9-7.6 2.8-50.2 16.7-97.3 40.2-138.7 26.7-47.5 64.4-85.1 108-108.9 34.8-19.3 75.8-34.1 119.9-43.7 9.6-2.1 19.7-3.8 29.8-4.8-6.6 18.2-10 37.8-9.7 58.2 1.7 77.9 31.9 152.2 87.2 208.3 56.1 57.9 130.6 89.5 209.4 89.5 3.9 0 7.8 0 11.7-.2 2.1-.1 4.1-.3 6.1-.5 2.6-.3 4.6-2.2 5-4.8l13.4-45.2c2.6-8.9-2.5-17.9-11.4-20.4zM373.5 828.1c-73.2 0-138.8-33.4-182.3-86.3-43.5-52.9-63.3-120.8-56.5-191.9l-25.3-5.3c-8.1 86.5 14.5 170.1 64.3 237.3 49.8 67.2 120.5 112.4 197.8 125.6l14.7 2.8-2.8-14.7c-9.2-46.3-3.1-93.6 18-135.9 13.4-26.8 31.1-50 52.1-68.3-24.9 6.6-50.5 10.4-76.9 10.4z" fill="currentColor"/>
          </svg>
          热门排行榜
        </router-link>
      </div>
      <!-- 新增消息通知图标 -->
      <div class="notification-bell">
        <button class="bell-btn" @click="toggleNotifications">
          <svg viewBox="0 0 24 24">
            <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>
          </svg>
          <span v-if="unreadCount > 0" class="badge">{{ unreadCount }}</span>
        </button>
        
        <!-- 通知下拉菜单 -->
        <div v-if="showNotifications" class="notification-dropdown">
          <div class="dropdown-header">
            <h3>通知</h3>
            <button class="mark-all-read" 
              @click="markAllAsRead"
              :disabled="unreadCount === 0"
            >全部标记为已读</button>
          </div>
          
          <div v-if="loadingNotifications" class="loading-notifications">
            <div class="spinner"></div>
          </div>
          
          <div v-else>
            <div v-if="notifications.length === 0" class="empty-notifications">
              <p>没有新通知</p>
            </div>
            
            <div 
              v-for="notification in notifications" 
              :key="notification.id"
              class="notification-item"
              :class="{ unread: notification?.status === 'UNREAD' }"
              @click="viewNotification(notification)"
            >
              <div class="notification-icon">
                <svg viewBox="0 0 24 24">
                  <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>
                </svg>
              </div>
              <div class="notification-content">
                <div class="notification-title">{{ notification?.title || '无标题' }}</div>
                <div class="notification-time">{{ formatTimeAgo(notification?.createdTime) }}</div>
              </div>
            </div>
            
            <div class="dropdown-footer">
              <router-link to="/notifications" @click="showNotifications = false">查看所有通知</router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useStore } from 'vuex'
import axios from '@/api'
import { useRouter } from 'vue-router'
import { useNotificationStore } from '@/store/notification'

const notificationStore = useNotificationStore()
const store = useStore()
const router = useRouter()

const showNotifications = ref(false)
const notifications = ref([])
const loadingNotifications = ref(false)
const pollInterval = ref(null)
const pollingIntervalTime = 3000 // 3秒

const unreadCount = computed(() => notificationStore.unreadCount)
const isAdmin = computed(() => store.getters.isAdmin)

// 启动轮询
const startPolling = () => {
  // 先立即获取一次
  fetchUnreadCount()
  
  // 设置定时器
  if (!pollInterval.value) {
    pollInterval.value = setInterval(() => {
      fetchUnreadCount()
    }, pollingIntervalTime)
  }
}

// 停止轮询
const stopPolling = () => {
  if (pollInterval.value) {
    clearInterval(pollInterval.value)
    pollInterval.value = null
  }
}

// 获取未读消息数量
const fetchUnreadCount = async () => {
  try {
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

// 获取最新通知
const fetchNotifications = async () => {
  loadingNotifications.value = true
  try {
    const userId = store.state.user?.id
    if (!userId) return
    
    const response = await axios.get(`/notifications/latest/${userId}`)
    if (response.data?.code === 200) {
      notifications.value = (response.data.data?.records || [])
        .filter(noti => noti?.id)
        .map(noti => ({
          id: noti.id,
          userId: noti.userId,
          type: noti.type,
          title: noti.title,
          content: noti.content,
          status: noti.status === 0 ? 'UNREAD' : 'READ',
          sourceId: noti.sourceId,
          sourceType: noti.sourceType,
          createdTime: noti.createdTime
        }))
    }
  } catch (error) {
    console.error('获取通知失败:', error)
    notifications.value = []
  } finally {
    loadingNotifications.value = false
  }
}

// 切换通知显示
const toggleNotifications = async () => {
  showNotifications.value = !showNotifications.value
  if (showNotifications.value) {
    await fetchNotifications()
  }
}

// 标记所有为已读
const markAllAsRead = async () => {
  try {
    const ids = notifications.value
      .filter(n => n.status === 'UNREAD')
      .map(n => n.id)
    
    await axios.post('/notifications/batch-read', ids)
    notifications.value.forEach(n => n.status = 'READ')
    notificationStore.setUnreadCount(0)
  } catch (error) {
    console.error('标记全部为已读失败:', error)
  }
}

// 查看通知详情
const viewNotification = (notification) => {
  if (!notification?.id) return
  
  showNotifications.value = false
  router.push(`/notifications/detail/${notification.id}`)
  
  if (notification.status === 'UNREAD') {
    axios.get(`/notifications/${notification.id}/read`)
      .then((response) => {
        notification.status = 'READ'
        if (response.data?.code === 200 && response.data?.data?.unreadCount !== undefined) {
          notificationStore.setUnreadCount(response.data.data.unreadCount)
        } else {
          notificationStore.decrementUnreadCount()
        }
      })
      .catch(error => {
        console.error('标记为已读失败:', error)
      })
  }
}

// 格式化时间差
const formatTimeAgo = (dateString) => {
  const date = new Date(dateString)
  const now = new Date()
  const diffSeconds = Math.floor((now - date) / 1000)
  
  if (diffSeconds < 60) return '刚刚'
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}分钟前`
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}小时前`
  return `${Math.floor(diffSeconds / 86400)}天前`
}

// 初始化
onMounted(() => {
  startPolling()
})

// 清理
onUnmounted(() => {
  stopPolling()
})

// 监听用户登录状态
watch(() => store.state.user, (newUser) => {
  if (newUser) {
    startPolling()
  } else {
    stopPolling()
    notificationStore.setUnreadCount(0)
  }
}, { immediate: true })
</script>

<style scoped>
.hot-icon {
  width: 18px;
  height: 18px;
  fill: currentColor;
  margin-right: 6px;
}
/* 新增通知图标样式 */
.notification-bell {
  position: relative;
  margin-left: auto;
}
.bell-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  position: relative;
  padding: 8px;
  border-radius: 50%;
  transition: all 0.2s;
}

.bell-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.bell-btn svg {
  width: 24px;
  height: 24px;
  fill: white;
}

.badge {
  position: absolute;
  top: 0;
  right: 0;
  background: #f53f3f;
  color: white;
  border-radius: 50%;
  width: 18px;
  height: 18px;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 通知下拉菜单 */
.notification-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  width: 360px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  margin-top: 8px;
  z-index: 1000;
  max-height: 500px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.dropdown-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #f1f4f9;
}

.dropdown-header h3 {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}

.mark-all-read {
  background: transparent;
  border: none;
  color: #1e80ff;
  font-size: 13px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
}

.mark-all-read:hover {
  background: #f1f8ff;
}

.loading-notifications {
  padding: 20px;
  display: flex;
  justify-content: center;
}

.spinner {
  width: 24px;
  height: 24px;
  border: 3px solid #f1f4f9;
  border-top-color: #1e80ff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.empty-notifications {
  padding: 20px;
  text-align: center;
  color: #86909c;
}

.notification-list {
  max-height: 300px;
  overflow-y: auto;
}

.notification-item {
  display: flex;
  padding: 12px 16px;
  gap: 12px;
  cursor: pointer;
  transition: all 0.2s;
  border-bottom: 1px solid #f7f8fa;
}

.notification-item:hover {
  background: #f7f8fa;
}

.notification-item.unread {
  background: #f0f7ff;
}

.notification-icon {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #f1f4f9;
  display: flex;
  align-items: center;
  justify-content: center;
}

.notification-icon svg {
  width: 20px;
  height: 20px;
  fill: #1e80ff;
}

.notification-content {
  flex: 1;
  min-width: 0;
}

.notification-title {
  font-size: 14px;
  font-weight: 500;
  color: #1d2129;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.notification-time {
  font-size: 12px;
  color: #86909c;
  margin-top: 4px;
}

.dropdown-footer {
  padding: 12px 16px;
  border-top: 1px solid #f1f4f9;
  text-align: center;
}

.dropdown-footer a {
  color: #1e80ff;
  font-size: 14px;
  text-decoration: none;
}

.dropdown-footer a:hover {
  text-decoration: underline;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .notification-dropdown {
    width: 300px;
    right: -10px;
  }
}

@media (max-width: 480px) {
  .notification-dropdown {
    width: 280px;
  }
}

.navbar {
  background: #1e80ff;
  color: white;
  padding: 0 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.navbar-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1400px;
  margin: 0 auto;
  height: 60px;
}

.nav-logo {
  font-size: 20px;
  font-weight: 600;
  color: white;
  text-decoration: none;
  display: flex;
  align-items: center;
}

.nav-logo span {
  margin-left: 8px;
}

.nav-links {
  display: flex;
  gap: 24px;
}

.nav-link {
  color: rgba(255, 255, 255, 0.8);
  text-decoration: none;
  font-weight: 500;
  padding: 8px 0;
  position: relative;
  transition: color 0.2s;
  display: flex;
  align-items: center;
  gap: 6px;
}

.nav-link:hover {
  color: white;
}

.nav-link.active {
  color: white;
}

.nav-link.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background: white;
}

.verify-icon {
  display: inline-flex;
  align-items: center;
}

.verify-icon svg {
  width: 18px;
  height: 18px;
  fill: currentColor;
}

@media (max-width: 768px) {
  .navbar {
    padding: 0 16px;
  }
  
  .nav-links {
    gap: 16px;
  }
  
  .nav-link {
    font-size: 14px;
    gap: 4px;
  }
  
  .verify-icon svg {
    width: 16px;
    height: 16px;
  }
}
</style>