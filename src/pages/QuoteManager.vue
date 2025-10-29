<template>
    <div class="min-h-screen bg-gray-50 flex flex-col">
        <!-- 顶部导航栏 -->
        <NavBar class="sticky top-0 z-30  backdrop-blur-sm shadow-sm" />

        <!-- 主要内容区 -->
        <main class="flex-grow pt-4 pb-8 px-4 sm:px-6 lg:px-8 mt-2">
            <div class="max-w-7xl mx-auto">
                <!-- 筛选器切换按钮（仅移动端显示） -->
                <button
                    class="lg:hidden mb-4 w-full py-2 px-4 bg-white border border-gray-200 rounded-lg shadow-sm flex items-center justify-center text-gray-700 hover:bg-gray-50 transition-colors"
                    @click="showFilters = !showFilters"
                >
                    <i class="iconfont icon-filter mr-2"></i>
                    {{ showFilters ? '收起筛选' : '展开筛选' }}
                </button>

                <!-- 主要内容网格 -->
                <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    <!-- 筛选侧边栏 - 移动端使用抽屉式，桌面端常驻 -->
                    <div
                        v-if="showFilters || !$isMobile"
                        class="lg:col-span-1 transition-all duration-300 ease-in-out"
                    >
                        <div class="sticky top-24 space-y-6">
                            <!-- 分类筛选 -->
                            <div class="bg-white rounded-lg shadow-sm p-5 border border-gray-100 transition-all hover:shadow-md">
                                <h3 class="text-gray-800 font-serif text-lg mb-4 flex items-center">
                                    <i class="iconfont icon-fenlei mr-2"></i>分类
                                </h3>

                                <div class="space-y-4">
                                    <!-- 分类搜索 -->
                                    <div>
                                        <input
                                            v-model="categorySearch"
                                            type="text"
                                            placeholder="搜索分类..."
                                            class="w-full px-4 py-2 rounded-md border border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-300 transition-all"
                                        >
                                    </div>

                                    <!-- 分类列表 -->
                                    <div class="flex flex-wrap gap-2 max-h-60 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-gray-200">
                                        <div
                                            v-for="category in filteredCategories"
                                            :key="category.id"
                                            class="px-3 py-1.5 rounded-full text-sm cursor-pointer transition-all hover:bg-blue-50 hover:text-blue-700 border border-gray-100"
                                            :class="{ 'bg-blue-50 text-blue-700 border-blue-200': selectedCategoryId === category.id }"
                                            @click="toggleCategory(category.id)"
                                        >
                                            {{ category.name }}
                                            <span v-if="selectedCategoryId === category.id" class="ml-1">✓</span>
                                        </div>
                                    </div>

                                    <!-- 已选分类 -->
                                    <div v-if="selectedCategoryId" class="pt-2 border-t border-gray-100">
                                        <div class="text-gray-500 text-sm">已选分类:</div>
                                        <div class="mt-1 inline-flex items-center bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm">
                                            {{ getCategoryName(selectedCategoryId) }}
                                            <span
                                                class="ml-2 cursor-pointer hover:text-red-500 transition-colors"
                                                @click.stop="removeCategory"
                                            >×</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- 标签筛选 -->
                            <div class="bg-white rounded-lg shadow-sm p-5 border border-gray-100 transition-all hover:shadow-md">
                                <h3 class="text-gray-800 font-serif text-lg mb-4 flex items-center">
                                    <i class="iconfont icon-biaoqian mr-2"></i>标签
                                </h3>

                                <div class="space-y-4">
                                    <!-- 标签搜索 -->
                                    <div>
                                        <input
                                            v-model="tagSearch"
                                            type="text"
                                            placeholder="搜索标签..."
                                            class="w-full px-4 py-2 rounded-md border border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-300 transition-all"
                                        >
                                    </div>

                                    <!-- 标签列表 -->
                                    <div class="flex flex-wrap gap-2 max-h-60 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-gray-200">
                                        <div
                                            v-for="tag in filteredTags"
                                            :key="tag.id"
                                            class="px-3 py-1.5 rounded-full text-sm cursor-pointer transition-all hover:bg-blue-50 hover:text-blue-700 border border-gray-100"
                                            :class="{ 'bg-blue-50 text-blue-700 border-blue-200': selectedTags.has(tag.id) }"
                                            @click="toggleTag(tag.id)"
                                        >
                                            {{ tag.name }}
                                            <span v-if="selectedTags.has(tag.id)" class="ml-1">✓</span>
                                        </div>
                                    </div>

                                    <!-- 已选标签 -->
                                    <div v-if="selectedTags.size > 0" class="pt-2 border-t border-gray-100">
                                        <div class="text-gray-500 text-sm mb-2">已选标签:</div>
                                        <div class="flex flex-wrap gap-2">
                                            <div
                                                v-for="tagId in selectedTags"
                                                :key="tagId"
                                                class="inline-flex items-center bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm"
                                            >
                                                {{ getTagName(tagId) }}
                                                <span
                                                    class="ml-2 cursor-pointer hover:text-red-500 transition-colors"
                                                    @click.stop="removeTag(tagId)"
                                                >×</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- 引文列表 -->
                    <div class="lg:col-span-3">
                        <!-- 加载状态 -->
                        <div v-if="loading" class="flex flex-col items-center justify-center py-20 bg-white rounded-lg shadow-sm border border-gray-100">
                            <div class="w-12 h-12 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin mb-4"></div>
                            <p class="text-gray-500">加载中，请稍候...</p>
                        </div>

                        <!-- 空状态 -->
                        <div v-else-if="quotes.length === 0" class="flex flex-col items-center justify-center py-20 bg-white rounded-lg shadow-sm border border-gray-100 text-center">
                            <i class="iconfont icon-kongshuju text-6xl text-gray-200 mb-4"></i>
                            <h3 class="text-gray-700 text-xl mb-2">未找到匹配的引文</h3>
                            <p class="text-gray-500 mb-6">请尝试其他分类或标签筛选条件</p>
                            <button
                                class="bg-blue-50 hover:bg-blue-100 text-blue-700 px-4 py-2 rounded-lg transition-all"
                                @click="resetFilters"
                            >
                                重置筛选条件
                            </button>
                        </div>

                        <!-- 引文列表 -->
                        <div v-else class="space-y-6">
                            <div
                                v-for="quote in quotes"
                                :key="quote.id"
                                class="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-100 transition-all duration-300 hover:shadow-md transform hover:-translate-y-1"
                            >
                                <div class="p-6">
                                    <!-- 分类和时间 -->
                                    <div class="flex justify-between items-center mb-4">
                                        <div
                                            v-if="quote.category"
                                            class="bg-blue-50 text-blue-800 px-3 py-1 rounded-full text-xs font-medium"
                                        >
                                            {{ quote.category }}
                                        </div>
                                        <div class="text-gray-500 text-sm">
                                            {{ formatDateTime(quote.createdTime) }}
                                        </div>
                                    </div>

                                    <!-- 引文内容 -->
                                    <div class="text-gray-800 text-lg md:text-xl italic mb-4 leading-relaxed font-serif whitespace-pre-wrap">
                                        {{ quote.content }}
                                    </div>

                                    <!-- 作者和来源 -->
                                    <div class="text-blue-700 mb-6 font-medium">
                                        - {{ quote.author || '佚名' }}
                                        <span v-if="quote.source" class="text-purple-600 italic ml-2">《{{ quote.source }}》</span>
                                    </div>

                                    <!-- 标签 -->
                                    <div class="flex flex-wrap gap-2 mb-6">
                    <span
                        v-for="tag in quote.tags"
                        :key="tag.id"
                        class="bg-blue-50 text-blue-800 px-3 py-1 rounded-full text-xs cursor-pointer hover:bg-blue-100 transition-colors"
                        @click="applyTag(tag.id)"
                    >
                      {{ tag.name }}
                    </span>
                                    </div>

                                    <!-- 操作按钮 -->
                                    <div class="flex justify-end pt-4 border-t border-gray-100">
                                        <div class="flex gap-3">
                                            <button
                                                class="px-4 py-2 border border-gray-200 text-gray-700 rounded-md hover:bg-gray-50 transition-colors text-sm"
                                                @click="editQuote(quote.id)"
                                            >
                                                <i class="iconfont icon-bianji mr-1"></i> 编辑
                                            </button>

                                            <button
                                                class="px-4 py-2 border border-red-200 text-red-700 rounded-md hover:bg-red-50 transition-colors text-sm"
                                                @click="confirmDelete(quote.id)"
                                            >
                                                <i class="iconfont icon-shanchu mr-1"></i> 删除
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- 分页 -->
                            <div class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 bg-white rounded-lg shadow-sm p-4 border border-gray-100">
                                <div class="text-gray-500 text-sm">
                                    共 {{ totalQuotes }} 条记录，第 {{ pageNo }} / {{ totalPages }} 页
                                </div>
                                <div class="flex gap-2">
                                    <button
                                        :disabled="pageNo <= 1"
                                        class="flex items-center gap-2 px-4 py-2 rounded-md border border-gray-200 text-gray-700 hover:bg-gray-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                        @click="changePage(pageNo - 1)"
                                    >
                                        <i class="iconfont icon-shangyiyeqianyiye"></i>
                                        上一页
                                    </button>
                                    <button
                                        :disabled="pageNo >= totalPages"
                                        class="flex items-center gap-2 px-4 py-2 rounded-md border border-gray-200 text-gray-700 hover:bg-gray-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                        @click="changePage(pageNo + 1)"
                                    >
                                        下一页
                                        <i class="iconfont icon-xiayiyehouyiye"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>

        <!-- 删除确认对话框 -->
        <div v-if="showDeleteModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div class="bg-white rounded-lg shadow-lg max-w-md w-full border border-gray-100 transform transition-all">
                <div class="p-6 border-b border-gray-100">
                    <h3 class="text-lg font-medium text-gray-800">确认删除</h3>
                </div>
                <div class="p-6">
                    <p class="text-gray-700">确定要删除这条引文吗？此操作无法撤销。</p>
                </div>
                <div class="p-4 flex justify-end gap-3 border-t border-gray-100">
                    <button
                        class="px-4 py-2 border border-gray-200 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                        @click="showDeleteModal = false"
                    >
                        取消
                    </button>
                    <button
                        class="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                        @click="deleteQuote"
                        :disabled="deleting"
                    >
                        <span v-if="deleting" class="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin mr-1"></span>
                        {{ deleting ? '删除中...' : '确认删除' }}
                    </button>
                </div>
            </div>
        </div>

        <!-- 移动端底部导航 -->
        <MobileBottomNav class="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-20" />
    </div>
