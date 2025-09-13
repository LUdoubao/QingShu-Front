<template>
    <div class="min-h-screen bg-gray-50 flex flex-col">
        <!-- 1. 顶部导航栏（与关注列表页面视觉统一，抖音简洁风格） -->
        <div class="w-full bg-white border-b border-gray-100 sticky top-0 z-30">
            <div class="flex items-center justify-between h-14 px-4">
                <!-- 返回按钮（复用图标与交互逻辑） -->
                <button
                    class="w-8 h-8 flex items-center justify-center"
                    @click="goBack"
                    title="返回上一页"
                >
                    <i class="iconfont icon-fanhui1 text-lg text-gray-900"></i>
                </button>
                <!-- 页面标题（明确标识粉丝列表） -->
                <h1 class="text-lg font-semibold text-gray-900">粉丝列表</h1>
                <!-- 占位元素（保持导航栏左右平衡，无实际功能） -->
                <div class="w-8 h-8"></div>
            </div>
        </div>

        <!-- 2. 粉丝列表主内容区（核心功能区） -->
        <div class="flex-1 bg-white px-4 py-2">
            <!-- 初始加载状态（列表为空时全屏加载） -->
            <div v-if="followersLoading && followersList.length === 0" class="flex flex-col items-center justify-center min-h-[300px]">
                <div class="w-8 h-8 border-4 border-gray-200 border-t-red-500 rounded-full animate-spin mb-3"></div>
                <p class="text-sm text-gray-500">加载粉丝列表中...</p>
            </div>

            <!-- 无权限查看状态（参照原粉丝列表权限逻辑） -->
            <div v-else-if="!followersPermission" class="py-16 flex flex-col items-center justify-center text-center">
                <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                    <i class="iconfont icon-suo text-gray-400 text-xl"></i>
                </div>
                <h3 class="text-sm font-medium text-gray-900">无法查看粉丝列表</h3>
                <p class="text-xs text-gray-500 mt-1 max-w-xs">该用户的粉丝列表未公开</p>
                <button
                    class="mt-4 px-4 py-1.5 bg-gray-100 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-200 transition-colors"
                    @click="goBack"
                >
                    返回上一页
                </button>
            </div>

            <!-- 空状态（区分当前用户/他人场景，文案适配） -->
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
                <!-- 按钮适配：自己无粉丝时引导发布，他人无粉丝时引导返回 -->
                <button
                    v-if="isCurrentUser"
                    class="mt-4 px-4 py-1.5 bg-red-500 text-white rounded-full text-sm font-medium hover:bg-red-600 transition-colors"
                    @click="navigateToPublish"
                >
                    去发布内容
                </button>
                <button
                    v-else
                    class="mt-4 px-4 py-1.5 bg-gray-100 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-200 transition-colors"
                    @click="goBack"
                >
                    返回上一页
                </button>
            </div>

            <!-- 粉丝列表主体（复用原粉丝列表项结构，优化交互） -->
            <div v-else class="space-y-1">
                <!-- 粉丝列表项（抖音风格横向卡片） -->
                <div
                    v-for="(item, index) in followersList"
                    :key="item.id"
                    class="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-all duration-200"
                >
                    <!-- 用户头像（点击跳转至该粉丝主页） -->
                    <img
                        :src="item.avatarUrl || '/images/default-avatar.jpg'"
                        :alt="item.nickname || item.username"
                        class="w-12 h-12 rounded-full object-cover cursor-pointer"
                        @click="navigateToUserProfile(item.id)"
                    >
                    <!-- 用户信息区（昵称+签名+互相关注标签） -->
                    <div class="flex-1 min-w-0">
                        <!-- 昵称 + 互相关注标签（仅当前用户可见） -->
                        <div class="flex items-center gap-1.5">
                            <h3 class="text-base font-medium text-gray-900 truncate" @click="navigateToUserProfile(item.id)">
                                {{ item.nickname || item.username }}
                            </h3>
                            <!-- 互相关注标签（抖音红色主题，仅自己的粉丝列表显示） -->
                            <span
                                v-if="isCurrentUser && item.follow"
                                class="inline-block px-1.5 py-0.25 bg-red-100 text-red-700 text-[10px] rounded-full"
                            >
                                互相关注
                            </span>
                        </div>
                        <!-- 用户签名（超出截断） -->
                        <p class="text-xs text-gray-500 mt-0.5 truncate">{{ item.signature || '暂无个性签名' }}</p>
                    </div>
                    <!-- 关注/取消关注按钮（仅当前用户可见，状态动态切换） -->
                    <button
                        v-if="isCurrentUser"
                        class="px-3 py-1 rounded-full text-sm font-medium transition-colors"
                        :class="item.follow
                            ? 'border border-gray-300 text-gray-700 hover:bg-gray-100'
                            : 'bg-red-500 text-white hover:bg-red-600'"
                        :disabled="followLoadingIndex === index"
                        @click="handleFollowToggle(item.id, index)"
                    >
                        <!-- 加载状态（单个按钮加载，不影响全局） -->
                        <span v-if="followLoadingIndex === index">
                            <i class="iconfont icon-jiazai animate-spin mr-1 text-xs"></i>处理中
                        </span>
                        <span v-else>{{ item.follow ? '已关注' : '关注' }}</span>
                    </button>
                </div>

                <!-- 加载更多状态（列表底部小加载动画，不遮挡内容） -->
                <div v-if="followersLoading && followersList.length > 0" class="flex items-center justify-center py-6">
                    <div class="w-6 h-6 border-4 border-gray-200 border-t-red-500 rounded-full animate-spin mr-2"></div>
                    <p class="text-xs text-gray-500">加载更多粉丝...</p>
                </div>

                <!-- 无更多数据提示（底部温和提示，不干扰视觉） -->
                <div v-if="!hasMore && followersList.length > 0" class="flex items-center justify-center py-6 text-xs text-gray-400">
                    没有更多粉丝了
                </div>

                <!-- 滚动加载触发点（不可见元素，用于监听滚动位置） -->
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

