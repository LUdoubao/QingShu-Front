<template>
    <!-- 黑名单PC端居中弹窗 -->
    <div
        v-if="modelValue"
        class="fixed inset-0 bg-black/50 z-40 flex justify-center items-center"
        @click="closeBlacklistModal"
    >
        <!-- 弹窗主体：可滚动，适配PC端样式，保留所有列表功能 -->
        <div
            ref="blacklistModalRef"
            class="bg-white rounded-lg max-w-lg w-full max-h-[80vh] overflow-y-auto z-70 shadow-lg transition-all duration-300"
            :class="{ 'opacity-100 scale-100': modelValue, 'opacity-0 scale-95': !modelValue }"
            @click.stop
        >
            <!-- 弹窗头部：关闭按钮 + 标题（替换原有全屏导航） -->
            <div class="sticky top-0 z-10 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
                <button class="w-8 h-8 flex items-center justify-center" @click="closeBlacklistModal">
                    <i class="iconfont icon-guanbi text-[20px] text-gray-900"></i>
                </button>
                <h1 class="text-lg font-bold text-gray-900">黑名单</h1>
                <div class="w-8 h-8"></div> <!-- 占位 -->
            </div>

            <!-- 黑名单列表：放入弹窗内，保留原有结构 -->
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
                        class="bg-white mb-2 mx-2 rounded-lg border border-gray-100"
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
    </div>
</template>

<script setup>
import { ref, onMounted, onActivated, onUnmounted, watch } from 'vue'
import axios from '@/api'
import { showToast } from '@/utils/toast'

// 定义Props：控制黑名单弹窗显隐（由隐私设置弹窗通过v-model控制）
const props = defineProps({
    modelValue: {
        type: Boolean,
        default: false
    }
})

// 定义Emits：更新弹窗显隐状态
const emit = defineEmits(['update:modelValue'])

// 弹窗DOM引用（用于监听弹窗内部滚动，实现加载更多）
const blacklistModalRef = ref(null)

// 黑名单列表数据（保留原有状态）
const blacklist = ref([])
const loading = ref(false)
const hasMore = ref(true)
const page = ref(1)
const pageSize = ref(10)
const operationLoading = ref({}) // 记录每个用户的操作状态

// 格式化日期（保留原有逻辑）
const formatDate = (dateString) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`
}

// 获取黑名单列表（保留原有逻辑）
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

// 解除拉黑（保留原有逻辑）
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

// 滚动加载改造：监听弹窗内部滚动（替换原有window滚动，适配弹窗场景）
const handleScroll = () => {
    if (!blacklistModalRef.value) return
    // 如果正在加载或没有更多数据，不执行
    if (loading.value || !hasMore.value) return

    // 计算弹窗内部滚动位置（而非window滚动）
    const modalEl = blacklistModalRef.value
    const scrollTop = modalEl.scrollTop
    const scrollHeight = modalEl.scrollHeight
    const clientHeight = modalEl.clientHeight

    // 当滚动到弹窗距离底部50px时，加载更多（适配弹窗场景，调整距离）
    if (scrollTop + clientHeight >= scrollHeight - 50) {
        fetchBlacklist(true)
    }
}

// 关闭黑名单弹窗
const closeBlacklistModal = () => {
    emit('update:modelValue', false)
}

// 页面挂载/弹窗显示时初始化
onMounted(() => {
    // 弹窗显示时加载数据
    if (props.modelValue) {
        fetchBlacklist()
    }
    // 给弹窗添加内部滚动监听（替换window监听）
    if (blacklistModalRef.value) {
        blacklistModalRef.value.addEventListener('scroll', handleScroll)
    }
})

// 弹窗激活时刷新数据
onActivated(() => {
    if (props.modelValue) {
        fetchBlacklist()
    }
})

// 页面卸载时移除滚动监听
onUnmounted(() => {
    if (blacklistModalRef.value) {
        blacklistModalRef.value.removeEventListener('scroll', handleScroll)
    }
})

// 监听弹窗显隐状态，显示时加载/刷新数据
watch(() => props.modelValue, (newVal) => {
    if (newVal) {
        fetchBlacklist()
    }
})
</script>

<style scoped>
/* 加载动画（保留原有样式） */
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

/* 按钮样式（保留原有样式） */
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

/* PC端弹窗核心样式（补充） */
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

/* 图标样式补充 */
.icon-guanbi {
    width: 20px;
    height: 20px;
}

.icon-kongshuju {
    width: 32px;
    height: 32px;
}
</style>