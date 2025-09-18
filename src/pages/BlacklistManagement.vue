<template>
    <div class="min-h-screen bg-gray-50">
        <!-- 顶部导航 -->
        <div class="sticky top-0 z-20 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
            <button class="w-8 h-8 flex items-center justify-center" @click="router.back()">
                <i class="iconfont icon-fanhui1 text-[20px] text-gray-900"></i>
            </button>
            <h1 class="text-lg font-bold text-gray-900">黑名单</h1>
            <div class="w-8 h-8"></div> <!-- 占位 -->
        </div>

        <!-- 黑名单列表 -->
        <div class="py-4">
            <!-- 空状态 -->
            <div v-if="blacklist.length === 0 && !loading" class="flex flex-col items-center justify-center py-12">
                <div class="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <i class="iconfont icon-kongshuju text-3xl text-gray-400"></i>
                </div>
                <p class="text-gray-500">你的黑名单还是空的</p>
                <p class="text-gray-400 text-sm mt-1">添加到黑名单的用户将无法关注你</p>
            </div>

            <!-- 列表内容 -->
            <div v-else>
                <div
                    class="bg-white mb-2"
                    v-for="(user, index) in blacklist"
                    :key="user.id + index"
                >
                    <div class="p-4 flex items-center justify-between">
                        <div class="flex items-center">
                            <img
                                :src="user.avatarUrl"
                                :alt="user.nickname + '的头像'"
                                class="w-10 h-10 rounded-full object-cover"
                            >
                            <div class="ml-3">
                                <p class="text-gray-900 font-medium">{{ user.nickname }}</p>
                                <p class="text-gray-400 text-xs mt-1">拉黑时间: {{ user.blockTime }}</p>
                            </div>
                        </div>
                        <button
                            class="text-red-500 text-sm py-1 px-3 border border-red-500 rounded-full"
                            @click="handleUnblock(user.id)"
                            :disabled="operationLoading[user.id]"
                        >
                            <span v-if="!operationLoading[user.id]">解除拉黑</span>
                            <span v-if="operationLoading[user.id]">处理中...</span>
                        </button>
                    </div>
                </div>

                <!-- 加载状态 -->
                <div v-if="loading && blacklist.length > 0" class="py-4 flex justify-center">
                    <div class="w-6 h-6 border-2 border-gray-300 border-t-red-500 rounded-full animate-spin"></div>
                </div>

                <!-- 没有更多数据 -->
                <div v-if="!hasMore && blacklist.length > 0" class="py-3 text-center text-gray-400 text-sm">
                    没有更多数据了
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { ref, onMounted, onActivated, watch,onUnmounted } from 'vue'
import axios from '@/api'
import { showToast } from '@/utils/toast'

const router = useRouter()

// 黑名单列表数据
const blacklist = ref([])
const loading = ref(false)
const hasMore = ref(true)
const page = ref(1)
const pageSize = ref(10)
const operationLoading = ref({}) // 记录每个用户的操作状态

// 格式化日期
const formatDate = (dateString) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`
}

// 获取黑名单列表
const fetchBlacklist = async (loadMore = false) => {
    // 如果不是加载更多，重置页面
    if (!loadMore) {
        page.value = 1
        blacklist.value = []
        hasMore.value = true
    }

    // 如果没有更多数据或正在加载，直接返回
    if (!hasMore.value || loading.value) return

    loading.value = true
    try {
        const response = await axios.get(`/user/block/list`, {
            params: {
                page: page.value,
                size: pageSize.value
            }
        })

        if (response.data.code === 200) {
            const data = response.data.data.list || []

            // 格式化拉黑时间
            const formattedData = data.map(item => ({
                ...item,
                blockTime: formatDate(item.blockTime)
            }))

            // 如果是加载更多，追加数据，否则替换数据
            if (loadMore) {
                blacklist.value = [...blacklist.value, ...formattedData]
            } else {
                blacklist.value = formattedData
            }

            // 判断是否还有更多数据
            hasMore.value = data.length === pageSize.value
            // 如果有更多数据，准备下一页
            if (hasMore.value) {
                page.value++
            }
        } else {
            showToast('获取黑名单失败')
        }
    } catch (error) {
        console.error('获取黑名单失败:', error)
        showToast('获取黑名单失败，请重试')
    } finally {
        loading.value = false
    }
}

// 解除拉黑
const handleUnblock = async (userId) => {
    // 设置操作状态为加载中
    operationLoading.value[userId] = true

    try {
        const response = await axios.post('/user/block/unblock', {
            targetUserId: userId
        })

        if (response.data.code === 200) {
            showToast('已解除拉黑')
            // 从列表中移除该用户
            blacklist.value = blacklist.value.filter(user => user.id !== userId)
        } else {
            showToast('解除拉黑失败')
        }
    } catch (error) {
        console.error('解除拉黑失败:', error)
        showToast('解除拉黑失败，请重试')
    } finally {
        // 重置操作状态
        operationLoading.value[userId] = false
    }
}

// 监听滚动事件，实现滚动加载
const handleScroll = () => {
    // 如果正在加载或没有更多数据，不执行
    if (loading.value || !hasMore.value) return

    // 计算滚动位置
    const scrollTop = document.documentElement.scrollTop || document.body.scrollTop
    const scrollHeight = document.documentElement.scrollHeight || document.body.scrollHeight
    const clientHeight = document.documentElement.clientHeight || window.innerHeight

    // 当滚动到距离底部200px时，加载更多
    if (scrollTop + clientHeight >= scrollHeight - 200) {
        fetchBlacklist(true)
    }
}

// 页面挂载时初始化
onMounted(() => {
    fetchBlacklist()
    window.addEventListener('scroll', handleScroll)
})

// 页面激活时刷新数据
onActivated(() => {
    fetchBlacklist()
})

// 页面卸载时移除事件监听
onUnmounted(() => {
    window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
/* 加载动画 */
.animate-spin {
    animation: spin 1s linear infinite;
}

@keyframes spin {
    from {
        transform: rotate(0deg);
    }
    to {
        transform: rotate(360deg);
    }
}

/* 按钮样式 */
button:focus {
    outline: none;
}

button:hover:not(:disabled) {
    background-color: rgba(239, 68, 68, 0.1);
}

button:disabled {
    opacity: 0.7;
    cursor: not-allowed;
}
</style>
