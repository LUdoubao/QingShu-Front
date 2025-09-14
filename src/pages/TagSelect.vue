<template>
    <div class="min-h-screen bg-gray-50">
        <!-- 顶部标题栏 - 始终置顶 -->
        <div class="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100 px-4 py-3 shadow-sm">
            <div class="flex justify-between items-center max-w-3xl mx-auto">
                <button
                    class="text-gray-500 hover:text-gray-900 transition-colors flex items-center gap-1"
                    @click="goBack"
                >
                    <i class="iconfont icon-fanhui1 text-[18px]"></i>
                    <span>返回</span>
                </button>
                <h1 class="text-lg font-medium text-gray-900">标签</h1>
                <button
                    class="text-blue-600 hover:text-blue-800 transition-colors font-medium"
                    @click="confirmSelection"
                >
                    完成
                </button>
            </div>
        </div>

        <!-- 主内容区 -->
        <div class="pt-16 max-w-3xl mx-auto p-4">
            <!-- 搜索输入框 - 添加了取消按钮 -->
            <div class="relative mb-6">
                <input
                    v-model="searchQuery"
                    type="text"
                    placeholder="搜索标签"
                    class="w-full pl-10 pr-14 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm"
                    @input="handleSearch"
                    :disabled="isLoading"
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

                <!-- 标签列表 - 优化后的样式 -->
                <div v-else-if="filteredTags.length > 0" class="space-y-2">
                    <div
                        v-for="tag in filteredTags"
                        :key="tag.id"
                        class="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors w-full"
                        @click="toggleTagSelection(tag)"
                    >
                        <div class="flex items-center gap-3">
                            <!-- 标签图标 -->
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
                    <p class="text-gray-500">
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
        <!-- 新增标签弹窗 -->
        <div v-if="showCreateTagModal" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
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
import { ref, onMounted, watch, nextTick, shallowRef, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import axios from '@/api'
import { showToast } from '@/utils/toast'
import { pa } from 'element-plus/es/locales.mjs'

const router = useRouter()
const route = useRoute()

// 标签相关
const tags = ref([])
const searchQuery = ref('')
const filteredTags = ref([])
const selectedTags = ref([])
const originalTags = ref([])
const isLoading = ref(true) // 新增：加载状态

// 新增标签相关
const showCreateTagModal = ref(false)
const newTagName = ref('')
// 防抖函数 - 优化版本，确保上下文正确并支持清理
const debounce = (func, delay = 300) => {
    let timer = null
    const debounced = (...args) => {
        if (timer) clearTimeout(timer)
        timer = setTimeout(() => {
            func.apply(this, args)
            timer = null
        }, delay)
    }

    // 提供清除定时器的方法
    debounced.cancel = () => {
        if (timer) {
            clearTimeout(timer)
            timer = null
        }
    }

    return debounced
}

// 处理从引文页面传递过来的已选中标签
const processTags = async (tagIdsStr) => {
    try {
        isLoading.value = true // 开始加载

        // 增加参数有效性检查
        if (!tagIdsStr || typeof tagIdsStr !== 'string') {
            console.warn('无效的标签ID字符串:', tagIdsStr)
            await fetchTags() // 加载默认标签
            return
        }

        const preselectedTagIds = JSON.parse(tagIdsStr)
        // 验证解析结果是否为数组
        if (!Array.isArray(preselectedTagIds)) {
            console.warn('解析的标签ID不是数组:', preselectedTagIds)
            await fetchTags() // 加载默认标签
            return
        }

        if (preselectedTagIds.length > 0) {
            const params = {
                ids: preselectedTagIds
            };
            const response = await axios.post('/tag/list', params);
            selectedTags.value = response.data.data
            originalTags.value = selectedTags.value
            filteredTags.value = selectedTags.value
        } else {
            await fetchTags() // 如果没有预选中的标签，加载默认标签
        }
    } catch (error) {
        console.error('解析预选中的标签ID失败:', error)
        // 出错时加载默认标签列表
        await fetchTags()
    } finally {
        isLoading.value = false // 结束加载
    }
}

// 创建防抖版本的processTags
const debouncedProcessTags = debounce(processTags, 500)

// 获取标签
const fetchTags = async (searchText = '') => {
    try {
        isLoading.value = true // 开始加载

        // 构造请求参数，与后端TagQuery类对应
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
        isLoading.value = false // 结束加载
    }
}

// 创建防抖版本的fetchTags用于搜索
const debouncedFetchTags = debounce(fetchTags, 300)
const clickCreateTagModal = async () => { 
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
        // 调用保存标签接口
        const response = await axios.post('/tag/create', {
            name: tagName
        })

        if (response.data.code === 200) {
            showToast('标签创建成功')
            const newTag = response.data.data
            
            // 关闭弹窗
            showCreateTagModal.value = false
            newTagName.value = ''
            
            // 更新标签列表并选中新标签
            tags.value = [newTag, ...tags.value]
            filteredTags.value = [newTag, ...filteredTags.value]
            
            // 选中新标签
            if (selectedTags.value.length < 3) {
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
// 处理从路由参数返回的标签
const handleTagsFromRoute = async (tagIdsStr) => {
    if (typeof tagIdsStr === 'string' && tagIdsStr.trim()) {
        debouncedProcessTags(tagIdsStr)
    } else {
        await fetchTags()
    }
}

// 处理搜索 - 使用防抖
const handleSearch = () => {
    const searchTerm = searchQuery.value.trim().toLowerCase()

    if (!searchTerm) {
        filteredTags.value = [...tags.value]
        return
    }

    // 本地过滤
    const localFiltered = tags.value.filter(tag =>
        tag.name.toLowerCase().includes(searchTerm)
    )

    // 如果本地找不到匹配项，触发防抖的API搜索
    if (localFiltered.length === 0) {
        debouncedFetchTags(searchTerm)
    } else {
        filteredTags.value = localFiltered
    }
}

// 处理取消搜索
const handleCancelSearch = () => {
    searchQuery.value = '';
    // 取消可能正在等待的搜索请求
    debouncedFetchTags.cancel()
    filteredTags.value = tags.value.length === 0 ? originalTags.value : tags.value;
}

// 检查标签是否已选择
const isTagSelected = (tagId) => {
    return selectedTags.value.some(t => t.id === tagId)
}

// 切换标签选择状态
const toggleTagSelection = async (tag) => {
    console.log('切换标签选择状态:', tag)
    const isSelected = isTagSelected(tag.id)
    console.log('标签是否已选择:', isSelected)

    if (isSelected) {
        // 取消选择
        const newSelected = selectedTags.value.filter(t => t.id !== tag.id)
        selectedTags.value = []
        await nextTick()
        selectedTags.value = newSelected
    } else {
        // 限制最多选择3个标签
        if (selectedTags.value.length >= 3) {
            showToast('最多只能选择3个标签')
            return
        }
        // 添加选择
        const newSelected = [...selectedTags.value, tag]
        selectedTags.value = []
        await nextTick()
        selectedTags.value = newSelected
        console.log('已选择的标签:', selectedTags.value)
    }
}

// 返回上一页
const goBack = () => {
    router.go(-1)
}

// 确认选择，将选中的标签ID返回给引文页面
const confirmSelection = () => {
    const selectedTagIds = selectedTags.value.map(tag => tag.id)

    if (route.query.quoteId) {
        // 返回引文页面，并带上选中的标签ID
        router.push({
            path: `/quotes/edit/${route.query.quoteId}`,
            query: {
                tags: JSON.stringify(selectedTagIds)
            }
        })
    } else {
        // 返回引文页面，并带上选中的标签ID
        router.push({
            path: '/quotes/create',
            query: {
                tags: JSON.stringify(selectedTagIds)
            }
        })
    }
    
}

// 初始化加载标签
onMounted(async () => {
    console.log('初始化加载标签', route.query.selectedTags)
    // 初始检查路由参数
    if (route.query.selectedTags) {
        await handleTagsFromRoute(route.query.selectedTags)
    } else {
        await fetchTags()
    }
})

// 组件卸载时清理防抖定时器
onUnmounted(() => {
    debouncedProcessTags.cancel()
    debouncedFetchTags.cancel()
})
</script>
