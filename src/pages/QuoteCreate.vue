<template>
    <div class="min-h-screen bg-gray-50 pt-14">
        <!-- 顶部标题栏 - 固定定位确保始终显示 -->
        <div class="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100 px-4 py-3 shadow-sm">
            <div class="flex justify-between items-center max-w-3xl mx-auto">
                <button
                    class="text-gray-500 hover:text-gray-900 transition-colors flex items-center gap-1"
                    @click="cancelCreate"
                >
                    <span>取消</span>
                </button>
                <h1 class="text-lg font-medium text-gray-900">发布引文</h1>
                <button
                    type="submit"
                    form="quoteForm"
                    class="px-4 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-md transition-colors flex items-center gap-1 disabled:opacity-70 disabled:cursor-not-allowed"
                    :disabled="!form.content || isSubmitting"
                >
                    <span v-if="isSubmitting" class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    <span>{{ isSubmitting ? '发布中...' : '发布' }}</span>
                </button>
            </div>
        </div>

        <!-- 表单主体 -->
        <form id="quoteForm" @submit.prevent="submitForm" class="max-w-3xl mx-auto bg-white p-4">
            <!-- 用边框包裹内容输入区和添加标签按钮 -->
            <div class="mb-4 border border-gray-200 rounded-lg p-4">
                <!-- 内容输入区 - 仿QQ简洁输入框 -->
                <textarea
                    v-model="form.content"
                    placeholder="分享新鲜事..."
                    rows="6"
                    required
                    class="w-full px-3 py-3 bg-white placeholder-gray-400 focus:outline-none resize-none text-base rounded-lg border-0 focus:ring-0 transition-all"
                ></textarea>

                <!-- 添加标签按钮 - 仅在没有选择标签时显示 -->
                <button
                    type="button"
                    class="flex items-center gap-1 px-3 py-1 rounded-full bg-gray-100 transition-colors mt-3"
                    @click="goToTagSelect"
                    v-if="selectedTags.length === 0"
                >
                    <i class="iconfont icon-biaoqian_o text-[16px]" :class="selectedTags.length > 0 ? 'text-blue-600' : 'text-gray-400'"></i>
                    <span class="text-[14px] text-gray-700">添加标签</span>
                </button>

                <!-- 显示已选择的标签 - 样式与添加标签按钮一致 -->
                <div class="flex flex-wrap gap-2 mt-3" v-if="selectedTags.length > 0">
                    <span
                        class="flex items-center gap-1 px-3 py-1 rounded-full bg-gray-100 transition-colors"
                        @click="goToTagSelect"
                        v-for="tag in selectedTags"
                        :key="tag.id"
                    >
                    <i class="iconfont icon-biaoqian_o text-[16px]" :class="selectedTags.length > 0 ? 'text-blue-600' : 'text-gray-400'"></i>
                        {{ tag.name }}
                    </span>
                </div>
            </div>
            <div class="flex justify-between items-center mt-2">
                <span class="text-xs text-gray-400">支持换行，保留格式</span>
            </div>
            <!-- 作者和来源 -->
            <div class="space-y-4 mb-4">
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">作者</label>
                    <input
                        v-model="form.author"
                        type="text"
                        placeholder="例如：鲁迅"
                        class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm"
                    >
                </div>

                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">来源</label>
                    <input
                        v-model="form.source"
                        type="text"
                        placeholder="例如：《朝花夕拾》"
                        class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm"
                    >
                </div>
            </div>

            <!-- 分类选择 -->
            <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">分类 <span class="text-red-500">*</span></label>
                <select
                    v-model="form.categoryId"
                    required
                    @change="resetNewCategory"
                    class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm appearance-none bg-white"
                >
                    <option value="" disabled>选择分类</option>
                    <option
                        v-for="category in categories"
                        :key="category.id"
                        :value="category.id"
                    >
                        {{ category.name }}
                    </option>
                </select>
            </div>

            <!-- 是否原创选择 -->
            <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">是否为原创 <span class="text-red-500">*</span></label>
                <div class="flex gap-4">
                    <label class="inline-flex items-center cursor-pointer flex-1">
                        <input
                            type="radio"
                            value="1"
                            v-model="form.original"
                            required
                            class="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                        >
                        <span class="ml-2 text-gray-700">原创</span>
                        <span class="ml-2 text-xs text-gray-500">可设置分享权限</span>
                    </label>
                    <label class="inline-flex items-center cursor-pointer flex-1">
                        <input
                            type="radio"
                            value="0"
                            v-model="form.original"
                            required
                            class="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                        >
                        <span class="ml-2 text-gray-700">非原创</span>
                        <span class="ml-2 text-xs text-gray-500">默认公开分享</span>
                    </label>
                </div>
            </div>
        </form>

        <!-- 底部提示 -->
        <div class="max-w-3xl mx-auto mt-4 px-4 text-xs text-amber-600 text-center pb-5">
            <p>发布即表示你同意遵守社区规范和内容版权相关规定</p>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, watch, shallowRef } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import axios from '@/api'
