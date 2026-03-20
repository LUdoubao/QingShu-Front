<template>
    <nav v-if="visible" class="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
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
                            全部
                        </router-link>
                        <router-link
                            to="/quoteRecommend"
                            class="nav-link text-gray-800 hover:text-blue-600 transition-colors duration-300 flex items-center gap-1.5"
                            exact-active-class="active"
                        >
                            <i class="iconfont icon-faxian1"></i>
                            推荐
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
                            to="/topicList"
                            class="nav-link text-gray-800 hover:text-blue-600 transition-colors duration-300 flex items-center gap-1.5"
                            exact-active-class="active"
                        >
                            <i class="iconfont icon-huati"></i>
                            话题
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
                        <router-link
                            to="/creator/center"
                            class="nav-link text-gray-800 hover:text-blue-600 transition-colors duration-300 flex items-center gap-1.5"
                            active-class="active"
                        >
                            <i class="iconfont icon-guanliyuan_guanliyuanrizhi"></i>
                            创作者中心
                        </router-link>
                    </div>
                </div>

                <!-- 重构后的PC端搜索框 -->
                <div class="hidden md:block flex-1 max-w-xl mx-8 relative" :class="searchPanelOpen ? 'z-50' : ''">
                    <div class="relative">
                        <input
                            v-model="keyword"
                            type="text"
                            placeholder="搜索你感兴趣的内容"
                            class="w-full py-2 px-4 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                            @focus="openSearchPanel"
                            @input="handleInput"
                            @keydown.enter="performSearch"
                        >

                        <!-- 搜索按钮（最右侧） -->
                        <button
                            @click="performSearch"
                            class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-blue-600"
                        >
                            <i class="iconfont icon-sousuo"></i>
                        </button>

                        <!-- 清除按钮（搜索按钮左侧） -->
                        <button
                            v-if="keyword"
                            @click="clearKeyword"
                            class="absolute right-10 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                        >
                            <i class="iconfont icon-guanbi"></i>
                        </button>
                    </div>

                    <!-- 搜索面板（保持不变） -->
                    <div
                        v-if="searchPanelOpen"
                        class="absolute left-0 right-0 mt-1 bg-white rounded-lg shadow-lg overflow-hidden z-50"
                    >
                        <!-- 搜索类型选择器 -->
                        <div v-if="searching" class="bg-white border-b border-gray-100 px-4">
                            <div class="flex overflow-x-auto py-2 space-x-4 no-scrollbar">
                                <button
                                    @click="changeType('quote')"
                                    :class="currentType === 'quote' ? 'text-red-500 font-medium' : 'text-gray-500'"
                                    class="whitespace-nowrap pb-1"
                                >
                                    文案
                                </button>
                            </div>
                        </div>

                        <!-- 搜索历史区 -->
                        <div v-if="!searching && !hasSuggestions" class="p-4">
                            <div class="flex justify-between items-center mb-4">
                                <h2 class="text-base font-bold text-gray-900">搜索历史</h2>

                                <!-- 一键删除按钮 -->
                                <button
                                    @click="showClearHistoryConfirm = true"
                                    class="text-red-500 text-sm flex items-center"
                                >
                                    <i class="fa fa-trash-o mr-1"></i>
                                    一键删除
                                </button>
                            </div>

                            <!-- 历史记录列表 -->
                            <div v-if="searchHistory.length > 0" class="grid grid-cols-2 gap-2 px-2">
                                <div
                                    v-for="(item, index) in searchHistory"
                                    :key="index"
                                    @click="searchWithKeyword(item.keyword)"
                                    class="h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm text-gray-900 cursor-pointer"
                                    :title="item.keyword"
                                >
                                    {{ item.keyword }}
                                </div>
                            </div>

                            <!-- 无历史记录提示 -->
                            <div v-else class="text-center py-8">
                                <p class="text-gray-400 text-sm">暂无搜索历史</p>
                            </div>
                        </div>

                        <!-- 搜索建议区 -->
                        <div v-if="!searching && hasSuggestions" class="bg-white">
                            <div
                                v-for="(item, index) in suggestions"
                                :key="index"
                                class="border-b border-gray-100 last:border-0"
                            >
                                <button
                                    @click="searchWithKeyword(item.content)"
                                    class="w-full flex items-center justify-between p-4 text-left"
                                >
                                    <div class="flex items-center">
                                        <!-- 类型标签 -->
                                        <span
                                            class="text-xs px-2 py-1 rounded mr-3"
                                            :class="getTagClass(item.type)"
                                        >
                        {{ item.typeText }}
                      </span>

                                        <!-- 建议内容（带高亮） -->
                                        <span class="text-sm text-gray-900 flex-1">
                            <span
                                v-for="(part, i) in item.highlightedContent"
                                :key="i"
                                :class="part.highlight ? 'text-red-500' : ''"
                            >
                              {{ part.text }}
                            </span>
                        </span>
                                    </div>

                                    <!-- 右侧图标 -->
                                    <div class="flex items-center text-gray-400">
                                        <i class="fa fa-search mr-3"></i>
                                        <i class="fa fa-angle-right"></i>
                                    </div>
                                </button>
                            </div>
                        </div>
                    </div>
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
                                            <div class="text-gray-500 text-xs mt-1">{{ $formatDateTime(notification?.createdTime) }}</div>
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

            <!-- 移动端中间导航标签（核心修改：支持横向滑动） -->
            <div class="md:hidden flex items-center text-gray-950 relative">
                <!-- 左侧菜单按钮 -->
                <button
                    class="md:hidden text-gray-800 transition-colors flex items-center justify-center z-10"
                    :class="isMobile ? 'p-1.5 h-8 w-8' : 'p-2'"
                    @click="toggleMobileMenu"
                    v-if="isMobile"
                >
                    <i class="iconfont icon-liebiao mobile-menu-icon text-gray-950"></i>
                </button>

                <!-- 标签栏滑动容器（大厂核心设计：外层限制宽度，内层可滑动） -->
                <div class="flex-1 overflow-x-auto scrollbar-hidden relative -ml-10 pl-10 -mr-10 pr-10">
                    <div class="flex space-x-6 py-2 whitespace-nowrap" style="padding-bottom: 4px;">
                        <!-- 基础标签 -->
                        <button
                            class="whitespace-nowrap text-gray-800 font-medium py-2 border-b-2 flex items-center"
                            :class="['mobile-tab-text', activeTab === 'follow' ? 'border-red-500 text-red-500' : 'border-transparent']"
                            @click="switchTab('follow')"
                        >
                            <span>关注</span>
                        </button>
                        <button
                            class="whitespace-nowrap text-gray-800 font-medium py-2 border-b-2 flex items-center"
                            :class="['mobile-tab-text', activeTab === 'all' ? 'border-red-500 text-red-500' : 'border-transparent']"
                            @click="switchTab('all')"
                        >
                            <span>全部</span>
                        </button>
                        <button
                            class="whitespace-nowrap text-gray-800 font-medium py-2 border-b-2 flex items-center"
                            :class="['mobile-tab-text', activeTab === 'recommend' ? 'border-red-500 text-red-500' : 'border-transparent']"
                            @click="switchTab('recommend')"
                        >
                            <span>推荐</span>
                        </button>
                        <button
                            class="whitespace-nowrap text-gray-800 font-medium py-2 border-b-2 flex items-center"
                            :class="['mobile-tab-text', activeTab === 'hot' ? 'border-red-500 text-red-500' : 'border-transparent']"
                            @click="switchTab('hot')"
                        >
                            <span>热门</span>
                        </button>
                        <!-- 扩展标签（演示多标签滑动） -->
                        <button
                            class="whitespace-nowrap text-gray-800 font-medium py-2 border-b-2 flex items-center"
                            :class="['mobile-tab-text', activeTab === 'topic' ? 'border-red-500 text-red-500' : 'border-transparent']"
                            @click="switchTab('topic')"
                        >
                            <span>话题</span>
                        </button>
                        <button
                            class="whitespace-nowrap text-gray-800 font-medium py-2 border-b-2 flex items-center"
                            :class="['mobile-tab-text', activeTab === 'creator' ? 'border-red-500 text-red-500' : 'border-transparent']"
                            @click="switchTab('creator')"
                        >
                            <span>创作中心</span>
                        </button>
                    </div>
                </div>

                <!-- 右侧搜索按钮 -->
                <button
                    class="md:hidden text-gray-950 transition-colors flex items-center justify-center z-10"
                    :class="isMobile ? 'p-1.5 h-8 w-8' : 'p-2'"
                    @click="goToSearch"
                >
                    <i class="iconfont search-icon icon-sousuo "></i>
                </button>
            </div>

            <!-- 移动端侧边菜单 -->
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
                        to="/creator/center"
                        class="block px-4 py-3 text-gray-800 hover:bg-gray-100 transition-colors duration-300 flex items-center gap-2"
                        active-class="bg-gray-100 text-red-500"
                        @click="toggleMobileMenu"
                    >
                        <i class="iconfont icon-guanliyuan_guanliyuanrizhi"></i>
                        创作者中心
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

        <!-- 清空历史确认弹窗 -->
        <div v-if="showClearHistoryConfirm" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" >
            <div class="bg-white rounded-lg w-full max-w-xs transform transition-all duration-300 scale-100">
                <div class="p-6 text-center">
                    <p class="text-gray-900 text-base">确定清空所有搜索历史？</p>
                </div>

                <div class="flex border-t border-gray-100">
                    <button
                        @click="showClearHistoryConfirm = false"
                        class="flex-1 py-3 text-gray-900 text-base hover:bg-gray-50 transition-colors"
                    >
                        取消
                    </button>

                    <button
                        @click="clearSearchHistory"
                        class="flex-1 py-3 text-red-500 text-base border-l border-gray-100 hover:bg-gray-50 transition-colors"
                    >
                        确定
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
import { useAssistantStore } from '../store/assistantStore';
// 引入私信预览组件
import ChatPreview from './ChatPreview.vue'
import {showToast} from "@/utils/toast.js";

