import { defineStore } from 'pinia'

export const useNotificationStore = defineStore('notification', {
  state: () => ({
    unreadCount: 0
  }),
  actions: {
    setUnreadCount(count) {
      console.log('Updating unread count to:', count)
      this.unreadCount = count
    },
    decrementUnreadCount() {
      if (this.unreadCount > 0) {
        this.unreadCount--
      }
    },
    incrementUnreadCount() {
      this.unreadCount++
    }
  },
  // 添加持久化配置（可选）
  persist: {
    enabled: true,
    strategies: [
      {
        key: 'notification',
        storage: localStorage
      }
    ]
  }
})