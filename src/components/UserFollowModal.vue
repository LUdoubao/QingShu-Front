<template>
    <!-- 粉丝/关注列表整合弹窗（PC端居中） -->
    <div
        v-if="modelValue"
        class="fixed inset-0 bg-black/50 z-80 flex justify-center items-center"
        @click="closeRelationModal"
    >
        <!-- 弹窗主体：统一样式，页签切换+内容区域 -->
        <div
            class="bg-white rounded-lg max-w-lg w-full max-h-[80vh] overflow-y-auto z-90 shadow-lg transition-all duration-300"
            :class="{ 'opacity-100 scale-100': modelValue, 'opacity-0 scale-95': !modelValue }"
            @click.stop
        >
            <!-- 1. 弹窗头部：关闭按钮 + 标题 -->
            <div class="sticky top-0 z-20 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
                <button class="w-8 h-8 flex items-center justify-center text-gray-900 hover:text-gray-600 transition-colors" @click="closeRelationModal">
                    <i class="iconfont icon-guanbi text-[24px]"></i>
                </button>
                <h1 class="text-lg font-bold text-gray-900">粉丝/关注列表</h1>
                <div class="w-8 h-8"></div> <!-- 占位保持对称 -->
            </div>

            <!-- 2. 页签切换区域（粉丝/关注切换 + 展示父组件传递的数量） -->
            <div class="sticky top-14 z-10 bg-white border-b border-gray-100 flex">
                <button
                    class="flex-1 py-3 text-sm font-medium transition-colors relative"
                    :class="currentTab === 'followers' ? 'text-red-500' : 'text-gray-500'"
                    @click="switchTab('followers')"
                >
                    <!-- 展示粉丝数：格式“粉丝（数量）” -->
                    粉丝（{{ followerCount }}）
                    <!-- 激活状态下划线 -->
                    <div
                        v-if="currentTab === 'followers'"
                        class="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-red-500 rounded-full"
                    ></div>
                </button>
                <button
                    class="flex-1 py-3 text-sm font-medium transition-colors relative"
                    :class="currentTab === 'following' ? 'text-red-500' : 'text-gray-500'"
                    @click="switchTab('following')"
                >
                    <!-- 展示关注数：格式“关注（数量）” -->
                    关注（{{ followingCount }}）
                    <!-- 激活状态下划线 -->
                    <div
                        v-if="currentTab === 'following'"
                        class="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-red-500 rounded-full"
                    ></div>
                </button>
            </div>

            <!-- 3. 内容区域：根据页签切换渲染对应列表（内容不变） -->
            <div class="px-4 py-2">
                <!-- 粉丝列表内容（复用原有粉丝列表逻辑） -->
                <div v-if="currentTab === 'followers'">
                    <!-- 粉丝加载状态（初始加载） -->
                    <div v-if="followersLoading && followersList.length === 0" class="flex flex-col items-center justify-center min-h-[200px]">
                        <div class="w-8 h-8 border-4 border-gray-200 border-t-red-500 rounded-full animate-spin mb-3"></div>
                        <p class="text-sm text-gray-500">加载粉丝列表中...</p>
                    </div>

                    <!-- 粉丝无权限状态 -->
                    <div v-else-if="!followersPermission" class="py-16 flex flex-col items-center justify-center text-center">
                        <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                            <i class="iconfont icon-suo text-gray-400 text-xl"></i>
                        </div>
                        <h3 class="text-sm font-medium text-gray-900">无法查看粉丝列表</h3>
                        <p class="text-xs text-gray-500 mt-1 max-w-xs">该用户的粉丝列表未公开</p>
                    </div>

                    <!-- 粉丝空状态 -->
                    <div v-else-if="followersList.length === 0 && !followersLoading" class="py-16 flex flex-col items-center justify-center text-center">
                        <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                            <i class="iconfont icon-fensi text-gray-400 text-xl"></i>
                        </div>
                        <h3 class="text-sm font-medium text-gray-900">
                            {{ isCurrentUser ? '还没有粉丝' : '该用户暂无粉丝' }}
                        </h3>
                        <p class="text-xs text-gray-500 mt-1 max-w-xs">
                            {{ isCurrentUser ? '发布优质内容，吸引更多粉丝关注' : '该用户暂时没有粉丝关注' }}
                        </p>
                        <button
                            v-if="isCurrentUser"
                            class="mt-4 px-4 py-1.5 bg-red-500 text-white rounded-full text-sm font-medium hover:bg-red-600 transition-colors"
                            @click="navigateToPublish"
                        >
                            去发布内容
                        </button>
                    </div>

                    <!-- 粉丝列表主体 -->
                    <div v-else class="space-y-1">
                        <div
                            v-for="(item, index) in followersList"
                            :key="'follower-' + item.id + index"
                            class="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-all duration-200"
                        >
                            <!-- 粉丝头像 -->
                            <img
                                :src="item.avatarUrl || '/images/default-avatar.jpg'"
                                :alt="item.nickname || item.username"
                                class="w-12 h-12 rounded-full object-cover cursor-pointer"
                                @click="navigateToUserProfile(item.id)"
                            >
                            <!-- 粉丝信息 -->
                            <div class="flex-1 min-w-0">
                                <div class="flex items-center gap-1.5">
                                    <h3 class="text-base font-medium text-gray-900 truncate" @click="navigateToUserProfile(item.id)">
                                        {{ item.nickname || item.username }}
                                    </h3>
                                    <span
                                        v-if="isCurrentUser && item.follow"
                                        class="inline-block px-1.5 py-0.25 bg-red-100 text-red-700 text-[10px] rounded-full"
                                    >
                    互相关注
                  </span>
                                </div>
                                <p class="text-xs text-gray-500 mt-0.5 truncate">{{ item.signature || '暂无个性签名' }}</p>
                            </div>
                            <!-- 粉丝关注/取消关注按钮 -->
                            <button
                                v-if="isCurrentUser"
                                class="px-3 py-1 rounded-full text-sm font-medium transition-colors"
                                :class="item.follow
                  ? 'border border-gray-300 text-gray-700 hover:bg-gray-100'
                  : 'bg-red-500 text-white hover:bg-red-600'"
                                :disabled="followLoadingIndex === 'follower-' + index"
                                @click="handleFollowerToggle(item.id, index, 'followers')"
                            >
                <span v-if="followLoadingIndex === 'follower-' + index">
                  <i class="iconfont icon-jiazai animate-spin mr-1 text-xs"></i>处理中
                </span>
                                <span v-else>{{ item.follow ? '已关注' : '关注' }}</span>
                            </button>
                        </div>

                        <!-- 粉丝加载更多 -->
                        <div v-if="followersLoading && followersList.length > 0" class="flex items-center justify-center py-6">
                            <div class="w-6 h-6 border-4 border-gray-200 border-t-red-500 rounded-full animate-spin mr-2"></div>
                            <p class="text-xs text-gray-500">加载更多粉丝...</p>
                        </div>

                        <!-- 粉丝无更多数据 -->
                        <div v-if="!hasMoreFollowers && followersList.length > 0" class="flex items-center justify-center py-6 text-xs text-gray-400">
                            没有更多粉丝了
                        </div>

                        <!-- 粉丝滚动加载触发点 -->
                        <div ref="followersLoadMoreTrigger" class="h-1"></div>
                    </div>
                </div>

                <!-- 关注列表内容（复用原有关注列表逻辑） -->
                <div v-if="currentTab === 'following'">
                    <!-- 关注加载状态（初始加载） -->
                    <div v-if="followingLoading && followingList.length === 0" class="flex flex-col items-center justify-center min-h-[200px]">
                        <div class="w-8 h-8 border-4 border-gray-200 border-t-red-500 rounded-full animate-spin mb-3"></div>
                        <p class="text-sm text-gray-500">加载关注列表中...</p>
                    </div>

                    <!-- 关注无权限状态 -->
                    <div v-else-if="!followingPermission" class="py-16 flex flex-col items-center justify-center text-center">
                        <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                            <i class="iconfont icon-suo text-gray-400 text-xl"></i>
                        </div>
                        <h3 class="text-sm font-medium text-gray-900">无法查看关注列表</h3>
                        <p class="text-xs text-gray-500 mt-1 max-w-xs">该用户的关注列表未公开</p>
                    </div>

                    <!-- 关注空状态 -->
                    <div v-else-if="followingList.length === 0 && !followingLoading" class="py-16 flex flex-col items-center justify-center text-center">
                        <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                            <i class="iconfont icon-guanzhu text-gray-400 text-xl"></i>
                        </div>
                        <h3 class="text-sm font-medium text-gray-900">
                            {{ isCurrentUser ? '还没有关注任何人' : '该用户未关注任何人' }}
                        </h3>
                        <p class="text-xs text-gray-500 mt-1 max-w-xs">
                            {{ isCurrentUser ? '关注感兴趣的人，获取最新动态' : '该用户暂时没有关注' }}
                        </p>
                        <button
                            v-if="isCurrentUser"
                            class="mt-4 px-4 py-1.5 bg-red-500 text-white rounded-full text-sm font-medium hover:bg-red-600 transition-colors"
                            @click="navigateToDiscover"
                        >
                            去发现
                        </button>
                    </div>

                    <!-- 关注列表主体 -->
                    <div v-else class="space-y-1">
                        <div
                            v-for="(item, index) in followingList"
                            :key="'following-' + item.id + index"
                            class="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-all duration-200"
                        >
                            <!-- 关注用户头像 -->
                            <img
                                :src="item.avatarUrl || '/images/default-avatar.jpg'"
                                :alt="item.nickname || item.username"
                                class="w-12 h-12 rounded-full object-cover cursor-pointer"
                                @click="navigateToUserProfile(item.id)"
                            >
                            <!-- 关注用户信息 -->
                            <div class="flex-1 min-w-0">
                                <div class="flex items-center gap-1">
                                    <h3 class="text-base font-medium text-gray-900 truncate">{{ item.nickname || item.username }}</h3>
                                </div>
                                <p class="text-xs text-gray-500 mt-0.5 truncate">{{ item.signature || '暂无签名' }}</p>
                            </div>
                            <!-- 取消关注按钮 -->
                            <button
                                v-if="isCurrentUser"
                                class="px-3 py-1 border border-gray-300 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-100 transition-colors"
                                :disabled="followLoadingIndex === 'following-' + index"
                                @click="handleFollowerToggle(item.id, index, 'following')"
                            >
                <span v-if="followLoadingIndex === 'following-' + index">
                  <i class="iconfont icon-jiazai animate-spin mr-1 text-xs"></i>处理中
                </span>
                                <span v-else>已关注</span>
                            </button>
                        </div>

                        <!-- 关注加载更多 -->
                        <div v-if="followingLoading && followingList.length > 0" class="flex items-center justify-center py-6">
                            <div class="w-6 h-6 border-4 border-gray-200 border-t-red-500 rounded-full animate-spin mr-2"></div>
                            <p class="text-xs text-gray-500">加载更多关注...</p>
                        </div>

                        <!-- 关注无更多数据 -->
                        <div v-if="!hasMoreFollowing && followingList.length > 0" class="flex flex-col items-center justify-center py-6 text-xs text-gray-400">
                            没有更多关注了
                        </div>

                        <!-- 关注滚动加载触发点 -->
                        <div ref="followingLoadMoreTrigger" class="h-1"></div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import axios from '@/api'
