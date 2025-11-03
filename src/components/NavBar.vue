<template>
    <nav class="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
         :class="isMobile ? 'bg-white shadow-sm' : 'bg-white shadow-md'">
        <div class="container mx-auto px-4 md:px-6">
            <!-- PC端与移动端导航高度区分 -->
            <div class="flex items-center justify-between" :class="isMobile ? 'h-2' : 'h-12'">
                <!-- PC端Logo与导航栏 -->
                <div class="hidden md:flex items-center">
                    <router-link to="/" class="text-blue-600 text-2xl font-bold mr-8 flex items-center">
                        <div class="w-8 h-8 mr-2"></div>
                        <span>青书</span>
                    </router-link>
                    <div class="flex space-x-6">
                        <router-link
                            to="/quotes"
                            class="nav-link text-gray-800 hover:text-blue-600 transition-colors duration-300 flex items-center gap-1.5"
                            exact-active-class="active"
                        >
                            <i class="iconfont icon-faxian1"></i>
                            发现
                        </router-link>
                        <router-link
                            to="/followFeed"
                            class="nav-link text-gray-800 hover:text-blue-600 transition-colors duration-300 flex items-center gap-1.5"
                            exact-active-class="active"
                        >
                            <i class="iconfont icon-faxian"></i>
                            动态
                        </router-link>
                        <router-link
                            to="/quotes/manager"
                            class="nav-link text-gray-800 hover:text-blue-600 transition-colors duration-300 flex items-center gap-1.5"
                            active-class="active"
                        >
                            <i class="iconfont icon-guanliyuan_guanliyuanrizhi"></i>
                            管理
                        </router-link>
                        <router-link
                            v-if="isAdmin"
                            to="/quotes/verify"
                            class="nav-link text-gray-800 hover:text-blue-600 transition-colors duration-300 flex items-center gap-1.5"
                            active-class="active"
                        >
                            <i class="iconfont icon-shenhe"></i>
                            审核
                        </router-link>
                        <router-link
                            to="/like/hot"
                            class="nav-link text-gray-800 hover:text-blue-600 transition-colors duration-300 flex items-center gap-1.5"
                            active-class="active"
                        >
                            <i class="iconfont icon-remen"></i>
                            热榜
                        </router-link>
                        <router-link
                            to="/quotes/create"
                            class="nav-link text-gray-800 hover:text-blue-600 transition-colors duration-300 flex items-center gap-1.5"
                            active-class="active"
                        >
                            <i class="iconfont icon-yongyan"></i>
                            发布
                        </router-link>
                    </div>
                </div>

                <!-- PC端搜索框 -->
                <div class="hidden md:flex flex-1 max-w-xl mx-8">
                    <input type="text" placeholder="搜索你感兴趣的内容" class="w-full py-2 px-4 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500">
                </div>

                <!-- PC端功能区域 -->
                <div class="hidden md:flex items-center space-x-4">
                    <!-- 桌面端通知图标 -->
                    <div class="relative group">
                        <button class="text-gray-600 hover:text-blue-600 p-2 rounded-full hover:bg-gray-100 transition-colors" @click.stop="toggleNotifications">
                            <i class="iconfont icon-tongzhi text-lg"></i>
                            <span v-if="unreadCount > 0" class="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center -mt-1 -mr-1">
                            {{ unreadCount > 99 ? '99+' : unreadCount }}
                        </span>
                        </button>
                        <!-- 通知下拉菜单 -->
                        <div
                            v-if="showNotifications"
                            class="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl py-2 z-50 transform opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 origin-top-right"
                            @click.stop
                        >
                            <div class="px-4 py-3 border-b border-gray-200 flex justify-between items-center">
                                <h3 class="text-gray-800 font-medium">通知</h3>
                                <button
                                    class="text-gray-500 text-sm text-blue-600 hover:text-blue-800 transition-colors"
                                    @click="markAllAsRead"
                                    :disabled="unreadCount === 0"
                                    :class="unreadCount === 0 ? 'opacity-70 cursor-not-allowed' : ''"
                                >
                                    全部标记为已读
                                </button>
                            </div>

                            <div v-if="loadingNotifications" class="p-6 flex justify-center">
                                <div class="w-6 h-6 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
                            </div>

                            <div v-else>
                                <div v-if="notifications.length === 0" class="p-6 text-center text-gray-500">
                                    <p>没有新通知</p>
                                </div>

                                <div
                                    v-for="notification in notifications"
                                    :key="notification.id"
                                    class="px-4 py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer"
                                    :class="{ 'bg-blue-50': notification?.status === 'UNREAD' }"
                                    @click="viewNotification(notification)"
                                >
                                    <div class="flex items-start gap-3">
                                        <div class="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                                            <i class="iconfont icon-tongzhi text-blue-600"></i>
                                        </div>
                                        <div class="flex-1 min-w-0">
                                            <div class="text-gray-800 text-sm font-medium truncate">{{ notification?.title || '无标题' }}</div>
                                            <div class="text-gray-500 text-xs mt-1">{{ formatTimeAgo(notification?.createdTime) }}</div>
                                        </div>
                                    </div>
                                </div>

                                <div class="px-4 py-3 text-center">
                                    <router-link
                                        to="/notifications"
                                        @click="showNotifications = false"
                                        class="text-gray-500 text-sm text-blue-600 hover:text-blue-800 transition-colors"
                                    >
                                        查看所有通知
                                    </router-link>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- 私信组件 -->
                    <ChatPreview
                        ref="chatPreviewRef"
                        :chats="chatSessions"
                        :loading-chats="loadingChats"
                        @open-chat="openChatDetail"
                        @new-chat="goToNewChat"
                        @view-all="viewAllChats"
                    />

                    <!-- 桌面端用户菜单 -->
                    <div class="relative group">
                        <div class="flex items-center gap-2 p-1 rounded-full hover:bg-gray-100 transition-all duration-300 cursor-pointer" @click.stop="toggleUserMenu">
                            <button class="w-8 h-8 rounded-full overflow-hidden border-2 border-blue-500">
                                <img :src="userAvatar" alt="用户头像" class="w-full h-full object-cover">
                            </button>
                            <span class="inline-block text-gray-800 text-sm font-medium">{{ displayName || '用户' }}</span>
                        </div>

                        <div
                            v-show="showUserMenu"
                            class="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl py-2 z-50 transform opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 origin-top-right"
                            @click.stop
                        >
                            <div class="px-4 py-3 border-b border-gray-200">
                                <div class="flex items-center gap-3">
                                    <img :src="userAvatar" alt="用户头像" class="w-10 h-10 rounded-full border-2 border-blue-500 object-cover">
                                    <div>
                                        <h2 class="text-gray-800 font-medium">{{ displayName || '未命名用户' }}</h2>
                                        <p v-if="email" class="text-gray-500 text-xs">{{ email }}</p>
                                    </div>
                                </div>
                            </div>

                            <div
                                class=" px-4 py-2.5 text-sm text-gray-800 hover:bg-gray-100 hover:text-blue-600 transition-colors flex items-center gap-2"
                                @click="toPersonalCenter(store.state.user.id)"
                            >
                                <i class="iconfont icon-iconuser text-gray-500"></i> 个人主页
                            </div>

                            <div class="border-t border-gray-200 my-1"></div>

                            <button
                                class="w-full text-left px-4 py-2.5 text-sm text-gray-800 hover:bg-gray-100 hover:text-red-500 transition-colors flex items-center gap-2"
                                @click="logout"
                            >
                                <i class="iconfont icon-logout text-gray-500"></i> 退出登录
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <!-- 移动端中间导航标签 -->
            <div class="md:hidden flex items-center text-gray-950">
                <button
                    class="md:hidden text-gray-800 transition-colors flex items-center justify-center"
                    :class="isMobile ? 'p-1.5 h-8 w-8' : 'p-2'"
                    @click="toggleMobileMenu"
                    v-if="isMobile"
                >
                    <i class="iconfont icon-liebiao mobile-menu-icon text-gray-950"></i>
                </button>
                <div class="flex space-x-6 flex-1 justify-center">
                    <button
                        class="whitespace-nowrap text-gray-800 font-medium py-2 border-b-2 flex items-center"
                        :class="['mobile-tab-text', activeTab === 'follow' ? 'border-red-500 text-red-500' : 'border-transparent']"
                        @click="switchTab('follow')"
                    >
                        <span >关注</span>
                    </button>
                    <button
                        class="whitespace-nowrap text-gray-800 font-medium py-2 border-b-2 flex items-center"
                        :class="['mobile-tab-text', activeTab === 'recommend' ? 'border-red-500 text-red-500' : 'border-transparent']"
                        @click="switchTab('recommend')"
                    >
                        <span >推荐</span>
                    </button>
                    <button
                        class="whitespace-nowrap text-gray-800 font-medium py-2 border-b-2 flex items-center"
                        :class="['mobile-tab-text', activeTab === 'hot' ? 'border-red-500 text-red-500' : 'border-transparent']"
                        @click="switchTab('hot')"
                    >
                        <span >热门</span>
                    </button>
                </div>
                <button
                    class="md:hidden text-gray-950 transition-colors flex items-center justify-center"
                    :class="isMobile ? 'p-1.5 h-8 w-8' : 'p-2'"
                    @click="goToSearch"
                >
                    <i class="iconfont search-icon icon-sousuo "></i>
                </button>
            </div>

            <!-- 移动端侧边菜单 (保持不变) -->
            <div
                class="fixed inset-0 bg-black/50 z-50 transition-opacity duration-300"
                :class="mobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'"
                @click="toggleMobileMenu"
            ></div>

            <div
                class="fixed top-0 left-0 h-full w-4/5 max-w-xs bg-white z-50 transition-transform duration-300 ease-in-out shadow-xl"
                :class="mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'"
            >
                <div class="p-4 border-b">
                    <div class="flex items-center gap-3" @click="toPersonalCenter(store.state.user.id)">
                        <img :src="userAvatar" alt="用户头像" class="w-12 h-12 rounded-full object-cover">
                        <div>
                            <h3 class="font-medium text-gray-800">{{ displayName || '未登录' }}</h3>
                        </div>
                        <i
                            class="iconfont icon-shouqicaidan mobile-menu-icon cursor-pointer text-gray-500 hover:text-gray-800 transition-colors ml-auto"
                            @click.stop="toggleMobileMenu"
                        ></i>
                    </div>
                </div>

                <div class="py-2">
                    <router-link
                        to="/quotes/manager"
                        class="block px-4 py-3 text-gray-800 hover:bg-gray-100 transition-colors duration-300 flex items-center gap-2"
                        active-class="bg-gray-100 text-red-500"
                        @click="toggleMobileMenu"
                    >
                        <i class="iconfont icon-guanliyuan_guanliyuanrizhi"></i>
                        管理
                    </router-link>
                    <router-link
                        to="/user/report/list"
                        class="block px-4 py-3 text-gray-800 hover:bg-gray-100 transition-colors duration-300 flex items-center gap-2"
                        active-class="bg-gray-100 text-red-500"
                        @click="toggleMobileMenu"
                    >
                        <i class="iconfont icon-guanliyuan_guanliyuanrizhi"></i>
                        举报记录
                    </router-link>
                    <router-link
                        v-if="isAdmin"
                        to="/admin/report/list"
                        class="block px-4 py-3 text-gray-800 hover:bg-gray-100 transition-colors duration-300 flex items-center gap-2"
                        active-class="bg-gray-100 text-red-500"
                        @click="toggleMobileMenu"
                    >
                        <i class="iconfont icon-guanliyuan_guanliyuanrizhi"></i>
                        举报管理
                    </router-link>
                    <router-link
                        v-if="isAdmin"
                        to="/quotes/verify"
                        class="block px-4 py-3 text-gray-800 hover:bg-gray-100 transition-colors duration-300 flex items-center gap-2"
                        active-class="bg-gray-100 text-red-500"
                        @click="toggleMobileMenu"
                    >
                        <i class="iconfont icon-shenhe"></i>
                        审核
                    </router-link>
                </div>

                <div class="border-t border-gray-200 my-2"></div>

                <button
                    class="w-full text-left px-4 py-3 text-gray-800 hover:bg-gray-100 transition-colors duration-300 flex items-center gap-2"
                    @click="logout"
                >
                    <i class="iconfont icon-logout"></i> 退出登录
                </button>
            </div>
        </div>
    </nav>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useStore } from 'vuex'
