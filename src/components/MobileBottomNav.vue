<template>
  <!-- 移动端底部导航 - 仅在非首页且屏幕较小时显示 -->
  <div v-if="shouldShow" class="md:hidden fixed bottom-0 left-0 right-0  border-t border-gray-100 z-50"
       :class="[blackBg ? 'bg-gray-950' : 'bg-white']">
    <div class="flex justify-around items-center h-16">
      
      <router-link to="/quotes" class="nav-item flex flex-col items-center justify-center hover:text-amber-500 transition-colors"
                   :class="[blackBg ? 'text-gray-100 ' : 'text-gray-500']">
        <i class="iconfont icon-faxian1 text-xl"></i>
        <span class="text-xs mt-1">发现</span>
      </router-link>
      <router-link to="/followFeed" class="nav-item flex flex-col items-center justify-center hover:text-amber-500 transition-colors"
                   :class="[blackBg ? 'text-gray-100 ' : 'text-gray-500']">
        <i class="iconfont icon-faxian text-xl"></i>
        <span class="text-xs mt-1">动态</span>
      </router-link>
      <router-link to="/quotes/create" class="flex items-center justify-center w-12 h-12 bg-amber-500 rounded-full -mt-6 text-white shadow-lg">
        <i class="iconfont icon-xinzeng text-xl"></i>
      </router-link>
      <router-link to="/notifications" class="nav-item flex flex-col items-center justify-center hover:text-amber-500 transition-colors"
                   :class="[blackBg ? 'text-gray-100 ' : 'text-gray-500']">
          <!-- 用相对定位容器包裹图标和计数 -->
          <div class="relative">
              <i class="iconfont icon-tongzhi text-xl"></i>
              <!-- 绝对定位到右上角，并添加样式 -->
              <span v-if="unreadCount > 0" class="absolute -top-1 -right-3 bg-red-500 text-white text-[10px] rounded-full w-5 h-5 flex items-center justify-center">
            {{ unreadCount > 99 ? '99+' : unreadCount }}
          </span>
          </div>
          <span class="text-xs mt-1">消息</span>
      </router-link>
      <router-link :to="`/user/profile/${store.state.user?.id}`" class="nav-item flex flex-col items-center justify-center  hover:text-amber-500 transition-colors"
                   :class="[blackBg ? 'text-gray-100 ' : 'text-gray-500']"
      >
        <i class="iconfont icon-iconuser text-xl"></i>
        <span class="text-xs mt-1">我的</span>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'
import {computed, onMounted} from 'vue'
import { useStore } from 'vuex'
import axios from '@/api'
import { useNotificationStore } from '@/store/notification'
import { isMobile } from '@/utils/device';
const notificationStore = useNotificationStore()
const route = useRoute()
const store = useStore()
const unreadCount = computed(() => notificationStore.unreadCount)
const shouldShow = computed(() => {
  // 首页路径不显示
  return route.path !== '/'
})
const  blackBg = computed(() => route.path === '/followFeed')
// 获取未读消息数量
const fetchUnreadCount = async () => {
    try {
        if (!isMobile()) return
        const userId = store.state.user?.id
        if (!userId) return

        const response = await axios.get(`/notifications/unread-count/${userId}`)
        const chatResp = await axios.get(`/dialog/session/unreadCount/get`)
        if (response.data.code === 200 && chatResp.data.code === 200) {
            notificationStore.setUnreadCount(response.data.data.unreadCount + chatResp.data.data || 0)
        }
    } catch (error) {
        console.error('获取未读消息数量失败:', error)
    }
}

// 初始化
onMounted(() => {
    fetchUnreadCount()
})

</script>

<style scoped>
/* 为底部导航留出空间 */
body {
  padding-bottom: 4rem;
}

/* 确保中间按钮的图标在任何状态下都保持白色 */
.create-button .iconfont {
  color: white !important;
}

/* 确保激活状态下的图标也会变色 */
.nav-item.router-link-exact-active .iconfont {
  color: #f59e0b !important;
}
</style>
