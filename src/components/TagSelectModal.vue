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
                <h3 class="text-lg font-medium text-gray-900">选择标签</h3>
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
                        placeholder="搜索标签"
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

                <!-- 标签列表、加载状态或空状态 -->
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

                    <!-- 标签列表 -->
                    <div v-else-if="filteredTags.length > 0" class="space-y-2">
                        <div
                            v-for="tag in filteredTags"
                            :key="tag.id"
                            class="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors w-full"
                            @click="toggleTagSelection(tag)"
                        >
                            <div class="flex items-center gap-3">
                                <i class="iconfont icon-biaoqian text-blue-700 text-xl"></i>
                                <span class="text-gray-800">{{ tag.name }}</span>
                            </div>
                            <i
                                class="iconfont icon-duigou text-blue-600"
                                v-if="isTagSelected(tag.id)"
                            ></i>
                        </div>
                    </div>

                    <!-- 空状态提示 -->
                    <div v-else class="flex flex-col items-center justify-center py-16 text-center">
                        <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                            <i class="iconfont icon-kongshuju text-gray-400 text-2xl"></i>
                        </div>
                        <p class="text-gray-500 mb-4">
                            {{ searchQuery ? '没有找到相关标签' : '暂无标签数据' }}
                        </p>
                        <button
                            class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                            @click="clickCreateTagModal"
                        >
                            <i class="iconfont icon-add"></i>
                            <span>新增标签</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- 新增标签子弹窗 -->
        <div v-if="showCreateTagModal" class="fixed inset-0 bg-black/50 z-60 flex items-center justify-center p-4">
            <div class="bg-white rounded-xl w-full max-w-md p-6 shadow-xl animate-fadeIn">
                <h3 class="text-lg font-medium text-gray-900 mb-4">新增标签</h3>
                <input
                    v-model="newTagName"
                    type="text"
                    placeholder="请输入标签名称"
                    class="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm mb-4"
                    @keyup.enter="saveNewTag"
                >
                <div class="flex justify-end gap-3">
                    <button
                        class="px-4 py-2 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                        @click="showCreateTagModal = false"
                    >
                        取消
                    </button>
                    <button
                        class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        @click="saveNewTag"
                        :disabled="!newTagName.trim()"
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

// 组件Props - 定义外部传入的参数
const props = defineProps({
    // 控制弹窗显示/隐藏
    visible: {
        type: Boolean,
        default: false
    },
    // 初始选中的标签ID数组
    initialTagIds: {
        type: Array,
        default: () => []
    },
    // 最多可选择的标签数量
    maxSelect: {
        type: Number,
        default: 3
    }
})

// 组件Emits - 定义向外触发的事件
const emit = defineEmits(['close', 'confirm'])

// 标签相关状态
const tags = ref([])
const searchQuery = ref('')
const filteredTags = ref([])
const selectedTags = ref([])
const originalTags = ref([])
const isLoading = ref(true)

// 新增标签相关状态
const showCreateTagModal = ref(false)
const newTagName = ref('')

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

// 加载标签列表
const fetchTags = async (searchText = '') => {
    try {
        isLoading.value = true

        // 构造请求参数
        const params = {
            tagName: searchText || undefined
        };

        const response = await axios.post('/tag/list', params);
        if (response.data.code === 200) {
            tags.value = response.data.data
            filteredTags.value = tags.value
            if (originalTags.value.length === 0) {
                originalTags.value = tags.value
            }
        }
    } catch (error) {
        console.error('加载标签失败:', error)
        showToast('加载标签失败，请稍后重试')
    } finally {
        isLoading.value = false
    }
}

// 防抖版标签加载（用于搜索）
const debouncedFetchTags = debounce(fetchTags, 300)