import { showToast } from '@/utils/toast'

// 定义Props：新增followerCount（粉丝数）、followingCount（关注数），由父组件传递
const props = defineProps({
    modelValue: {
        type: Boolean,
        default: false
    },
    targetUserId: { // 目标用户ID
        type: [String, Number],
        required: true
    },
    followerCount: { // 粉丝数（父组件传递）
        type: [String, Number],
        default: 0 // 默认值0
    },
    followingCount: { // 关注数（父组件传递）
        type: [String, Number],
        default: 0 // 默认值0
    }
})

// 定义Emits：更新弹窗显隐状态
const emit = defineEmits(['update:modelValue'])

// 基础实例
const router = useRouter()
const store = useStore()

// 页签状态
const currentTab = ref('followers') // 默认选中粉丝页签（followers:粉丝，following:关注）

// 粉丝列表状态
const followersList = ref([])
const followersLoading = ref(false)
const followersPermission = ref(true)
const hasMoreFollowers = ref(true)
const currentPageFollowers = ref(1)
const pageSizeFollowers = ref(20)

// 关注列表状态
const followingList = ref([])
const followingLoading = ref(false)
const followingPermission = ref(true)
const hasMoreFollowing = ref(true)
const currentPageFollowing = ref(1)
const pageSizeFollowing = ref(20)