import axios from '@/api'
import { useRoute, useRouter } from 'vue-router'
import { useNotificationStore } from '@/store/notification'
import { useAssistantStore } from '../store/assistantStore';
// 引入私信预览组件
import ChatPreview from './ChatPreview.vue'

const route = useRoute()
const router = useRouter()

const assistantStore = useAssistantStore();
const notificationStore = useNotificationStore()
const store = useStore()

// 移动端相关状态
const isMobile = ref(false)
const mobileMenuOpen = ref(false)
const activeTab = ref('recommend') // 移动端默认选中"推荐"

// 通知相关状态
const showNotifications = ref(false)
const notifications = ref([])
const loadingNotifications = ref(false)
const pollInterval = ref(null)
const pollingIntervalTime = 60000 // 一分钟

// 私信相关状态
const chatSessions = ref([])
const loadingChats = ref(false)
const chatPreviewRef = ref(null)

const unreadCount = computed(() => notificationStore.getUnreadCount)
const unreadChatCount = computed(() => notificationStore.getUnreadCountChat)
const isAdmin = computed(() => store.getters.isAdmin)

// 用户菜单状态
const showUserMenu = ref(false)

// 用户信息
const userAvatar = computed(() => store.state.user?.avatarUrl || '/images/default-avatar.jpg')
const email = computed(() => store.state.user?.email || '')
const favoriteCount = ref(0)

