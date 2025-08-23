<template>
  <NavBar />
  <div class="notification-list-container max-w-4xl mx-auto px-4 py-6 mt-16">
    <!-- 页面标题与操作区 -->
    <div class="notification-header flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
      <h2 class="text-2xl font-semibold text-gray-800">​​翎驿讯​</h2>
      <div class="actions flex gap-3 w-full sm:w-auto">
        <button 
          class="btn-filter flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all"
          :class="filterStatus === 'UNREAD' 
            ? 'bg-amber-500 text-white' 
            : 'bg-amber-50 border border-amber-200 text-gray-700 hover:bg-amber-100'"
          @click="toggleFilter"
        >
          <i class="iconfont icon-weidu"></i>
          只看未读
        </button>
        <button 
          class="btn-mark-all flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-white border border-amber-200 text-amber-600 hover:bg-amber-50 transition-all"
          @click="markAllAsRead"
          :disabled="unreadCount === 0"
          :class="unreadCount === 0 ? 'opacity-50 cursor-not-allowed' : ''"
        >
          <i class="iconfont icon-yidu"></i>
          全部标记为已读
        </button>
      </div>
    </div>
    
    <!-- 消息统计 -->
    <div class="notification-stats grid grid-cols-2 gap-4 mb-6 pb-4 border-b border-amber-100">
      <div class="stat-item flex flex-col items-center justify-center p-4 bg-amber-50 rounded-xl">
        <span class="stat-label text-sm text-gray-500 mb-1">未读消息</span>
        <span class="stat-value text-2xl font-semibold text-amber-600">{{ unreadCount }}</span>
      </div>
      <div class="stat-item flex flex-col items-center justify-center p-4 bg-amber-50 rounded-xl">
        <span class="stat-label text-sm text-gray-500 mb-1">总消息数</span>
        <span class="stat-value text-2xl font-semibold text-amber-600">{{ totalNotifications }}</span>
      </div>
    </div>
    
    <!-- 消息内容区 -->
    <div class="notification-content">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container flex flex-col items-center justify-center min-h-[400px] p-8 text-center">
        <div class="loading-spinner w-12 h-12 border-4 border-amber-100 border-t-amber-500 rounded-full animate-spin mb-4"></div>
        <p class="text-gray-600">加载中，请稍候...</p>
      </div>
      
      <!-- 空状态 -->
      <div v-else-if="notifications.length === 0" class="empty-container flex flex-col items-center justify-center min-h-[400px] p-8 text-center">
        <i class="iconfont icon-kongshuju text-6xl text-gray-300 mb-4"></i>
        <h3 class="text-xl font-medium text-gray-800 mb-2">没有找到消息</h3>
        <p v-if="filterStatus === 'UNREAD'" class="text-gray-500">您没有未读消息</p>
        <p v-else class="text-gray-500">您还没有收到任何消息</p>
      </div>
      
      <!-- 消息列表 -->
      <div v-else class="notification-items space-y-3">
        <div 
          v-for="notification in notifications" 
          :key="notification.id"
          class="notification-item flex p-4 bg-white rounded-xl shadow-sm border border-gray-100 cursor-pointer transition-all hover:shadow-md hover:-translate-y-0.5"
          :class="notification.status === 0 ? 'bg-amber-50 border-amber-200' : ''"
          @click="viewNotification(notification)"
        >
          <!-- 消息图标 -->
          <div class="notification-icon flex-shrink-0 w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center mr-4">
            <i class="iconfont icon-tongzhi text-amber-600 text-xl"></i>
          </div>
          
          <!-- 消息内容 -->
          <div class="notification-content flex-1 min-w-0">
            <div class="notification-header flex justify-between items-start mb-2">
              <div class="notification-title font-medium text-gray-800 truncate">
                {{ notification.title }}
              </div>
              <div class="notification-time text-xs text-gray-500 whitespace-nowrap ml-2">
                {{ formatDateTime(notification.createdTime) }}
              </div>
            </div>
            
            <div class="notification-preview text-sm text-gray-600 line-clamp-2">
              {{ getPreviewContent(notification.content) }}
            </div>
          </div>
          
          <!-- 未读状态标记 -->
          <div class="notification-status flex items-center ml-3">
            <span v-if="notification.status === 0" class="unread-dot w-2.5 h-2.5 bg-amber-500 rounded-full"></span>
          </div>
        </div>
      </div>
      
      <!-- 分页控件 -->
      <div v-if="totalPages > 1" class="pagination flex flex-col sm:flex-row justify-center items-center gap-4 py-6">
        <button 
          :disabled="pageNo <= 1" 
          class="pagination-btn prev flex items-center gap-2 px-4 py-2 rounded-lg border border-amber-200 text-gray-700 hover:bg-amber-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          @click="changePage(pageNo - 1)"
        >
          <i class="iconfont icon-shangyiyeqianyiye"></i>
          上一页
        </button>
        
        <div class="page-info text-sm text-gray-500">
          <div>第 {{ pageNo }} / {{ totalPages }} 页</div>
          <div>共 {{ totalQuotes }} 条记录</div>
        </div>
        
        <button 
          :disabled="pageNo >= totalPages" 
          class="pagination-btn next flex items-center gap-2 px-4 py-2 rounded-lg border border-amber-200 text-gray-700 hover:bg-amber-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          @click="changePage(pageNo + 1)"
        >
          下一页
          <i class="iconfont icon-xiayiyehouyiye"></i>
        </button>
      </div>
    </div>
  </div>
  <!-- 移动端底部导航 -->
  <MobileBottomNav />
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import MobileBottomNav from '@/components/MobileBottomNav.vue'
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
    const ids = notifications.value
      .filter(n => n.status === 0 || n.status === 'UNREAD')
      .map(n => n.id)
    
    await axios.post('/notifications/batch-read', ids)
    // 更新本地状态
    notifications.value.forEach(n => n.status = 'READ')
    notificationStore.setUnreadCount(0)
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
/* 仅保留必要的动画样式 */
@keyframes spin {
  to { transform: rotate(360deg); }
}

.animate-spin {
  animation: spin 1s linear infinite;
}

/* 响应式调整 */
@media (max-width: 640px) {
  .notification-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .actions {
    width: 100%;
    justify-content: space-between;
  }
  
  .notification-item {
    flex-direction: row;
    padding: 12px;
  }
  
  .notification-icon {
    width: 10px;
    height: 10px;
    margin-right: 10px;
  }
}
</style>
    