// 通用状态
const followLoadingIndex = ref(-1) // 关注/取消关注加载状态（格式：tabType-index）
const followersLoadMoreTrigger = ref(null)
const followingLoadMoreTrigger = ref(null)
let followersObserver = null // 粉丝列表滚动监听实例
let followingObserver = null // 关注列表滚动监听实例

// 计算属性
const isCurrentUser = computed(() => {
    return String(store.state.user?.id) === String(props.targetUserId)
})

// 页面导航方法
const closeRelationModal = () => {
    emit('update:modelValue', false)
}

const navigateToPublish = () => {
    closeRelationModal()
    router.push('/quotes/create')
}

const navigateToDiscover = () => {
    closeRelationModal()
    router.push('/quotes')
}

const navigateToUserProfile = (userId) => {
    if (String(userId) === String(props.targetUserId)) return
    closeRelationModal()
    router.push(`/user/profile/${userId}`)
}

// 页签切换方法
const switchTab = (tabType) => {
    currentTab.value = tabType
    // 切换页签后，若对应列表无数据，自动加载初始数据
    if (tabType === 'followers' && followersList.value.length === 0) {
        fetchFollowersList(false)
        initFollowersScrollObserver()
    }
    if (tabType === 'following' && followingList.value.length === 0) {
        fetchFollowingList(false)
        initFollowingScrollObserver()
    }
}