</template>

<script setup>
import { ElMessage } from 'element-plus'
import NavBar from '@/components/NavBar.vue'
import MobileBottomNav from '@/components/MobileBottomNav.vue'
import { ref, computed, watch, onMounted } from 'vue'
import axios from '@/api'
import { useRouter } from 'vue-router'
const router = useRouter()

// 新增移动端判断和筛选器显示状态
const showFilters = ref(false)
const $isMobile = ref(window.innerWidth < 1024)

// 监听窗口大小变化
window.addEventListener('resize', () => {
    $isMobile.value = window.innerWidth < 1024
    // 在桌面端始终显示筛选器
    if (! $isMobile.value) {
        showFilters.value = true
    }
})

// 状态数据
const quotes = ref([])
const categories = ref([])
const tags = ref([])
const categorySearch = ref('')
const tagSearch = ref('')
const selectedCategoryId = ref(null)
const selectedTags = ref(new Set())
const loading = ref(true)
const pageNo = ref(1)
const pageSize = ref(10)
const totalQuotes = ref(0)
const showDeleteModal = ref(false)
const quoteToDelete = ref(null)

// 计算属性
const filteredCategories = computed(() => {
    return categories.value.filter(category =>
        category.name.toLowerCase().includes(categorySearch.value.toLowerCase())
    )
})