import { showToast } from '@/utils/toast'

// 防抖函数 - 移到组件外部，确保只创建一次
const debounce = (func, delay = 300) => {
    let timer = null
    return (...args) => {
        if (timer) clearTimeout(timer)
        timer = setTimeout(() => {
            func.apply(this, args)
            timer = null
        }, delay)
    }
}

const router = useRouter()
const route = useRoute()

// 表单数据
const form = ref({
    content: '',
    author: '',
    source: '',
    categoryId: '',
    tagIds: [],
    original: '0'  // 默认非原创
})

// 分类相关
const categories = ref([])
const newCategoryName = ref('')

// 标签相关
const selectedTags = ref([])
const lastTagIds = ref('') // 用于记录上一次的标签ID，避免重复请求
const isLoadingTags = ref(false) // 标签加载状态

// 状态
const isSubmitting = ref(false)

// 初始化加载
onMounted(async () => {
    await fetchCategories()

    // 初始检查路由参数
    if (route.query.tags) {
        handleTagsFromRoute(route.query.tags)
    }
})

// 处理从路由参数返回的标签 - 使用shallowRef避免不必要的响应式
const processTags = async (tagIdsStr) => {
    // 如果正在加载中，不重复请求
    if (isLoadingTags.value) return

    // 检查标签ID是否与上次相同，避免重复请求
    if (tagIdsStr === lastTagIds.value) return
    lastTagIds.value = tagIdsStr

    try {
        isLoadingTags.value = true
        const tagIds = JSON.parse(tagIdsStr)

        // 如果标签ID为空数组，直接清空选择
        if (Array.isArray(tagIds) && tagIds.length === 0) {
            selectedTags.value = []
            form.value.tagIds = []
            return
        }

        if (Array.isArray(tagIds) && tagIds.length > 0) {
            // 从接口中获取标签信息
            const params = { ids: tagIds };
            const response = await axios.post('/tag/list', params);
            selectedTags.value = response.data.data
            // 更新表单中的tagIds
            form.value.tagIds = tagIds
        } else {
            // 如果标签为空，清空选择
            selectedTags.value = []
            form.value.tagIds = []
        }
    } catch (error) {
        console.error('解析标签ID失败:', error)
    } finally {
        isLoadingTags.value = false
    }
}

// 创建防抖版本的处理函数
const debouncedProcessTags = shallowRef(debounce(processTags, 500))

// 处理从路由参数返回的标签 - 使用防抖处理
const handleTagsFromRoute = (tagIdsStr) => {
    // 简单验证参数格式
    if (typeof tagIdsStr !== 'string' || !tagIdsStr.trim()) {
        selectedTags.value = []
        form.value.tagIds = []
        lastTagIds.value = ''
        return
    }

    debouncedProcessTags.value(tagIdsStr)
}


// 获取分类
const fetchCategories = async () => {
    try {
        const response = await axios.get('/category/list')
        if (response.data.code === 200) {
            categories.value = response.data.data
        }
    } catch (error) {
        console.error('加载分类失败:', error)
    }
}

// 跳转到标签选择页面，并携带当前已选中的标签ID
const goToTagSelect = () => {
    const currentTagIds = selectedTags.value.map(tag => tag.id)
    console.log("currentTagIds", currentTagIds)
    router.push({
        path: '/tags', // 假设标签筛选页面的路由路径是/tags
        query: {
            selectedTags: JSON.stringify(currentTagIds)
        }
    })
}

// 分类操作
const resetNewCategory = () => {
    newCategoryName.value = ''
}

// 表单提交
const submitForm = async () => {
    if (isSubmitting.value) return
    isSubmitting.value = true

    try {
        // 提交引文
        const response = await axios.post('/quote/create', {
            content: form.value.content,
            author: form.value.author,
            source: form.value.source,
            categoryId: form.value.categoryId,
            tagIds: form.value.tagIds,
            original: form.value.original === '1' ? 1 : 0
        })

        if (response.data.code === 200) {
            showToast('发布成功')
            await router.push('/quotes')
        }
    } catch (error) {
        showToast('创建引文失败:' + (error.response?.data?.message || error.message))
        console.error('创建引文失败:', error)
    } finally {
        isSubmitting.value = false
    }
}

// 取消创建
const cancelCreate = () => {
    router.push('/quotes')
}
</script>

<style>
/* 滚动条样式优化 */
.scrollbar-thin::-webkit-scrollbar {
    width: 4px;
    height: 4px;
}

.scrollbar-thumb-gray-200::-webkit-scrollbar-thumb {
    background-color: rgba(156, 163, 175, 0.5);
    border-radius: 2px;
}

.scrollbar-thin::-webkit-scrollbar-track {
    background: transparent;
}

/* 动画效果 */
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
</style>