// 粉丝列表数据获取
const fetchFollowersList = async (isLoadMore = false) => {
    if (followersLoading.value && isLoadMore) return
    if (!hasMoreFollowers.value && isLoadMore) return

    followersLoading.value = true
    try {
        const response = await axios.get(`/user/relations/followers`, {
            params: {
                targetUserId: props.targetUserId,
                page: currentPageFollowers.value,
                size: pageSizeFollowers.value
            }
        })

        if (response.data.code === 200) {
            const { list, total } = response.data.data || {}
            const formattedList = (list || []).map(item => ({
                id: item.id || '',
                nickname: item.nickname || item.username || '未知用户',
                username: item.username || '',
                avatarUrl: item.avatarUrl || '/images/default-avatar.jpg',
                signature: item.signature || '',
                follow: item.follow || false
            }))

            if (isLoadMore) {
                followersList.value = [...followersList.value, ...formattedList]
            } else {
                followersList.value = formattedList
            }

            hasMoreFollowers.value = followersList.value.length < total
            if (isLoadMore && hasMoreFollowers.value) {
                currentPageFollowers.value += 1
            }
        } else {
            followersPermission.value = false
            showToast('获取粉丝列表失败：' + (response.data.message || '权限不足'))
        }
    } catch (error) {
        followersPermission.value = false
        console.error('粉丝列表请求异常:', error)
        showToast(error.response?.data?.message || '加载失败，请重试')
    } finally {
        followersLoading.value = false
    }
}

// 关注列表数据获取
const fetchFollowingList = async (isLoadMore = false) => {
    if (followingLoading.value && isLoadMore) return
    if (!hasMoreFollowing.value && isLoadMore) return

    followingLoading.value = true
    try {
        const response = await axios.get(`/user/relations/following`, {
            params: {
                userId: props.targetUserId,
                page: currentPageFollowing.value,
                size: pageSizeFollowing.value
            }
        })

        if (response.data.code === 200) {
            const { list, total } = response.data.data || {}
            const formattedList = (list || []).map(item => ({
                id: item.id || '',
                nickname: item.nickname || item.username || '未知用户',
                username: item.username || '',
                avatarUrl: item.avatarUrl || '/images/default-avatar.jpg',
                signature: item.signature || '',
                isFollowing: isCurrentUser.value ? true : (item.follow || false)
            }))

            if (isLoadMore) {
                followingList.value = [...followingList.value, ...formattedList]
            } else {
                followingList.value = formattedList
            }

            hasMoreFollowing.value = followingList.value.length < total
            if (isLoadMore && hasMoreFollowing.value) {
                currentPageFollowing.value += 1
            }
        } else {
            followingPermission.value = false
            showToast('获取关注列表失败')
        }
    } catch (error) {
        followingPermission.value = false
        console.error('关注列表请求异常:', error)
        showToast(error.response?.data?.message || '加载失败，请重试')
    } finally {
        followingLoading.value = false
    }
}

// 关注/取消关注操作（通用，支持粉丝/关注列表）
const handleFollowerToggle = async (userId, index, tabType) => {
    const loadKey = `${tabType}-${index}`
    if (followLoadingIndex.value === loadKey) return

    followLoadingIndex.value = loadKey
    let targetList = tabType === 'followers' ? followersList.value : followingList.value
    const currentItem = targetList[index]

    try {
        if (tabType === 'followers' ? currentItem.follow : currentItem.isFollowing) {
            // 取消关注
            await axios.post(`/user/relations/unfollow?targetUserId=${userId}`)
            if (tabType === 'followers') {
                targetList[index].follow = false
            } else {
                // 关注列表取消后直接移除该条目
                followingList.value = followingList.value.filter(item => item.id !== userId)
            }
            showToast('取消关注成功')
        } else {
            // 关注（仅粉丝列表支持）
            await axios.post(`/user/relations/follow?targetUserId=${userId}`)
            targetList[index].follow = true
            showToast('关注成功')
        }
    } catch (error) {
        console.error('关注状态切换失败:', error)
        showToast(error.response?.data?.message || '操作失败，请稍后再试')
    } finally {
        followLoadingIndex.value = -1
    }
}