// 根据初始标签ID加载选中的标签详情
const loadInitialSelectedTags = async () => {
    try {
        isLoading.value = true

        // 清空原有选中状态
        selectedTags.value = []

        // 如果有初始标签ID，加载标签详情
        if (props.initialTagIds.length > 0) {
            const params = { ids: props.initialTagIds };
            const response = await axios.post('/tag/list', params);
            selectedTags.value = response.data.data
        }

        // 加载完整标签列表
        await fetchTags()
    } catch (error) {
        console.error('加载初始选中标签失败:', error)
        await fetchTags() // 加载默认标签列表
    } finally {
        isLoading.value = false
    }
}

// 处理搜索逻辑
const handleSearch = () => {
    const searchTerm = searchQuery.value.trim().toLowerCase()

    if (!searchTerm) {
        filteredTags.value = [...tags.value]
        return
    }

    // 先本地过滤
    const localFiltered = tags.value.filter(tag =>
        tag.name.toLowerCase().includes(searchTerm)
    )

    // 本地无匹配项则调用接口搜索
    if (localFiltered.length === 0) {
        debouncedFetchTags(searchTerm)
    } else {
        filteredTags.value = localFiltered
    }
}

// 取消搜索
const handleCancelSearch = () => {
    searchQuery.value = ''
    debouncedFetchTags.cancel()
    filteredTags.value = tags.value.length === 0 ? originalTags.value : tags.value
}

// 检查标签是否已选中
const isTagSelected = (tagId) => {
    return selectedTags.value.some(t => t.id === tagId)
}

// 切换标签选择状态
const toggleTagSelection = async (tag) => {
    const isSelected = isTagSelected(tag.id)

    if (isSelected) {
        // 取消选择
        const newSelected = selectedTags.value.filter(t => t.id !== tag.id)
        selectedTags.value = []
        await nextTick()
        selectedTags.value = newSelected
    } else {
        // 限制最多选择数量
        if (selectedTags.value.length >= props.maxSelect) {
            showToast(`最多只能选择${props.maxSelect}个标签`)
            return
        }
        // 添加选择
        const newSelected = [...selectedTags.value, tag]
        selectedTags.value = []
        await nextTick()
        selectedTags.value = newSelected
    }
}

// 打开新增标签弹窗
const clickCreateTagModal = () => {
    showCreateTagModal.value = true
    newTagName.value = searchQuery.value ? searchQuery.value : ''
}

// 保存新标签
const saveNewTag = async () => {
    const tagName = newTagName.value.trim()
    if (!tagName) {
        showToast('请输入标签名称')
        return
    }

    try {
        isLoading.value = true
        const response = await axios.post('/tag/create', { name: tagName })

        if (response.data.code === 200) {
            showToast('标签创建成功')
            const newTag = response.data.data

            // 关闭弹窗并清空输入
            showCreateTagModal.value = false
            newTagName.value = ''

            // 更新标签列表
            tags.value = [newTag, ...tags.value]
            filteredTags.value = [newTag, ...filteredTags.value]

            // 自动选中新标签（未达上限时）
            if (selectedTags.value.length < props.maxSelect) {
                selectedTags.value = [...selectedTags.value, newTag]
            }
        } else {
            showToast(response.data.message || '创建标签失败')
        }
    } catch (error) {
        console.error('创建标签失败:', error)
        showToast(error.response?.data?.message || '创建标签失败，请重试')
    } finally {
        isLoading.value = false
    }
}

// 确认选择（触发外部事件）
const confirmSelection = () => {
    // 提取选中的标签ID和完整信息返回
    const result = {
        ids: selectedTags.value.map(tag => tag.id),
        list: [...selectedTags.value]
    }
    emit('confirm', result)
    emit('close') // 确认后关闭弹窗
}

// 关闭弹窗（触发外部事件）
const handleClose = () => {
    // 重置搜索状态
    searchQuery.value = ''
    filteredTags.value = tags.value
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
        loadInitialSelectedTags()
    } else {
        // 弹窗隐藏时重置状态
        searchQuery.value = ''
        showCreateTagModal.value = false
        newTagName.value = ''
    }
})

// 组件卸载时清理防抖定时器
onUnmounted(() => {
    debouncedFetchTags.cancel()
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