// 1. 基础实例与路由相关
const router = useRouter()
const store = useStore()
const route = useRoute()

// 2. 粉丝列表核心状态（仅保留粉丝相关，避免冗余）
const followersList = ref([])        // 粉丝列表数据
const followersLoading = ref(false)  // 列表加载状态（全局）
const followersPermission = ref(true)// 粉丝列表查看权限
const hasMore = ref(true)            // 是否有更多粉丝数据（用于分页）
const currentPage = ref(1)           // 当前页码（默认第一页）
const pageSize = ref(20)             // 每页条数（与后端接口保持一致）
const followLoadingIndex = ref(-1)   // 单个关注按钮加载状态（-1表示无加载）
const loadMoreTrigger = ref(null)    // 滚动加载触发元素（ref绑定）

// 3. 计算属性（动态判断状态，避免硬编码）
const targetUserId = computed(() => route.params.userId) // 目标用户ID（从路由参数获取）
// 判断是否为当前用户的粉丝列表（自己/他人区分）
const isCurrentUser = computed(() => {
    // 处理可能的类型不一致（如字符串/数字ID）
    return String(store.state.user?.id) === String(targetUserId.value)
})

// 4. 页面导航方法（统一路由跳转逻辑）
/**
 * 返回上一页
 */
const goBack = () => {
    router.back()
}

/**
 * 跳转到内容发布页（仅当前用户无粉丝时使用）
 */
const navigateToPublish = () => {
    router.push('/quotes/create')
}

/**
 * 跳转到指定用户的主页
 * @param {number/string} userId - 目标用户ID
 */
const navigateToUserProfile = (userId) => {
    // 避免自己跳转自己的主页
    if (String(userId) === String(targetUserId.value)) return
    router.push(`/user/profile/${userId}`)
}

// 5. 核心业务逻辑（复用原粉丝列表接口逻辑，适配独立页面）
/**
 * 获取粉丝列表数据
 * @param {boolean} isLoadMore - 是否为加载更多（默认false：初始加载）
 */
const fetchFollowersList = async (isLoadMore = false) => {
    // 防止重复加载：加载中或无更多数据时，不发起请求
    if (followersLoading.value && isLoadMore) return
    if (!hasMore.value && isLoadMore) return

    // 开始加载（设置加载状态）
    followersLoading.value = true
    try {
        // 调用粉丝列表接口（与原用户主页粉丝列表接口一致）
        const response = await axios.get(`/user/relations/followers`, {
            params: {
                targetUserId: targetUserId.value, // 目标用户ID（粉丝所属用户）
                page: currentPage.value,          // 当前页码
                size: pageSize.value              // 每页条数
            }
        })

        // 接口成功处理
        if (response.data.code === 200) {
            const { list, total } = response.data.data || {}
            // 格式化粉丝数据：补充默认值，避免渲染错误
            const formattedList = (list || []).map(item => ({
                id: item.id || '',
                nickname: item.nickname || item.username || '未知用户',
                username: item.username || '',
                avatarUrl: item.avatarUrl || '/images/default-avatar.jpg',
                signature: item.signature || '',
                follow: item.follow || false, // 是否互相关注（自己的粉丝列表才会有该字段）
                // 可扩展：添加粉丝等级、关注时间等字段（根据接口返回补充）
            }))

            // 处理加载模式：初始加载/加载更多
            if (isLoadMore) {
                // 加载更多：拼接现有列表
                followersList.value = [...followersList.value, ...formattedList]
            } else {
                // 初始加载：覆盖现有列表
                followersList.value = formattedList
            }

            // 判断是否还有更多数据（当前列表长度 < 总数据量）
            hasMore.value = followersList.value.length < total

            // 加载更多时，页码递增（初始加载不递增，默认第一页）
            if (isLoadMore && hasMore.value) {
                currentPage.value += 1
            }
        } else {
            // 接口返回错误：标记无权限
            followersPermission.value = false
            showToast('获取粉丝列表失败：' + (response.data.message || '权限不足'))
        }
    } catch (error) {
        // 网络异常或接口报错处理
        followersPermission.value = false
        console.error('粉丝列表接口请求异常:', error)
        showToast(error.response?.data?.message || '加载失败，请检查网络后重试')
    } finally {
        // 结束加载（无论成功失败，都关闭加载状态）
        followersLoading.value = false
    }
}

