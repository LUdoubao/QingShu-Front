<template>
    <!-- 私信图标按钮 -->
    <div class="relative" @click.stop="toggleChats">
        <button class="text-gray-600 hover:text-blue-600 p-2 rounded-full hover:bg-gray-100 transition-colors">
            <i class="iconfont icon-sixin text-lg"></i>
            <span v-if="unreadChatCount > 0" class="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center -mt-1 -mr-1">
        {{ unreadChatCount > 9 ? '9+' : unreadChatCount }}
      </span>
        </button>

        <!-- 私信预览面板 (点击图标弹出) -->
        <div
            v-if="showChats"
            class="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl py-2 z-50 transform transition-all duration-300 origin-top-right max-h-[500px] flex flex-col"
        >
            <!-- 标题栏 -->
            <div class="px-4 py-3 border-b border-gray-200 flex justify-between items-center">
                <h3 class="text-gray-800 font-medium">我的私信</h3>
                <button
                    class="text-gray-500 hover:text-gray-800 transition-colors"
                    @click.stop="showChats = false"
                >
                    <i class="iconfont icon-guanbi"></i>
                </button>
            </div>

            <!-- 私信列表 -->
            <div class="flex-1 overflow-y-auto">
                <div v-if="loadingChats" class="p-6 flex justify-center">
                    <div class="w-6 h-6 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
                </div>

                <div v-else-if="chats.length === 0" class="p-6 text-center text-gray-500">
                    <p>暂无私信</p>
                </div>

                <div v-else>
                    <div
                        v-for="chat in chats"
                        :key="chat.id"
                        class="px-4 py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer flex items-start gap-3"
                        :class="{ 'bg-blue-50': chat.unreadCount > 0 }"
                        @click.stop="openChatDetail(chat)"
                    >
                        <!-- 头像 -->
                        <div class="w-10 h-10 rounded-full overflow-hidden flex-shrink-0">
                            <img :src="chat.targetAvatarUrl" alt="用户头像" class="w-full h-full object-cover">
                        </div>

                        <!-- 内容区域 -->
                        <div class="flex-1 min-w-0">
                            <div class="flex justify-between items-start">
                                <div class="flex items-center gap-1">
                                    <span class="text-gray-800 font-medium text-sm truncate">{{ chat.targetNickname }}</span>
                                    <!-- 认证标识 -->
                                    <i class="iconfont icon-zhengshi text-blue-500 text-xs" v-if="chat.verified"></i>
                                </div>
                                <span class="text-gray-500 text-xs">{{ chat.lastMsgTimeStr }}</span>
                            </div>

                            <!-- 最后一条消息 -->
                            <p class="text-gray-500 text-xs mt-1 truncate">
                                {{ chat.isLastMsgOwner ? '我: ' : '' }}{{ chat.lastMsgContent || '无消息内容' }}
                            </p>
                        </div>

                        <!-- 未读提示 -->
                        <span v-if="chat.unreadCount > 0" class="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0 mt-1">
              {{ chat.unreadCount > 9 ? '9+' : chat.unreadCount }}
            </span>
                    </div>
                </div>
            </div>

            <!-- 底部操作栏 -->
            <div class="px-4 py-3 border-t border-gray-200 flex justify-between">
                <button
                    class="text-gray-600 text-sm hover:text-gray-800 transition-colors"
                    @click.stop="viewAllChats"
                >
                    查看全部私信
                </button>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'ChatPreview',
    props: {
        // 私信列表数据
        chats: {
            type: Array,
            default: () => []
        },
        // 加载状态
        loadingChats: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            showChats: false // 控制私信面板显示/隐藏
        }
    },
    computed: {
        // 计算未读私信总数
        unreadChatCount() {
            console.log('chats', this.chats)
            return this.chats.reduce((total, chat) => total + (chat.unreadCount || 0), 0)
        }
    },
    methods: {
        // 切换私信面板显示状态
        toggleChats() {
            this.showChats = !this.showChats
        },
        // 关闭私信面板 - 供父组件调用
        closeChats() {
            this.showChats = false
        },
        // 打开聊天详情
        openChatDetail(chat) {
            this.$emit('open-chat', chat)
            this.showChats = false
        },
        // 跳转到新建私信页面
        goToNewChat() {
            this.$emit('new-chat')
            this.showChats = false
        },
        // 查看全部私信
        viewAllChats() {
            this.$emit('view-all')
            this.showChats = false
        }
    }
}
</script>
