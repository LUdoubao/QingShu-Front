<template>
    <div class="min-h-screen bg-gray-50 pt-14"> <!-- 添加顶部内边距避免内容被遮挡 -->
        <!-- 顶部标题栏 - 使用fixed定位确保始终显示 -->
        <div class="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100 px-4 py-3 shadow-sm">
            <div class="flex justify-between items-center max-w-3xl mx-auto">
                <button
                    class="text-gray-500 hover:text-gray-900 transition-colors"
                    @click="cancelCreate"
                >
                    <i class="iconfont icon-fanhui text-lg"></i>
                </button>
                <h1 class="text-lg font-medium text-gray-900">发布引文</h1>
                <button
                    type="submit"
                    form="quoteForm"
                    class="text-blue-600 font-medium text-sm hover:text-blue-700 transition-colors flex items-center gap-1"
                    :disabled="isSubmitting"
                >
                    <span v-if="isSubmitting" class="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></span>
                    <span>{{ isSubmitting ? '发布中...' : '发布' }}</span>
                </button>
            </div>
        </div>

        <!-- 表单主体 -->
        <form id="quoteForm" @submit.prevent="submitForm" class="max-w-3xl mx-auto bg-white">
            <!-- 内容输入区 -->
            <div class="p-4 border-b border-gray-100">
        <textarea
            v-model="form.content"
            placeholder="写下你想分享的引文内容..."
            rows="6"
            required
            class="w-full px-0 py-2 text-gray-900 placeholder-gray-400 focus:outline-none resize-none text-base"
        ></textarea>
                <div class="flex justify-between items-center mt-2">
                    <span class="text-xs text-gray-400">支持换行，保留格式</span>
                </div>
            </div>

            <!-- 作者和来源 -->
            <div class="p-4 border-b border-gray-100">
                <div class="space-y-4">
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
            </div>

            <!-- 分类选择 -->
            <div class="p-4 border-b border-gray-100">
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

            <!-- 标签选择 -->
            <div class="p-4 border-b border-gray-100">
                <label class="block text-sm font-medium text-gray-700 mb-2">标签</label>

                <!-- 已选标签 -->
                <div class="flex flex-wrap gap-2 mb-3 min-h-[40px]">
          <span
              v-for="tagId in form.tagIds"
              :key="tagId"
              class="inline-flex items-center px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm"
          >
            {{ getTagName(tagId) }}
            <button
                type="button"
                @click.stop="removeTag(tagId)"
                class="ml-1.5 cursor-pointer hover:text-blue-900 transition-colors"
            >
              <i class="iconfont icon-guanbi1 text-xs"></i>
            </button>
          </span>
                </div>

                <!-- 标签输入 -->
                <div class="relative">
                    <input
                        v-model="tagSearch"
                        type="text"
                        placeholder="添加标签，最多5个"
                        @input="filterTags"
                        @keydown.enter.prevent="handleTagInput"
                        class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm pr-24"
                        :maxlength="20"
                    >
                    <button
                        v-if="tagSearch && !filteredTags.some(t => t.name === tagSearch) && form.tagIds.length < 5"
                        type="button"
                        class="absolute right-2 top-1/2 -translate-y-1/2 bg-blue-500 hover:bg-blue-600 text-white text-xs px-3 py-1 rounded-full transition-colors"
                        @click="createTag"
                    >
                        添加
                    </button>
                </div>

                <!-- 推荐标签 -->
                <div class="mt-3">
                    <p class="text-xs text-gray-500 mb-2">推荐标签</p>
                    <div class="flex flex-wrap gap-2 max-h-40 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-gray-200">
                        <div
                            v-for="tag in filteredTags"
                            :key="tag.id"
                            class="px-3 py-1.5 rounded-full text-sm cursor-pointer transition-all hover:bg-gray-100"
                            :class="{
                'bg-blue-50 text-blue-700': form.tagIds.includes(tag.id)
              }"
                            @click="toggleTag(tag.id)"
                        >
                            {{ tag.name }}
                            <span v-if="form.tagIds.includes(tag.id)" class="ml-1 text-blue-700">✓</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 是否原创选择 -->
            <div class="p-4">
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
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from '@/api'
import { showToast } from '@/utils/toast'

