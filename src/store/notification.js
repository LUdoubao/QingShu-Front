import { defineStore } from 'pinia'

export const useNotificationStore = defineStore('notification', {
    state: () => ({
        unreadCount: 0,
        unreadChatCount: 0
    }),
    actions: {
        setUnreadCount(count) {
            this.unreadCount = count
        },
        setUnreadCountChat(count) {
            this.unreadChatCount = count
        },
        decrementUnreadCount() {
            if (this.unreadCount > 0) {
                this.unreadCount--
            }
        },
        decrementUnreadCountChat() {
            if (this.unreadChatCount > 0) {
                this.unreadChatCount--
            }
        },
        incrementUnreadCount() {
            this.unreadCount++
        },
        incrementUnreadCountChat() {
            this.unreadChatCount++
        }
    },
    getters: {
        getUnreadCount: state => state.unreadCount,
        getUnreadCountChat: state => state.unreadChatCount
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