// 粉丝列表滚动加载监听
const initFollowersScrollObserver = () => {
    if (!followersLoadMoreTrigger.value) return

    if (followersObserver) {
        followersObserver.disconnect()
    }

    followersObserver = new IntersectionObserver(
        (entries) => {
            const entry = entries[0]
            if (entry.isIntersecting && hasMoreFollowers.value && !followersLoading.value && currentTab.value === 'followers') {
                fetchFollowersList(true)
            }
        },
        { rootMargin: '100px 0px' }
    )

    followersObserver.observe(followersLoadMoreTrigger.value)
}

// 关注列表滚动加载监听
const initFollowingScrollObserver = () => {
    if (!followingLoadMoreTrigger.value) return

    if (followingObserver) {
        followingObserver.disconnect()
    }

    followingObserver = new IntersectionObserver(
        (entries) => {
            const entry = entries[0]
            if (entry.isIntersecting && hasMoreFollowing.value && !followingLoading.value && currentTab.value === 'following') {
                fetchFollowingList(true)
            }
        },
        { rootMargin: '100px 0px' }
    )

    followingObserver.observe(followingLoadMoreTrigger.value)
}

// 重置所有状态
const resetAllState = () => {
    // 页签状态
    currentTab.value = 'followers'
    // 粉丝列表状态
    followersList.value = []
    followersLoading.value = false
    followersPermission.value = true
    hasMoreFollowers.value = true
    currentPageFollowers.value = 1
    // 关注列表状态
    followingList.value = []
    followingLoading.value = false
    followingPermission.value = true
    hasMoreFollowing.value = true
    currentPageFollowing.value = 1
    // 通用状态
    followLoadingIndex.value = -1
    // 销毁滚动监听
    if (followersObserver) {
        followersObserver.disconnect()
    }
    if (followingObserver) {
        followingObserver.disconnect()
    }
}

// 初始化逻辑
const init = () => {
    resetAllState()
    // 默认加载粉丝列表
    if (currentTab.value === 'followers') {
        fetchFollowersList(false)
        initFollowersScrollObserver()
    } else {
        fetchFollowingList(false)
        initFollowingScrollObserver()
    }
}

// 监听弹窗显隐状态
watch(() => props.modelValue, (newVal) => {
    if (newVal) {
        init()
    } else {
        resetAllState()
    }
}, { immediate: false })

// 监听目标用户ID变化
watch(() => props.targetUserId, () => {
    if (props.modelValue) {
        init()
    }
})

// 组件卸载时销毁监听
onUnmounted(() => {
    if (followersObserver) {
        followersObserver.disconnect()
    }
    if (followingObserver) {
        followingObserver.disconnect()
    }
})
</script>

<style scoped>
/* 基础动画 */
@keyframes spin {
    to { transform: rotate(360deg); }
}
.animate-spin {
    animation: spin 1s linear infinite;
}

/* PC端弹窗核心样式 */
.opacity-100 {
    opacity: 1;
    transform: scale(1);
}
.opacity-0 {
    opacity: 0;
    transform: scale(0.95);
}
.max-w-lg {
    max-width: 32rem;
}
.max-h-\[80vh\] {
    max-height: 80vh;
}
.overflow-y-auto {
    overflow-y: auto;
}
.shadow-lg {
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1);
}
.rounded-lg {
    border-radius: 0.5rem;
}

/* 页签样式优化 */
.flex-1.py-3 {
    cursor: pointer;
}
.hover\:bg-gray-50:hover {
    background-color: rgba(0, 0, 0, 0.02);
    transform: translateX(2px);
}

/* 按钮点击反馈 */
button:active {
    transform: scale(0.95);
    transition: transform 0.1s ease;
}

/* 列表项适配弹窗 */
.p-3 {
    padding: 0.75rem;
}
.text-base {
    font-size: 0.875rem;
}
.text-sm {
    font-size: 0.75rem;
}
.text-xs {
    font-size: 0.6875rem;
}
.w-12.h-12 {
    width: 2.5rem;
    height: 2.5rem;
}

/* 空状态与加载状态适配 */
.py-16 {
    padding-top: 2rem;
    padding-bottom: 2rem;
}
.py-6 {
    padding-top: 1rem;
    padding-bottom: 1rem;
}

/* 图标样式补充 */
.icon-guanbi, .icon-suo, .icon-fensi, .icon-guanzhu, .icon-jiazai {
    width: 1rem;
    height: 1rem;
}
</style>