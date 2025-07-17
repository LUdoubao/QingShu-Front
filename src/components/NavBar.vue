<template>
  <nav class="navbar">
    <div class="navbar-container">
      <router-link to="/quotes" class="nav-logo">
        <span>青崖集</span>
      </router-link>
      <div class="nav-links">
        <router-link to="/quotes" class="nav-link" exact-active-class="active">
          <i class="iconfont icon-shouye"></i>
          首页
        </router-link>
        <router-link to="/quotes/manager" class="nav-link" active-class="active">
          <i class="iconfont icon-guanliyuan_guanliyuanrizhi"></i>
          引文管理
        </router-link>
        <router-link v-if="isAdmin" to="/quotes/verify" class="nav-link" active-class="active">
          <span class="verify-icon">
            <i class="iconfont icon-shenhe"></i>
          </span> 
          审核引文
        </router-link>
        <router-link to="/like/hot" class="nav-link" active-class="active">
          <i class="iconfont icon-remen hot-icon "></i>
          热门排行榜
        </router-link>
      </div>
      <!-- 新增消息通知图标 -->
      <div class="notification-bell">
        <button class="bell-btn" @click="toggleNotifications">
          <i class="iconfont icon-tongzhi"></i>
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
                <i class="iconfont icon-tongzhi"></i>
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

      <!-- 添加用户菜单 -->
      <div class="user-menu">
        <div class="user-display" @click="toggleUserMenu">
          <button class="user-avatar">
            <img :src="userAvatar" alt="用户头像">
          </button>
          <span class="display-name">{{ displayName || '用户' }}</span>

        </div>
        <div v-if="showUserMenu" class="user-dropdown">
          <div class="user-info">
            <img :src="userAvatar" alt="用户头像" class="avatar">
            <div class="user-details">
              <h2>{{ displayName || '未命名用户' }}</h2>
              <p v-if="email">{{ email }}</p>
            </div>
          </div>
          
          <div class="dropdown-divider"></div>
          
          <router-link to="/personalCenter" class="dropdown-item" @click="showUserMenu = false">
            <i class="iconfont icon-iconuser"></i> 个人中心
          </router-link>
          <router-link to="/favorites" class="dropdown-item" @click="showUserMenu = false">
            <div class="favorite-menu-item">
              <i class="iconfont icon-shoucang"></i>
              <span>我的收藏</span>
              <span class="favorite-badge" v-if="favoriteCount > 0">{{ favoriteCount }}</span>
            </div>
          </router-link>
          <div class="dropdown-divider"></div>
          
          <button class="dropdown-item logout-btn" @click="logout">
            <i class="iconfont icon-logout"></i> 退出登录
          </button>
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
const pollingIntervalTime = 60000 // 一分钟

const unreadCount = computed(() => notificationStore.unreadCount)
const isAdmin = computed(() => store.getters.isAdmin)

// 用户菜单状态
const showUserMenu = ref(false)

// 用户信息
const userAvatar = computed(() => store.state.user?.avatar || '/images/default-avatar.jpg')
const email = computed(() => store.state.user?.email || '')


const favoriteCount = ref(0)

onMounted(() => {
  fetchFavoriteCount()
})

const fetchFavoriteCount = async () => {
  if (!store.state.isLoggedIn) return
  
  try {
    const response = await axios.get('/favorite/count')
    
    if (response.data.code === 200) {
      favoriteCount.value = response.data.data
    }
  } catch (error) {
    console.error('获取收藏数量失败:', error)
  }
}

const displayName = computed(() => {
  // 1. 优先获取昵称
  const nickname = store.state.user?.nickname
  if (nickname && nickname.trim() !== '') {
    return nickname
  }
  
  // 2. 昵称为空时获取用户名
  const username = store.state.user?.username
  if (username && username.trim() !== '') {
    return username
  }
  
  // 3. 都为空时返回空字符串
  return ''
})