const filteredTags = computed(() => {
    return tags.value.filter(tag =>
        tag.name.toLowerCase().includes(tagSearch.value.toLowerCase())
    )
})

const totalPages = computed(() => {
    return Math.ceil(totalQuotes.value / pageSize.value)
})

// 初始化数据
onMounted(() => {
    // 初始化时根据屏幕尺寸设置筛选器显示状态
    showFilters.value = !$isMobile.value
    fetchQuotes()
    fetchCategories()
    fetchTags()
})

// API请求
const fetchQuotes = async () => {
    loading.value = true
    try {
        const requestData = {
            page: pageNo.value,
            size: pageSize.value
        }

        if (selectedCategoryId.value) {
            requestData.categoryId = selectedCategoryId.value
        }

        if (selectedTags.value.size > 0) {
            requestData.tagIds = Array.from(selectedTags.value)
        }

        const response = await axios.post('/quote/pageManager', requestData)

        if (response.data.code === 200) {
            quotes.value = response.data.data.records.map(quote => {
                if (!quote.category) {
                    quote.category = quote.categoryName || '';
                }
                if (quote.tags && !Array.isArray(quote.tags)) {
                    quote.tags = Object.values(quote.tags)
                }
                return quote
            })
            totalQuotes.value = response.data.data.total
        }
    } catch (error) {
        console.error('加载引文列表失败:', error)
    } finally {
        loading.value = false
    }
}