const router = useRouter()

const props = defineProps({
    visible: {
        type: Boolean,
        default: true
    }
});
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
const chatPreviewRef = ref(null)

// 搜索相关状态
const keyword = ref('')
const searchHistory = ref([])
const suggestions = ref([])
const searchPanelOpen = ref(false)
const searching = ref(false)
const showClearHistoryConfirm = ref(false)
const debounceTimer = ref(null)
const currentType = ref('quote') // 搜索类型

const unreadCount = computed(() => notificationStore.getUnreadCount)
const isAdmin = computed(() => store.getters.isAdmin)
const hasSuggestions = computed(() => suggestions.value.length > 0)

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
    checkScreenSize()
    window.addEventListener('resize', checkScreenSize)
    // 禁止移动端横向滚动
    if (isMobile.value) {
        document.documentElement.style.overflowX = 'hidden'
        document.body.style.overflowX = 'hidden'
    }

    // 初始化搜索历史
    initSearchHistory()
})

onUnmounted(() => {
    window.removeEventListener('resize', checkScreenSize)
    // 恢复默认设置
    document.documentElement.style.overflowX = ''
    document.body.style.overflowX = ''
})

// 初始化搜索历史
const initSearchHistory = async () => {
    // 从本地存储加载搜索历史
    const savedHistory = localStorage.getItem('searchHistory')
    if (savedHistory) {
        try {
            searchHistory.value = JSON.parse(savedHistory)
        } catch (e) {
            console.error('Failed to parse search history', e)
            localStorage.removeItem('searchHistory')
        }
    } else {
        // 从接口获取搜索历史
        await getSearchHistory()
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

    // 关闭通知菜单和搜索面板
    if (showNotifications.value) {
        showNotifications.value = false;
    }
    if (searchPanelOpen.value) {
        searchPanelOpen.value = false;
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

        // 关闭其他菜单和搜索面板
        if (showNotifications.value) showNotifications.value = false
        if (searchPanelOpen.value) searchPanelOpen.value = false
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
        searchPanelOpen.value = false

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
        searchPanelOpen.value = false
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
        if (response.data.code === 200) {
            notificationStore.setUnreadCount(response.data.data.unreadCount || 0)
        }
        if (chatResp.data.code === 200) {
            notificationStore.setUnreadCountChat(chatResp.data.data || 0)
        }
    } catch (error) {
        throw  error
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
                    title: generateNotificationTitle(noti), // 调用封装的方法生成标题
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
const generateNotificationTitle = (noti) => {
    // 若原有标题存在，直接返回
    if (noti.title) {
        return noti.title;
    }

    // 提取操作用户名（处理可能的空值）
    const operatorName = noti?.content?.operatorUserName || '有人';

    // 根据action类型生成对应标题
    const actionTitleMap = {
        'QUOTE_COMMENT': `${operatorName}评论了你的内容`,
        'LIKE_QUOTE': `${operatorName}点赞了你的内容`,
        'LIKE_COMMENT': `${operatorName}点赞了你的评论`,
        'REPLY_COMMENT': `${operatorName}回复了你的评论`,
    };

    // 若匹配不到具体action，返回默认标题
    return actionTitleMap[noti.action] || `${operatorName}与你互动了`;
};
// 切换通知显示
const toggleNotifications = async () => {
    showNotifications.value = !showNotifications.value
    // 关闭用户菜单和搜索面板
    if (showUserMenu.value) {
        showUserMenu.value = false
    }
    if (searchPanelOpen.value) {
        searchPanelOpen.value = false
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
        const response =  await axios.post('/notifications/batch-read', [])
        if (response.data.code === 200) {
            notifications.value.forEach(n => n.status = 'READ')
            notificationStore.setUnreadCount(0)
            showToast('全部通知已标记为已读')
        }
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



// 移动端搜索跳转
const goToSearch = () => {
    router.push('/search')
}

// 移动端切换标签（扩展支持新标签）
const switchTab = (tab) => {
    activeTab.value = tab
    // 根据选择的标签跳转到相应页面
    switch (tab) {
        case 'follow':
            router.push('/followFeed')
            break
        case 'all':
            router.push('/quotes')
            break
        case 'recommend':
            router.push('/quoteRecommend')
            break
        case 'hot':
            router.push('/like/hot')
            break
        case 'topic': // 新增话题标签跳转
            router.push('/topicList')
            break
        case 'creator': // 新增创作者标签跳转
            router.push('/creator/center')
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

// 搜索相关方法
const openSearchPanel = () => {
    searchPanelOpen.value = true
    // 关闭其他菜单
    if (showUserMenu.value) {
        showUserMenu.value = false
    }
    if (showNotifications.value) {
        showNotifications.value = false
    }
    if (chatPreviewRef.value) {
        chatPreviewRef.value.closeChats()
    }
}

// 处理输入事件（带防抖）
const handleInput = (e) => {
    // 清除之前的定时器
    if (debounceTimer.value) {
        clearTimeout(debounceTimer.value)
    }

    // 设置新的定时器（300ms防抖）
    debounceTimer.value = setTimeout(() => {
        const value = e.target.value.trim()
        if (value) {
            suggestions.value = []
            // fetchSuggestions(value)
        } else {
            suggestions.value = []
        }
    }, 300)
}

// 清除关键词
const clearKeyword = () => {
    keyword.value = ''
    suggestions.value = []
    // 清除防抖定时器
    if (debounceTimer.value) {
        clearTimeout(debounceTimer.value)
    }
}

// 获取搜索历史
const getSearchHistory = async () => {
    try {
        const response = await axios.get('/search/history')
        if (response.data.code === 200) {
            searchHistory.value = response.data.data
        }
    } catch (error) {
        console.error('获取搜索历史失败:', error)
    }
}

// 获取搜索建议
const fetchSuggestions = async (keyword) => {
    try {
        // 模拟API请求延迟
        await new Promise(resolve => setTimeout(resolve, 100))

        // 模拟返回数据
        const mockData = {
            code: 200,
            data: {
                user: [
                    { id: 1, nickname: `用户${keyword}` },
                    { id: 2, nickname: `创作者${keyword}` },
                    { id: 3, nickname: `${keyword}达人` }
                ],
                quote: [
                    { id: 101, content: `这是包含${keyword}的文案内容，非常精彩` },
                    { id: 102, content: `${keyword}相关的示例引文，值得一读` },
                    { id: 103, content: `关于${keyword}的经典句子，广为流传` }
                ],
                tag: [
                    { id: 201, name: `${keyword}标签` },
                    { id: 202, name: `热门${keyword}` },
                    { id: 203, name: `精选${keyword}` }
                ],
                category: [
                    { id: 301, name: `${keyword}分类` },
                    { id: 302, name: `${keyword}合集` }
                ]
            }
        }

        // 处理建议数据，添加高亮和类型信息
        const processedSuggestions = []

        // 处理用户建议
        mockData.data.user.forEach(item => {
            processedSuggestions.push({
                type: 'user',
                typeText: '用户',
                content: item.nickname,
                highlightedContent: getHighlightedParts(item.nickname, keyword)
            })
        })

        // 处理文案建议
        mockData.data.quote.forEach(item => {
            processedSuggestions.push({
                type: 'quote',
                typeText: '文案',
                content: item.content,
                highlightedContent: getHighlightedParts(item.content, keyword)
            })
        })

        // 处理标签建议
        mockData.data.tag.forEach(item => {
            processedSuggestions.push({
                type: 'tag',
                typeText: '标签',
                content: item.name,
                highlightedContent: getHighlightedParts(item.name, keyword)
            })
        })

        // 处理分类建议
        mockData.data.category.forEach(item => {
            processedSuggestions.push({
                type: 'category',
                typeText: '分类',
                content: item.name,
                highlightedContent: getHighlightedParts(item.name, keyword)
            })
        })

        // 限制最多10条建议
        suggestions.value = processedSuggestions.slice(0, 10)
    } catch (error) {
        console.error('Error fetching suggestions:', error)
    }
}

// 获取带高亮的文本片段
const getHighlightedParts = (text, keyword) => {
    if (!keyword) return [{ text, highlight: false }]

    const parts = []
    let remainingText = text
    let index = remainingText.indexOf(keyword)

    while (index !== -1) {
        // 关键词前的部分
        if (index > 0) {
            parts.push({ text: remainingText.substring(0, index), highlight: false })
        }

        // 关键词部分
        parts.push({
            text: remainingText.substring(index, index + keyword.length),
            highlight: true
        })

        // 更新剩余文本，继续查找
        remainingText = remainingText.substring(index + keyword.length)
        index = remainingText.indexOf(keyword)
    }

    // 添加剩余的文本
    if (remainingText.length > 0) {
        parts.push({ text: remainingText, highlight: false })
    }

    return parts
}

// 获取标签样式类
const getTagClass = (type) => {
    const baseClasses = 'text-white'
    switch (type) {
        case 'user':
            return `${baseClasses} bg-blue-500`
        case 'quote':
            return `${baseClasses} bg-green-500`
        case 'tag':
            return `${baseClasses} bg-purple-500`
        case 'category':
            return `${baseClasses} bg-yellow-500`
        default:
            return `${baseClasses} bg-gray-500`
    }
}

// 执行搜索
const performSearch = async () => {
    const searchWord = keyword.value.trim()
    if (!searchWord) return

    // 隐藏搜索面板，显示搜索结果
    searching.value = true

    try {
        // 更新路由
        await router.push({
            path: '/search',
            query: { keyword: searchWord, type: currentType.value }
        })

        // 保存搜索历史
        saveSearchHistory(searchWord)

        // 重置搜索状态
        keyword.value = ''
        searchPanelOpen.value = false
    } catch (error) {
        console.error('Search error:', error)
    } finally {
        searching.value = false
    }
}

// 使用指定关键词搜索
const searchWithKeyword = (keywordVal) => {
    keyword.value = keywordVal
    performSearch()
}

// 保存搜索历史
const saveSearchHistory = (keyword) => {
    // 去重 - 如果已存在则移除旧的
    const existingIndex = searchHistory.value.findIndex(
        item => item.keyword === keyword
    )

    if (existingIndex !== -1) {
        searchHistory.value.splice(existingIndex, 1)
    }

    // 添加新的搜索记录到最前面
    searchHistory.value.unshift({
        keyword,
        timestamp: new Date().getTime()
    })

    // 限制历史记录数量为20条
    if (searchHistory.value.length > 20) {
        searchHistory.value = searchHistory.value.slice(0, 20)
    }

    // 保存到本地存储
    localStorage.setItem('searchHistory', JSON.stringify(searchHistory.value))
}

// 改变搜索类型
const changeType = (type) => {
    if (currentType.value === type) return
    currentType.value = type
}

// 清空搜索历史
const clearSearchHistory = async () => {
    try {
        const response = await axios.post(`/search/clear`)
        if (response.data.code === 200) {
            searchHistory.value = []
            localStorage.removeItem('searchHistory')
            showClearHistoryConfirm.value = false
        } else {
            console.log('清空失败')
        }
    } catch ( error) {
        console.error('Error clearing search history:', error)
    }
}

// 根据路由更新激活标签
const updateActiveTab = () => {
    const currentPath = router.currentRoute.value.path
    if (currentPath === '/followFeed') {
        activeTab.value = 'follow'
    } else if (currentPath === '/quotes') {
        activeTab.value = 'all'
    } else if (currentPath === '/quoteRecommend') {
        activeTab.value = 'recommend'
    } else if (currentPath === '/like/hot') {
        activeTab.value = 'hot'
    } else if (currentPath === '/topicList') {
        activeTab.value = 'topic'
    } else if (currentPath === '/creator/center') {
        activeTab.value = 'creator'
    }
}

// 初始化
onMounted(() => {
    startPolling()
    // 根据当前路由设置激活的标签
    updateActiveTab()
})

// 监听路由变化，更新激活标签
watch(() => router.currentRoute.value.path, () => {
    updateActiveTab()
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
        console.log('用户已注销')
        notificationStore.setUnreadCount(0)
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

// 点击页面其他地方关闭菜单和搜索面板
watch([mobileMenuOpen, showNotifications, showUserMenu, searchPanelOpen], () => {
    if (mobileMenuOpen.value || showNotifications.value || showUserMenu.value || searchPanelOpen.value) {
        const handleClickOutside = (e) => {
            // 避免在过渡动画中触发
            if (userMenuTransition.value) return;

            const navbar = document.querySelector('nav');
            // 检查点击目标是否在导航栏内
            if (!navbar?.contains(e.target)) {
                mobileMenuOpen.value = false;
                showNotifications.value = false;
                showUserMenu.value = false;
                searchPanelOpen.value = false;
                if (chatPreviewRef.value) {
                    chatPreviewRef.value.closeChats()
                }
                document.body.style.overflow = '';
                document.removeEventListener('click', handleClickOutside);
                document.removeEventListener('touchstart', handleClickOutside);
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
    font-family: "iconfont" !important;
    font-style: normal;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    font-size: 1.2rem;
}

/* 标签栏激活样式 */
.border-blue-600 {
    border-color: #0084ff;
}

.text-blue-600 {
    color: #0084ff;
}

/* 核心：移动端标签栏滑动样式（大厂规范） */
.scrollbar-hidden {
    /* 隐藏滚动条但保留滑动功能 - 兼容多浏览器 */
    scrollbar-width: none; /* Firefox */
    -ms-overflow-style: none; /* IE/Edge */
    -webkit-overflow-scrolling: touch; /* iOS弹性滚动，提升手感 */
}

.scrollbar-hidden::-webkit-scrollbar {
    display: none; /* Chrome/Safari */
}

/* 标签栏容器优化 */
.flex-1.overflow-x-auto {
    /* 消除滚动容器的内边距影响，让滑动更自然 */
    margin: 0 -8px;
    padding: 0 8px;
}

/* 标签样式优化 */
.mobile-tab-text {
    font-size: 1rem;
    /* 增加点击区域，提升移动端交互体验 */
    padding: 0 4px;
    min-width: max-content;
}

/* 原有动画与图标样式保持 */
@keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}

.mobile-menu-icon, .search-icon {
    font-size: 1.25rem;
}

@keyframes slideIn {
    from { transform: translateX(-100%); }
    to { transform: translateX(0); }
}

@keyframes slideOut {
    from { transform: translateX(0); }
    to { transform: translateX(-100%); }
}

/* 搜索相关样式 */
.no-scrollbar {
    scrollbar-width: none;
    -ms-overflow-style: none;
}

.no-scrollbar::-webkit-scrollbar {
    display: none;
}

.icon-search-button {
    font-size: 1rem;
}
</style>