// 切换用户菜单
const toggleUserMenu = () => {
  showUserMenu.value = !showUserMenu.value
}

// 退出登录
const logout = async () => {
  try {
    // 调用后端退出接口
    await axios.post('/user/logout')
    
    // 清除本地存储
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('refreshToken')
    
    // 重置axios请求头
    delete axios.defaults.headers.common['Authorization']
    delete axios.defaults.headers.common['X-User-Id']
    delete axios.defaults.headers.common['X-User-Role']
    
    // 重置Vuex状态
    store.dispatch('logout')
    
    // 关闭用户菜单
    showUserMenu.value = false
    
    // 跳转到登录页
    router.push('/login')
    
  } catch (error) {
    console.error('退出登录失败:', error)
    // 即使API调用失败，也要清除本地状态
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('refreshToken')
    store.dispatch('logout')
    router.push('/login')
  }
}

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

/* 新增收藏菜单项样式 */
.favorite-menu-item {
  display: flex;
  align-items: center;
  width: 100%;
  position: relative;
}

.favorite-menu-item .iconfont {
  font-size: 16px;
  margin-right: 8px;
}

.favorite-badge {
  position: absolute;
  right: 16px;
  background: #1e80ff;
  color: white;
  border-radius: 10px;
  min-width: 20px;
  height: 20px;
  font-size: 12px;
  line-height: 20px;
  text-align: center;
  padding: 0 4px;
}


/* 响应式调整 */
@media (max-width: 768px) {
  .favorite-menu-item span {
    font-size: 14px;
  }
  
  .favorite-badge {
    min-width: 18px;
    height: 18px;
    line-height: 18px;
  }
}

.user-display {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 20px;
  transition: all 0.2s;
}

.user-display:hover {
  background: rgba(255, 255, 255, 0.1);
}

.display-name {
  font-size: 14px;
  font-weight: 500;
  color: white;
  max-width: 100px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 响应式调整 - 在小屏幕上隐藏显示名称 */
@media (max-width: 768px) {
  .display-name {
    display: none;
  }
}

/* 用户菜单样式 */

.avatar-container {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
}

.avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-details h2 {
  margin: 0;
  font-size: 16px;
  color: #333;
}

.user-details p {
  margin: 4px 0 0;
  font-size: 14px;
  color: #666;
}

.user-menu {
  position: relative;
  margin-left: 20px;
}

.user-avatar {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  border-radius: 50%;
  overflow: hidden;
  width: 40px;
  height: 40px;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  width: 240px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  margin-top: 8px;
  z-index: 1000;
  overflow: hidden;
}

.user-info {
  display: flex;
  align-items: center;
  padding: 16px;
}

.user-info img {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  margin-right: 12px;
}

.username {
  font-weight: 600;
  margin: 0;
  color: #1d2129;
}

.email {
  color: #86909c;
  font-size: 13px;
  margin: 4px 0 0;
}

.dropdown-divider {
  height: 1px;
  background: #f1f4f9;
}

.dropdown-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  color: #1d2129;
  text-decoration: none;
  transition: all 0.2s;
  cursor: pointer;
}

.dropdown-item:hover {
  background: #f7f8fa;
}

.dropdown-item i {
  margin-right: 8px;
  font-size: 16px;
  color: #86909c;
}

.logout-btn {
  width: 100%;
  background: none;
  border: none;
  text-align: left;
  cursor: pointer;
  color: #f53f3f;
}

.logout-btn:hover {
  background: #fff0f0;
}

.logout-btn i {
  color: #f53f3f;
}

.icon-tongzhi {
  font-size: 25px;
}
.hot-icon {
  color: #f53f3f;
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
  margin: 0 60px;
  height: 60px;
}

.nav-logo {
  font-size: 20px;
  font-weight: 600;
  color: white;
  text-decoration: none;
  display: flex;
  align-items: center;
  margin-right: 40px; /* 增加右侧间距 */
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