/**
 * 关注/取消关注粉丝（单个粉丝操作）
 * @param {number/string} userId - 粉丝用户ID
 * @param {number} index - 列表项索引（用于标记加载状态）
 */
const handleFollowToggle = async (userId, index) => {
    // 防止重复点击：当前按钮加载中时，不处理新请求
    if (followLoadingIndex.value === index) return

    // 获取当前粉丝项数据
    const currentFollower = followersList.value[index]
    // 设置当前按钮加载状态
    followLoadingIndex.value = index

    try {
        if (currentFollower.follow) {
            // 场景1：已关注 → 取消关注
            await axios.post(`/user/relations/unfollow?targetUserId=${userId}`)
            // 更新列表项状态：取消互相关注
            followersList.value[index].follow = false
            showToast('取消关注成功')
        } else {
            // 场景2：未关注 → 关注
            await axios.post(`/user/relations/follow?targetUserId=${userId}`)
            // 更新列表项状态：标记为已关注（可能成为互相关注）
            followersList.value[index].follow = true
            showToast('关注成功')
        }
    } catch (error) {
        // 操作失败处理：提示错误，不更新状态
        console.error('关注/取消关注操作失败:', error)
        showToast(error.response?.data?.message || '操作失败，请稍后再试')
    } finally {
        // 结束加载：重置按钮加载状态
        followLoadingIndex.value = -1
    }
}

// 6. 滚动分页监听（复用关注列表的IntersectionObserver逻辑）
/**
 * 初始化滚动加载监听
 * 当触发元素进入视口时，自动加载更多数据
 */
const initScrollObserver = () => {
    // 确保触发元素已挂载
    if (!loadMoreTrigger.value) return

    // 创建IntersectionObserver实例
    const observer = new IntersectionObserver(
        (entries) => {
            const entry = entries[0]
            // 条件：触发元素进入视口 + 有更多数据 + 不在加载中
            if (entry.isIntersecting && hasMore.value && !followersLoading.value) {
                // 加载更多数据
                fetchFollowersList(true)
            }
        },
        { rootMargin: '100px 0px' } // 提前100px触发加载（提升用户体验）
    )

    // 开始监听触发元素
    observer.observe(loadMoreTrigger.value)

    // 组件卸载时：停止监听，避免内存泄漏
    onUnmounted(() => {
        if (loadMoreTrigger.value) {
            observer.unobserve(loadMoreTrigger.value)
        }
    })
}

// 7. 初始化与监听（确保页面数据正确加载）
/**
 * 页面初始化逻辑：重置状态 + 加载初始数据 + 初始化滚动监听
 */
const initPage = async () => {
    // 重置状态：避免路由参数变化时，数据残留
    followersList.value = []
    currentPage.value = 1
    hasMore.value = true
    followersPermission.value = true

    // 加载初始粉丝数据（第一页）
    await fetchFollowersList()

    // 初始化滚动加载监听
    initScrollObserver()
}

// 监听路由参数变化（如从A用户粉丝列表切换到B用户）
watch(targetUserId, initPage, { immediate: true })

// 组件挂载时：执行初始化逻辑
onMounted(initPage)
</script>

<style scoped>
/* 1. 基础动画（复用抖音风格加载动画） */
@keyframes spin {
    to { transform: rotate(360deg); }
}
.animate-spin {
    animation: spin 1s linear infinite;
}

/* 2. 列表项交互优化（抖音风格：hover轻微右移 + 背景色变化） */
.hover\:bg-gray-50:hover {
    background-color: rgba(0, 0, 0, 0.02);
    transform: translateX(2px);
}

/* 3. 按钮交互反馈（点击时轻微缩放，模拟原生APP触感） */
button:active {
    transform: scale(0.95);
    transition: transform 0.1s ease;
}

/* 4. 移动端适配（针对小屏幕优化布局与字体） */
@media (max-width: 768px) {
    /* 列表项内边距调整：适配小屏幕触控 */
    .p-3 {
        padding: 12px;
    }
    /* 字体大小适配：小屏幕显示更清晰 */
    .text-base {
        font-size: 14px;
    }
    .text-sm {
        font-size: 13px;
    }
    .text-xs {
        font-size: 12px;
    }
    /* 头像大小调整：适配小屏幕触控区域 */
    .w-12.h-12 {
        width: 40px;
        height: 40px;
    }
}

/* 5. 加载更多与空状态样式（保持视觉统一） */
.py-6 {
    padding-top: 16px;
    padding-bottom: 16px;
}

/* 6. 顶部导航栏样式优化（抖音风格：淡色边框 + 无阴影） */
.border-b.border-gray-100 {
    border-bottom-color: rgba(0, 0, 0, 0.05);
}

/* 7. 列表项截断优化（确保长文本不溢出） */
.truncate {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
</style>
