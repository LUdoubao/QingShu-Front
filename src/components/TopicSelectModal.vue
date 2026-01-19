<template>
    <!-- 弹窗遮罩层 -->
    <div
        v-if="visible"
        class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-6"
        @click.self="handleMaskClick"
    >
        <!-- 弹窗主体 - PC端适配 -->
        <div class="bg-white rounded-xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl animate-fadeIn">
            <!-- 弹窗头部 -->
            <div class="border-b border-gray-100 px-6 py-4 flex justify-between items-center">
                <h3 class="text-lg font-medium text-gray-900">选择话题</h3>
                <div class="flex items-center gap-3">
                    <button
                        class="text-blue-600 hover:text-blue-800 transition-colors font-medium px-4 py-1.5"
                        @click="confirmSelection"
                    >
                        完成
                    </button>
                    <button
                        class="text-gray-500 hover:text-gray-700 transition-colors"
                        @click="handleClose"
                    >
                        <i class="iconfont icon-guanbi text-xl"></i>
                    </button>
                </div>
            </div>

            <!-- 弹窗内容区（可滚动） -->
            <div class="flex-1 overflow-y-auto p-6">
                <!-- 搜索输入框 -->
                <div class="relative mb-6">
                    <input
                        v-model="searchQuery"
                        type="text"
                        placeholder="搜索话题"
                        class="w-full pl-10 pr-14 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm"
                        @input="handleSearch"
                    >
                    <i class="iconfont icon-sousuo absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>

                    <!-- 取消按钮 - 仅在有搜索内容时显示 -->
                    <button
                        v-if="searchQuery"
                        class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors text-sm"
                        @click="handleCancelSearch"
                    >
                        取消
                    </button>
                </div>

                <!-- 话题列表、加载状态或空状态 -->
                <div>
                    <!-- 加载状态 -->
                    <div v-if="isLoading" class="space-y-2">
                        <div class="flex items-center justify-between p-3 rounded-lg bg-gray-50 animate-pulse">
                            <div class="flex items-center gap-3">
                                <div class="w-6 h-6 bg-gray-200 rounded-full"></div>
                                <div class="h-5 bg-gray-200 rounded w-24"></div>
                            </div>
                            <div class="w-5 h-5 bg-gray-200 rounded-full"></div>
                        </div>
                        <div class="flex items-center justify-between p-3 rounded-lg bg-gray-50 animate-pulse" style="animation-delay: 100ms">
                            <div class="flex items-center gap-3">
                                <div class="w-6 h-6 bg-gray-200 rounded-full"></div>
                                <div class="h-5 bg-gray-200 rounded w-32"></div>
                            </div>
                            <div class="w-5 h-5 bg-gray-200 rounded-full"></div>
                        </div>
                        <div class="flex items-center justify-between p-3 rounded-lg bg-gray-50 animate-pulse" style="animation-delay: 200ms">
                            <div class="flex items-center gap-3">
                                <div class="w-6 h-6 bg-gray-200 rounded-full"></div>
                                <div class="h-5 bg-gray-200 rounded w-28"></div>
                            </div>
                            <div class="w-5 h-5 bg-gray-200 rounded-full"></div>
                        </div>
                    </div>

                    <!-- 话题列表 -->
                    <div v-else-if="filteredTopics.length > 0" class="space-y-2">
                        <div
                            v-for="topic in filteredTopics"
                            :key="topic.id"
                            class="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors w-full"
                            @click="toggleTopicSelection(topic)"
                        >
                            <div class="flex items-center gap-3">
                                <i class="iconfont icon-huati text-blue-700 text-xl"></i>
                                <span class="text-gray-800">{{ topic.name }}</span>
                            </div>
                            <i
                                class="iconfont icon-duigou text-blue-600"
                                v-if="isTopicSelected(topic.id)"
                            ></i>
                        </div>
                    </div>

                    <!-- 空状态提示 -->
                    <div v-else class="flex flex-col items-center justify-center py-16 text-center">
                        <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                            <i class="iconfont icon-kongshuju text-gray-400 text-2xl"></i>
                        </div>
                        <p class="text-gray-500 mb-4">
                            {{ searchQuery ? '没有找到相关话题' : '暂无话题数据' }}
                        </p>
                        <button
                            class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                            @click="clickCreateTopicModal"
                        >
                            <i class="iconfont icon-add"></i>
                            <span>新增话题</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- 新增话题子弹窗 -->
        <div v-if="showCreateTopicModal" class="fixed inset-0 bg-black/50 z-60 flex items-center justify-center p-4">
            <div class="bg-white rounded-xl w-full max-w-md p-6 shadow-xl animate-fadeIn">
                <h3 class="text-lg font-medium text-gray-900 mb-4">新增话题</h3>
                <input
                    v-model="newTopicName"
                    type="text"
                    placeholder="请输入话题名称"
                    class="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm mb-4"
                    @keyup.enter="saveNewTopic"
                >
                <div class="flex justify-end gap-3">
                    <button
                        class="px-4 py-2 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                        @click="showCreateTopicModal = false"
                    >
                        取消
                    </button>
                    <button
                        class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        @click="saveNewTopic"
                        :disabled="!newTopicName.trim()"
                    >
                        保存
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, watch, nextTick, onUnmounted, watchEffect } from 'vue'
import axios from '@/api'
import { showToast } from '@/utils/toast'