const router = useRouter()

// 表单数据
const form = ref({
    content: '',
    author: '',
    source: '',
    categoryId: '',
    tagIds: [],
    selectTags: [],
    original: '0'  // 默认非原创
})

// 分类相关
const categories = ref([])
const newCategoryName = ref('')
const showNewCategoryInput = computed(() => form.value.categoryId === 'new')

// 标签相关
const tags = ref([])
const tagSearch = ref('')
const filteredTags = ref([])

// 状态
const isSubmitting = ref(false)

// 初始化加载
onMounted(async () => {
    await fetchCategories()
    await fetchTags()
})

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

// 获取标签
const fetchTags = async (searchText = '') => {
    try {
        const response = await axios.get('/tag/list', {
            params: {
                tagName: searchText || undefined
            }
        })
        if (response.data.code === 200) {
            tags.value = response.data.data
            filteredTags.value = tags.value
        }
    } catch (error) {
        console.error('加载标签失败:', error)
    }
}

// 过滤标签
const filterTags = () => {
    const searchTerm = tagSearch.value.trim().toLowerCase()

    if (!searchTerm) {
        filteredTags.value = [...tags.value]
        return
    }

    // 本地过滤
    const localFiltered = tags.value.filter(tag =>
        tag.name.toLowerCase().includes(searchTerm)
    )

    // 如果本地找不到匹配项，触发API搜索
    if (localFiltered.length === 0) {
        console.log('本地无匹配标签，发起API搜索...')
        fetchTags(searchTerm)
    } else {
        filteredTags.value = localFiltered
    }
}

// 标签操作
const toggleTag = (tagId) => {
    // 限制最多选择5个标签
    if (form.value.tagIds.includes(tagId)) {
        // 移除标签
        form.value.tagIds = form.value.tagIds.filter(id => id !== tagId)
    } else if (form.value.tagIds.length < 5) {
        // 添加标签
        form.value.tagIds.push(tagId)
        const selectTag = tags.value.filter(tag => tag.id == tagId);
        form.value.selectTags.push(selectTag);
    } else {
        showToast('最多只能选择5个标签')
    }
    tagSearch.value = ''
    filteredTags.value = tags.value
}

const removeTag = (tagId) => {
    form.value.tagIds = form.value.tagIds.filter(id => id !== tagId)
    form.value.selectTags = form.value.selectTags.filter(tag => tag.id !== tagId);
}

const getTagName = (tagId) => {
    const tags = form.value.selectTags.flat()
    const tag = tags.find(t => t.id === tagId)
    return tag ? tag.name : '未知标签'
}

const handleTagInput = () => {
    if (tagSearch.value && !tags.value.some(t => t.name === tagSearch.value)) {
        createTag()
    }
}

const createTag = async () => {
    if (!tagSearch.value) return

    // 限制标签长度
    if (tagSearch.value.length > 20) {
        showToast('标签不能超过20个字符')
        return
    }

    // 限制最多5个标签
    if (form.value.tagIds.length >= 5) {
        showToast('最多只能添加5个标签')
        return
    }

    try {
        const response = await axios.post('/tag/create', { name: tagSearch.value })
        if (response.data.code === 200) {
            const newTag = response.data.data
            tags.value.push(newTag)
            form.value.tagIds.push(newTag.id)
            tagSearch.value = ''
            filteredTags.value = tags.value
        }
    } catch (error) {
        console.error('创建标签失败:', error)
    }
}

// 分类操作
const resetNewCategory = () => {
    newCategoryName.value = ''
}

const createCategory = async () => {
    if (!newCategoryName.value) return

    try {
        const response = await axios.post('/category/create', { name: newCategoryName.value })
        if (response.data.code === 200) {
            const newCategory = response.data.data
            categories.value.push(newCategory)
            form.value.categoryId = newCategory.id
            newCategoryName.value = ''
        }
    } catch (error) {
        console.error('创建分类失败:', error)
    }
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
            await router.push('/quotes')
        }
    } catch (error) {
        showToast('创建引文失败:' + error.response.data.message)
        console.error('创建引文失败:', error.response.data.message)
    } finally {
        isSubmitting.value = false
    }
}

// 取消创建
const cancelCreate = () => {
    router.go(-1)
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