const fetchCategories = async (searchText = '') => {
    try {
        const response = await axios.get('/category/list', {
            params: { categoryName: searchText || undefined }
        })
        if (response.data.code === 200) {
            categories.value = response.data.data
        }
    } catch (error) {
        console.error('加载分类失败:', error)
    }
}

const fetchTags = async (searchText = '') => {
    try {
        // 构造请求参数，与后端TagQuery类对应
        const params = {
            tagName: searchText || undefined
        };

        const response = await axios.post('/tag/list', params);
        if (response.data.code === 200) {
            tags.value = response.data.data
        }
    } catch (error) {
        console.error('加载标签失败:', error)
    }
}

// 分类操作
const toggleCategory = (categoryId) => {
    selectedCategoryId.value = selectedCategoryId.value === categoryId ? null : categoryId
    refreshQuotes()
}

const removeCategory = () => {
    selectedCategoryId.value = null
    refreshQuotes()
}

const getCategoryName = (categoryId) => {
    const category = categories.value.find(c => c.id === categoryId)
    return category ? category.name : '未知分类'
}

// 标签操作
const toggleTag = (tagId) => {
    if (selectedTags.value.has(tagId)) {
        selectedTags.value.delete(tagId)
    } else {
        selectedTags.value.add(tagId)
    }
    refreshQuotes()
}

const removeTag = (tagId) => {
    selectedTags.value.delete(tagId)
    refreshQuotes()
}

const applyTag = (tagId) => {
    selectedTags.value.clear()
    selectedTags.value.add(tagId)
    refreshQuotes()
}

const getTagName = (tagId) => {
    const tag = tags.value.find(t => t.id === tagId)
    return tag ? tag.name : '未知标签'
}

// 分页和筛选
const refreshQuotes = () => {
    pageNo.value = 1
    fetchQuotes()
}

const changePage = (newPage) => {
    pageNo.value = newPage
    fetchQuotes()
}

const resetFilters = () => {
    selectedCategoryId.value = null
    selectedTags.value.clear()
    categorySearch.value = ''
    tagSearch.value = ''
    refreshQuotes()
}

// 状态数据
const deleting = ref(false) // 添加删除状态

// 删除操作
const confirmDelete = (quoteId) => {
    quoteToDelete.value = [quoteId] // 改为数组形式，与后端一致
    showDeleteModal.value = true
}

// 删除操作
const deleteQuote = async () => {
    if (!quoteToDelete.value || quoteToDelete.value.length === 0) {
        ElMessage.warning('请选择要删除的引文')
        return
    }
    deleting.value = true // 开始删除
    try {
        const response = await axios.post('/quote/delete', quoteToDelete.value)
        if (response.data.code === 200) {
            ElMessage.success('引文删除成功')
            showDeleteModal.value = false
            await fetchQuotes() // 等待列表刷新完成
        } else {
            ElMessage.error(response.data.message || '删除失败')
        }
    } catch (error) {
        console.error('删除引文失败:', error)
        ElMessage.error('删除失败，请稍后重试')
    } finally {
        deleting.value = false // 无论成功失败都重置状态
    }
}

// 编辑操作
const editQuote = (quoteId) => {
    router.push(`/quotes/edit/${quoteId}`)
}

// 工具函数
const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' }
    return new Date(dateString).toLocaleDateString('zh-CN', options)
}

// 搜索防抖
let categoryDebounceTimer = null
let tagDebounceTimer = null

const handleCategorySearch = () => {
    clearTimeout(categoryDebounceTimer)
    categoryDebounceTimer = setTimeout(() => {
        fetchCategories(categorySearch.value)
    }, 500)
}

const handleTagSearch = () => {
    clearTimeout(tagDebounceTimer)
    tagDebounceTimer = setTimeout(() => {
        fetchTags(tagSearch.value)
    }, 500)
}

const formatDateTime = (dateString) => {
    const options = {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    }
    return new Date(dateString).toLocaleString('zh-CN', options).replace(/\//g, '-')
}

// 监听器
watch(categorySearch, handleCategorySearch)
watch(tagSearch, handleTagSearch)
watch([selectedCategoryId, selectedTags], refreshQuotes)
</script>
    