// 检测屏幕尺寸
const checkScreenSize = () => {
    const newIsMobile = window.innerWidth < 768
    isMobile.value = newIsMobile
    // 如果从移动端切换到桌面端，强制关闭菜单
    if (!newIsMobile && mobileMenuOpen.value) {
        mobileMenuOpen.value = false
    }
}

onMounted(() => {
    fetchFavoriteCount()
    checkScreenSize()
    window.addEventListener('resize', checkScreenSize)
    // 禁止移动端横向滚动
    if (isMobile.value) {
        document.documentElement.style.overflowX = 'hidden'
        document.body.style.overflowX = 'hidden'
    }
})

onUnmounted(() => {
    window.removeEventListener('resize', checkScreenSize)
    // 恢复默认设置
    document.documentElement.style.overflowX = ''
    document.body.style.overflowX = ''
})

const fetchFavoriteCount = async () => {
    const userId = store.state.user?.id
    if (!userId) return
    try {
        const response = await axios.get(`/favorite/count?userId=${userId}`)

        if (response.data.code === 200) {
            favoriteCount.value = response.data.data
        }
    } catch (error) {
        console.error('获取收藏数量失败:', error)
    }
}

// 获取私信会话列表
const fetchChatSessions = async () => {
    const userId = store.state.user?.id
    if (!userId) return

    loadingChats.value = true
    try {
        const response = await axios.get(`/dialog/session/list`, {
            params: {
                userId,
                pageNo: 1,
                pageSize: 5
            }
        })

        if (response.data.code === 200) {
            chatSessions.value = response.data.data.records.map(session => ({
                ...session,
                // 补充认证标识字段，根据实际业务调整
                verified: session.targetNickname.includes('AI') || session.targetNickname.includes('官方')
            }))
        }
    } catch (error) {
        console.error('获取私信会话失败:', error)
        chatSessions.value = []
    } finally {
        loadingChats.value = false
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

// 新增过渡状态标志
const userMenuTransition = ref(false);

// 切换用户菜单
const toggleUserMenu = () => {
    // 避免快速点击导致的闪烁
    if (userMenuTransition.value) return;

    userMenuTransition.value = true;
    showUserMenu.value = !showUserMenu.value;

    // 关闭通知菜单
    if (showNotifications.value) {
        showNotifications.value = false;
    }
    if (chatPreviewRef.value) {
        chatPreviewRef.value.closeChats()  // 调用子组件的关闭方法
    }

    // 过渡结束后重置标志
    setTimeout(() => {
        userMenuTransition.value = false;
    }, 200); // 与过渡动画时长一致
}

// 切换移动端菜单
const toggleMobileMenu = () => {
    // 仅在移动端允许切换
    if (isMobile.value) {
        mobileMenuOpen.value = !mobileMenuOpen.value

        // 关闭其他菜单
        if (showNotifications.value) showNotifications.value = false
        if (chatPreviewRef.value) {
            chatPreviewRef.value.closeChats()  // 调用子组件的关闭方法
        }
        if (showUserMenu.value) showUserMenu.value = false

        // 控制页面滚动
        if (mobileMenuOpen.value) {
            document.body.style.overflow = 'hidden'
        } else {
            document.body.style.overflow = ''
        }
    }
}

const toPersonalCenter = async (userId) => {
    console.log('toPersonalCenter', userId)
    showUserMenu.value = false
    await router.push(`/user/profile/${userId}`)
}

// 退出登录
const logout = async () => {
    try {
        // 调用后端退出接口
        await axios.post('/user/logout')
        if (assistantStore) {
            assistantStore.isVisible = false
            console.log('窗口状态', assistantStore.isVisible)
        }
        // 清除本地存储
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        localStorage.removeItem('refreshToken')
        sessionStorage.clear();

        // 重置axios请求头
        delete axios.defaults.headers.common['Authorization']
        delete axios.defaults.headers.common['X-User-Id']
        delete axios.defaults.headers.common['X-User-Role']

        // 重置Vuex状态
        await store.dispatch('logout')

        // 关闭用户菜单和移动端菜单
        showUserMenu.value = false
        mobileMenuOpen.value = false

        // 跳转到登录页
        await router.push('/')

    } catch (error) {
        console.error('退出登录失败:', error)
        // 即使API调用失败，也要清除本地状态
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        localStorage.removeItem('refreshToken')
        sessionStorage.clear();
        if (store) {
            await store.dispatch('logout')
        }
        if (assistantStore) {
            assistantStore.isVisible = false
        }
        mobileMenuOpen.value = false
        await router.push('/')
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
        const chatResp = await axios.get(`/dialog/session/unreadCount/get`)
        if (response.data.code === 200 && chatResp.data.code === 200) {
            notificationStore.setUnreadCount(response.data.data.unreadCount || 0)
            notificationStore.setUnreadCountChat(chatResp.data.data || 0)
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

        const response = await axios.post(`/notifications/latest`, {
            userId,
            page: 1,
            size: 5
        })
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
    // 关闭用户菜单
    if (showUserMenu.value) {
        showUserMenu.value = false
    }
    if (chatPreviewRef.value) {
        chatPreviewRef.value.closeChats()  // 调用子组件的关闭方法
    }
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

// 移动端搜索跳转
const goToSearch = () => {
    router.push('/search')
}

// 移动端切换标签
const switchTab = (tab) => {
    activeTab.value = tab
    // 根据选择的标签跳转到相应页面
    switch (tab) {
        case 'follow':
            router.push('/followFeed')
            break
        case 'recommend':
            router.push('/quotes')
            break
        case 'hot':
            router.push('/like/hot')
            break
    }
}

// 私信相关方法
const openChatDetail = (chat) => {
    // 跳转到聊天详情页
    router.push(`/chat/${chat.targetId}`)
}

const goToNewChat = () => {
    // 跳转到新建私信页
    router.push('/chat/new')
}

const viewAllChats = () => {
    // 跳转到所有私信页
    router.push('/chats')
}

// 初始化
onMounted(() => {
    startPolling()
    // 根据当前路由设置激活的标签
    const currentPath = router.currentRoute.value.path
    if (currentPath === '/followFeed') {
        activeTab.value = 'follow'
    } else if (currentPath === '/quotes') {
        activeTab.value = 'recommend'
    } else if (currentPath === '/like/hot') {
        activeTab.value = 'hot'
    }
})

// 清理
onUnmounted(() => {
    stopPolling()
})

// 监听用户登录状态
watch(() => store.state.user, (newUser) => {
    if (newUser) {
        startPolling()
        // 用户登录后获取私信列表
        fetchChatSessions()
    } else {
        stopPolling()
        notificationStore.setUnreadCount(0)
        chatSessions.value = []
    }
}, { immediate: true })

// 监听窗口大小变化，维护禁止横向滚动状态
watch(isMobile, (newVal) => {
    if (newVal) {
        document.documentElement.style.overflowX = 'hidden'
        document.body.style.overflowX = 'hidden'
    } else {
        document.documentElement.style.overflowX = ''
        document.body.style.overflowX = ''
    }
})

// 监听移动端状态变化，确保菜单状态正确
watch(isMobile, (newIsMobile) => {
    if (!newIsMobile) {
        mobileMenuOpen.value = false
    }
})

// 点击页面其他地方关闭菜单
watch([mobileMenuOpen, showNotifications, showUserMenu,  chatPreviewRef], () => {
    if (mobileMenuOpen.value || showNotifications.value || showUserMenu.value || chatPreviewRef.value) {
        const handleClickOutside = (e) => {
            // 避免在过渡动画中触发
            if (userMenuTransition.value) return;

            const navbar = document.querySelector('nav');
            // 检查点击目标是否在导航栏内
            if (!navbar?.contains(e.target)) {
                mobileMenuOpen.value = false;
                showNotifications.value = false;
                showUserMenu.value = false;
                chatPreviewRef.value.closeChats()
                document.body.style.overflow = '';
                document.removeEventListener('click', handleClickOutside);
                document.removeEventListener('touchstart', handleClickOutside); // 新增移动端触摸事件
            }
        };

        // 同时监听点击和触摸事件
        document.addEventListener('click', handleClickOutside);
        document.addEventListener('touchstart', handleClickOutside);
    }
});
</script>

<style scoped>
/* 知乎风格样式调整 */
.nav-link {
    font-size: 0.9rem;
}

.nav-link.active {
    color: #0084ff;
    border-bottom: 2px solid #0084ff;
    padding-bottom: 0.5rem;
}

/* 搜索框样式 */
input[type="text"] {
    font-size: 0.9rem;
}

/* 移动端底部导航图标 */
.iconfont {
    font-size: 1.2rem;
}

/* 标签栏激活样式 */
.border-blue-600 {
    border-color: #0084ff;
}

.text-blue-600 {
    color: #0084ff;
}

/* 调整移动端标签栏滚动 */
.flex.overflow-x-auto {
    scrollbar-width: none;
    -ms-overflow-style: none;
}

.flex.overflow-x-auto::-webkit-scrollbar {
    display: none;
}

/* 原有动画与图标样式保持 */
@keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}

.iconfont {
    font-family: "iconfont" !important;
    font-style: normal;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
}

.mobile-menu-icon, .search-icon {
    font-size: 1.25rem;
}

.mobile-tab-text {
    font-size: 1rem;
}

@keyframes slideIn {
    from { transform: translateX(-100%); }
    to { transform: translateX(0); }
}

@keyframes slideOut {
    from { transform: translateX(0); }
    to { transform: translateX(-100%); }
}
</style>