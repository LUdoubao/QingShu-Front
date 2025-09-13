<template>
    <div class="min-h-screen bg-gray-50 flex flex-col">
        <!-- 1. 顶部导航栏（简洁抖音风格） -->
        <div class="w-full bg-white border-b border-gray-100 sticky top-0 z-30">
            <div class="flex items-center justify-between h-14 px-4">
                <!-- 返回按钮 -->
                <button
                    class="w-8 h-8 flex items-center justify-center"
                    @click="goBack"
                >
                    <i class="iconfont icon-fanhui1 text-lg text-gray-900"></i>
                </button>
                <!-- 页面标题 -->
                <h1 class="text-lg font-semibold text-gray-900">关注列表</h1>
                <!-- 占位按钮（保持布局平衡） -->
                <div class="w-8 h-8"></div>
            </div>
        </div>

        <!-- 2. 关注列表主内容区 -->
        <div class="flex-1 bg-white px-4 py-2">
            <!-- 加载状态 -->
            <div v-if="followingLoading && followingList.length === 0" class="flex flex-col items-center justify-center min-h-[300px]">
                <div class="w-8 h-8 border-4 border-gray-200 border-t-red-500 rounded-full animate-spin mb-3"></div>
                <p class="text-sm text-gray-500">加载关注列表中...</p>
            </div>

            <!-- 无权限状态 -->
            <div v-else-if="!followingPermission" class="py-16 flex flex-col items-center justify-center text-center">
                <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                    <i class="iconfont icon-suo text-gray-400 text-xl"></i>
                </div>
                <h3 class="text-sm font-medium text-gray-900">无法查看关注列表</h3>
                <p class="text-xs text-gray-500 mt-1 max-w-xs">该用户的关注列表未公开</p>
                <button
                    class="mt-4 px-4 py-1.5 bg-gray-100 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-200 transition-colors"
                    @click="goBack"
                >
                    返回上一页
                </button>
            </div>

            <!-- 空状态 -->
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
                <button
                    v-else
                    class="mt-4 px-4 py-1.5 bg-gray-100 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-200 transition-colors"
                    @click="goBack"
                >
                    返回上一页
                </button>
            </div>

            <!-- 关注列表 -->
            <div v-else class="space-y-1">
                <!-- 列表项（抖音风格横向卡片） -->
                <div
                    v-for="(item, index) in followingList"
                    :key="item.id"
                    class="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-all duration-200"
                >
                    <!-- 用户头像 -->
                    <img
                        :src="item.avatarUrl || '/images/default-avatar.jpg'"
                        :alt="item.nickname || item.username"
                        class="w-12 h-12 rounded-full object-cover"
                        @click="navigateToUserProfile(item.id)"
                    >
                    <!-- 用户信息 -->
                    <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-1">
                            <h3 class="text-base font-medium text-gray-900 truncate">{{ item.nickname || item.username }}</h3>
                        </div>
                        <!-- 用户签名 -->
                        <p class="text-xs text-gray-500 mt-0.5 truncate">{{ item.signature || '暂无签名' }}</p>
                    </div>
                    <!-- 只有自己能取消关注 -->
                    <button
                        v-if="isCurrentUser"
                        class="px-3 py-1 border border-gray-300 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-100 transition-colors"
                        @click="handleFollowToggle(item.id, index)"
                    >
                        已关注
                    </button>
                </div>

                <!-- 加载更多状态 -->
                <div v-if="followingLoading && followingList.length > 0" class="flex items-center justify-center py-6">
                    <div class="w-6 h-6 border-4 border-gray-200 border-t-red-500 rounded-full animate-spin mr-2"></div>
                    <p class="text-xs text-gray-500">加载更多...</p>
                </div>

                <!-- 无更多数据 -->
                <div v-if="!hasMore && followingList.length > 0" class="flex items-center justify-center py-6 text-xs text-gray-400">
                    没有更多关注了
                </div>

                <!-- 滚动加载触发点（不可见） -->
                <div ref="loadMoreTrigger" class="h-1"></div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useStore } from 'vuex'
import { useRoute, useRouter } from 'vue-router'
import axios from '@/api'
import { showToast } from '@/utils/toast'

// 基础实例
const router = useRouter()
const store = useStore()
const route = useRoute()

// 关注列表核心状态（仅保留关注相关）
const followingList = ref([])       // 关注列表数据
const followingLoading = ref(false) // 加载状态
const followingPermission = ref(true)// 查看权限
const hasMore = ref(true)           // 是否有更多数据
const currentPage = ref(1)          // 当前页码
const pageSize = ref(20)            // 每页条数
const followLoadingIndex = ref(-1)  // 按钮加载中索引（区分不同列表项）
const loadMoreTrigger = ref(null)   // 滚动加载触发元素

// 计算属性
const targetUserId = computed(() => route.params.userId) // 目标用户ID
const isCurrentUser = computed(() => String(store.state.user?.id) === String(targetUserId.value)) // 是否当前用户

// 页面导航
const goBack = () => {
    router.back()
}

const navigateToDiscover = () => {
    router.push('/quotes')
}