// 组件Props - 定义外部传入的参数（适配话题）
const props = defineProps({
    // 控制弹窗显示/隐藏
    visible: {
        type: Boolean,
        default: false
    },
    // 初始选中的话题ID数组
    initialTopicIds: {
        type: Array,
        default: () => []
    },
    // 最多可选择的话题数量（话题通常最多选1个）
    maxSelect: {
        type: Number,
        default: 1
    }
})

// 组件Emits - 定义向外触发的事件
const emit = defineEmits(['close', 'confirm'])

// 话题相关状态（全量替换标签为话题）
const topics = ref([])
const searchQuery = ref('')
const filteredTopics = ref([])
const selectedTopics = ref([])
const originalTopics = ref([])
const isLoading = ref(true)

// 新增话题相关状态
const showCreateTopicModal = ref(false)
const newTopicName = ref('')

// 防抖函数（带取消功能）
const debounce = (func, delay = 300) => {
    let timer = null
    const debounced = (...args) => {
        if (timer) clearTimeout(timer)
        timer = setTimeout(() => {
            func.apply(this, args)
            timer = null
        }, delay)
    }

    debounced.cancel = () => {
        if (timer) {
            clearTimeout(timer)
            timer = null
        }
    }

    return debounced
}

// 加载话题列表（替换接口为话题接口）
const fetchTopics = async (searchText = '') => {
    try {
        isLoading.value = true

        // 构造请求参数
        const params = {
            topicName: searchText || undefined
        };

        const response = await axios.post('/topic/selectList', params);
        if (response.data.code === 200) {
            topics.value = response.data.data
            filteredTopics.value = topics.value
            if (originalTopics.value.length === 0) {
                originalTopics.value = topics.value
            }
        }
    } catch (error) {
        console.error('加载话题失败:', error)
        showToast('加载话题失败，请稍后重试')
    } finally {
        isLoading.value = false
    }
}

// 防抖版话题加载（用于搜索）
const debouncedFetchTopics = debounce(fetchTopics, 300)

// 根据初始话题ID加载选中的话题详情
const loadInitialSelectedTopics = async () => {
    try {
        isLoading.value = true

        // 清空原有选中状态
        selectedTopics.value = []

        // 如果有初始话题ID，加载话题详情
        if (props.initialTopicIds.length > 0) {
            const params = { ids: props.initialTopicIds };
            const response = await axios.post('/topic/selectList', params);
            selectedTopics.value = response.data.data
        }

        // 加载完整话题列表
        await fetchTopics()
    } catch (error) {
        console.error('加载初始选中话题失败:', error)
        await fetchTopics() // 加载默认话题列表
    } finally {
        isLoading.value = false
    }
}

// 处理搜索逻辑
const handleSearch = () => {
    const searchTerm = searchQuery.value.trim().toLowerCase()

    if (!searchTerm) {
        filteredTopics.value = [...topics.value]
        return
    }

    // 先本地过滤
    const localFiltered = topics.value.filter(topic =>
        topic.name.toLowerCase().includes(searchTerm)
    )

    // 本地无匹配项则调用接口搜索
    if (localFiltered.length === 0) {
        debouncedFetchTopics(searchTerm)
    } else {
        filteredTopics.value = localFiltered
    }
}