const navigateToUserProfile = (userId) => {
    if (String(userId) === String(targetUserId.value)) return
    router.push(`/user/profile/${userId}`)
}

// 获取关注列表数据（核心接口）
const fetchFollowingList = async (isLoadMore = false) => {
    // 加载更多时不重复请求
    if (followingLoading.value && isLoadMore) return
    // 无更多数据时停止请求
    if (!hasMore.value && isLoadMore) return

    followingLoading.value = true
    try {
        const response = await axios.get(`/user/relations/following`, {
            params: {
                userId: targetUserId.value,
                page: currentPage.value,
                size: pageSize.value
            }
        })

        if (response.data.code === 200) {
            const { list, total } = response.data.data
            // 处理列表数据（添加关注状态标识）
            const formattedList = list.map(item => ({
                ...item,
                isFollowing: isCurrentUser.value
                    ? true // 自己的关注列表默认都是已关注
                    : item.follow || false // 他人列表需接口返回关注状态
            }))

            // 加载更多/初始加载处理
            if (isLoadMore) {
                followingList.value = [...followingList.value, ...formattedList]
            } else {
                followingList.value = formattedList
            }

            // 判断是否有更多数据
            hasMore.value = followingList.value.length < total
            // 页码递增（仅加载更多时）
            if (isLoadMore) {
                currentPage.value += 1
            }
        } else {
            followingPermission.value = false
            showToast('获取关注列表失败')
        }
    } catch (error) {
        followingPermission.value = false
        console.error('获取关注列表接口异常:', error)
        showToast(error.response?.data?.message || '加载失败，请稍后再试')
    } finally {
        followingLoading.value = false
    }
}

// 关注/取消关注切换
const handleFollowToggle = async (userId, index) => {
    // 防止重复点击
    if (followLoadingIndex.value === index) return

    const currentItem = followingList.value[index]
    followLoadingIndex.value = index

    try {
        if (currentItem.isFollowing) {
            // 取消关注
            await axios.post(`/user/relations/unfollow?targetUserId=${userId}`)
            // 从列表中移除（自己的关注列表）
            if (isCurrentUser.value) {
                followingList.value = followingList.value.filter(item => item.id !== userId)
            } else {
                // 他人列表仅更新状态
                followingList.value[index].isFollowing = false
            }
            showToast('取消关注成功')
        } else {
            // 关注
            await axios.post(`/user/relations/follow?targetUserId=${userId}`)
            followingList.value[index].isFollowing = true
            showToast('关注成功')
        }
    } catch (error) {
        console.error('关注状态切换失败:', error)
        showToast(error.response?.data?.message || '操作失败，请重试')
    } finally {
        followLoadingIndex.value = -1
    }
}

// 滚动加载监听（IntersectionObserver）
const initScrollObserver = () => {
    if (!loadMoreTrigger.value) return

    const observer = new IntersectionObserver(
        (entries) => {
            const entry = entries[0]
            // 触发元素进入视口且有更多数据时加载
            if (entry.isIntersecting && hasMore.value && !followingLoading.value) {
                fetchFollowingList(true)
            }
        },
        { rootMargin: '100px 0px' } // 提前100px触发加载
    )

    observer.observe(loadMoreTrigger.value)

    // 组件卸载时停止监听
    onUnmounted(() => {
        if (loadMoreTrigger.value) {
            observer.unobserve(loadMoreTrigger.value)
        }
    })
}

// 初始化加载
const init = async () => {
    // 重置状态
    followingList.value = []
    currentPage.value = 1
    hasMore.value = true
    followingPermission.value = true

    // 加载初始数据
    await fetchFollowingList()

    // 初始化滚动监听
    initScrollObserver()
}

// 监听目标用户ID变化（路由参数变化时重新加载）
watch(targetUserId, init, { immediate: true })

// 组件挂载时初始化
onMounted(init)
</script>

<style scoped>
/* 基础动画 */
@keyframes spin {
    to { transform: rotate(360deg); }
}

.animate-spin {
    animation: spin 1s linear infinite;
}

/* 列表项交互优化（抖音风格） */
.hover\:bg-gray-50:hover {
    background-color: rgba(0, 0, 0, 0.02);
    transform: translateX(2px);
}

/* 按钮点击反馈 */
button:active {
    transform: scale(0.95);
    transition: transform 0.1s ease;
}

/* 移动端适配 */
@media (max-width: 768px) {
    /* 调整列表项内边距和字体大小 */
    .p-3 {
        padding: 12px;
    }
    .text-base {
        font-size: 14px;
    }
    .text-sm {
        font-size: 13px;
    }
    .text-xs {
        font-size: 12px;
    }
    /* 头像大小调整 */
    .w-12.h-12 {
        width: 40px;
        height: 40px;
    }
}

/* 加载更多样式优化 */
.py-6 {
    padding-top: 16px;
    padding-bottom: 16px;
}

/* 顶部导航栏阴影优化（抖音风格） */
.border-b.border-gray-100 {
    border-bottom-color: rgba(0, 0, 0, 0.05);
}
</style>