// 取消搜索
const handleCancelSearch = () => {
    searchQuery.value = ''
    debouncedFetchTopics.cancel()
    filteredTopics.value = topics.value.length === 0 ? originalTopics.value : topics.value
}

// 检查话题是否已选中
const isTopicSelected = (topicId) => {
    return selectedTopics.value.some(t => t.id === topicId)
}

// 切换话题选择状态
const toggleTopicSelection = async (topic) => {
    const isSelected = isTopicSelected(topic.id)

    if (isSelected) {
        // 取消选择
        const newSelected = selectedTopics.value.filter(t => t.id !== topic.id)
        selectedTopics.value = []
        await nextTick()
        selectedTopics.value = newSelected
    } else {
        // 限制最多选择数量（话题默认最多选1个）
        if (selectedTopics.value.length >= props.maxSelect) {
            showToast(`最多只能选择${props.maxSelect}个话题`)
            return
        }
        // 添加选择
        const newSelected = [...selectedTopics.value, topic]
        selectedTopics.value = []
        await nextTick()
        selectedTopics.value = newSelected
    }
}

// 打开新增话题弹窗
const clickCreateTopicModal = () => {
    showCreateTopicModal.value = true
    newTopicName.value = searchQuery.value ? searchQuery.value : ''
}

// 保存新话题（替换接口为话题创建接口）
const saveNewTopic = async () => {
    const topicName = newTopicName.value.trim()
    if (!topicName) {
        showToast('请输入话题名称')
        return
    }

    try {
        isLoading.value = true
        const response = await axios.post('/topic/create', { name: topicName })

        if (response.data.code === 200) {
            showToast('话题创建成功')
            const newTopic = response.data.data

            // 关闭弹窗并清空输入
            showCreateTopicModal.value = false
            newTopicName.value = ''

            // 更新话题列表
            topics.value = [newTopic, ...topics.value]
            filteredTopics.value = [newTopic, ...filteredTopics.value]

            // 自动选中新话题（未达上限时）
            if (selectedTopics.value.length < props.maxSelect) {
                selectedTopics.value = [...selectedTopics.value, newTopic]
            }
        } else {
            showToast(response.data.message || '创建话题失败')
        }
    } catch (error) {
        console.error('创建话题失败:', error)
        showToast(error.response?.data?.message || '创建话题失败，请重试')
    } finally {
        isLoading.value = false
    }
}

// 确认选择（触发外部事件）
const confirmSelection = () => {
    // 提取选中的话题ID和完整信息返回
    const result = {
        ids: selectedTopics.value.map(topic => topic.id),
        list: [...selectedTopics.value]
    }
    emit('confirm', result)
    emit('close') // 确认后关闭弹窗
}

// 关闭弹窗（触发外部事件）
const handleClose = () => {
    // 重置搜索状态
    searchQuery.value = ''
    filteredTopics.value = topics.value
    emit('close')
}

// 点击遮罩层关闭弹窗
const handleMaskClick = () => {
    handleClose()
}

// 监听弹窗显示状态变化，初始化数据
watchEffect(() => {
    if (props.visible) {
        // 弹窗显示时加载初始数据
        loadInitialSelectedTopics()
    } else {
        // 弹窗隐藏时重置状态
        searchQuery.value = ''
        showCreateTopicModal.value = false
        newTopicName.value = ''
    }
})

// 组件卸载时清理防抖定时器
onUnmounted(() => {
    debouncedFetchTopics.cancel()
})
</script>

<style scoped>
/* 弹窗动画 */
.animate-fadeIn {
    animation: fadeIn 0.2s ease-in-out;
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: scale(0.98);
    }
    to {
        opacity: 1;
        transform: scale(1);
    }
}

/* 滚动条优化 */
::-webkit-scrollbar {
    width: 6px;
    height: 6px;
}

::-webkit-scrollbar-thumb {
    background-color: rgba(156, 163, 175, 0.5);
    border-radius: 3px;
}

::-webkit-scrollbar-track {
    background: transparent;
}

/* 加载动画 */
.animate-pulse {
    animation: pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
    0%, 100% {
        opacity: 0.6;
    }
    50% {
        opacity: 0.8;
    }
}
</style>