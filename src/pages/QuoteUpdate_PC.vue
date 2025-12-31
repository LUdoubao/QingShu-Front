<template>
    <div class="min-h-screen bg-gray-50 flex flex-col">
        <!-- 顶部导航栏 - 响应式调整 -->
        <NavBar v-if="!isMobile" class="sticky top-0 z-30 backdrop-blur-sm shadow-sm" />

        <!-- 主体内容区 - 采用弹性布局实现响应式 -->
        <div class="flex-1 flex flex-col lg:flex-row">
            <!-- 左侧边栏 - 仅在大屏幕显示 -->
            <div class="hidden lg:block w-64 flex-shrink-0 border-r border-gray-200 bg-white h-[calc(100vh-48px)] sticky top-12 overflow-y-auto">
                <div class="p-4">
                    <h3 class="font-medium text-gray-900 mb-3">编辑指南</h3>
                    <ul class="text-sm text-gray-600 space-y-2">
                        <li class="flex items-start">
                            <i class="iconfont icon-gonggao text-amber-500 mt-1 mr-2"></i>
                            <span>修改内容需重新审核，请确保符合规范</span>
                        </li>
                        <li class="flex items-start">
                            <i class="iconfont icon-zhengque text-green-500 mt-1 mr-2"></i>
                            <span>标签和分类修改会影响内容推荐</span>
                        </li>
                        <li class="flex items-start">
                            <i class="iconfont icon-jinggao text-red-500 mt-1 mr-2"></i>
                            <span>请勿大幅修改原创性质和核心内容</span>
                        </li>
                    </ul>
                </div>
            </div>

            <!-- 中间主内容区 -->
            <div class="flex-1 max-w-4xl mx-auto w-full">
                <!-- 顶部标题栏 - 固定定位确保始终显示 -->
                <div class="fixed left-0 right-0 z-50 bg-white border-b border-gray-100 px-4 py-3 shadow-sm lg:static lg:mt-4 lg:mb-6 lg:border-0 lg:shadow-none lg:bg-transparent"
                     :class="isMobile ? 'top-0' : 'top-10'">
                    <div class="flex justify-between items-center max-w-3xl mx-auto lg:max-w-none">
                        <button
                            class="text-gray-500 hover:text-gray-900 transition-colors flex items-center gap-1"
                            @click="goBack"
                        >
                            <i class="iconfont icon-zuo text-lg mr-1 hidden sm:inline-block"></i>
                            <span>取消</span>
                        </button>
                        <h1 class="text-lg font-medium text-gray-900">编辑引文</h1>
                        <div class="flex items-center gap-2">
                            <!-- 自动保存提示文字（仅草稿状态显示） -->
                            <span v-if="isDraft" class="hidden sm:inline-block text-xs mr-1"
                                  :class="{'text-gray-500': saveStatus === 'default' || saveStatus === 'saving', 'text-green-500': saveStatus === 'success'}">
                                {{
                                    saveStatus === 'default' ? '草稿将自动保存' :
                                        saveStatus === 'saving' ? '保存中...' : '保存成功'
                                }}
                            </span>

                            <button
                                type="submit"
                                form="quoteForm"
                                class="px-4 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-md transition-colors flex items-center gap-1 disabled:opacity-70 disabled:cursor-not-allowed"
                                :disabled="!form.content || submitting || !form.categoryId || form.tagIds.length === 0"
                            >
                                <span v-if="submitting" class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                <span>{{ submitting ? '提交中...' : '提交' }}</span>
                            </button>
                        </div>
                    </div>
                </div>

                <!-- 加载状态 -->
                <div v-if="loading" class="bg-white p-4 lg:p-6 lg:mt-5 rounded-xl shadow-sm py-20 flex flex-col items-center justify-center mt-20 lg:mt-5">
                    <div class="w-12 h-12 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin mb-4"></div>
                    <p class="text-gray-500">加载中，请稍候...</p>
                </div>

                <!-- 表单主体 -->
                <form id="quoteForm" @submit.prevent="submitForm" class="bg-white p-4 lg:p-6 lg:mt-5 rounded-xl shadow-sm"
                      :class="{
                        'mt-20': isMobile,
                        'lg:mt-5': !isMobile
                    }" v-else>
                    <!-- 内容输入区 -->
                    <div class="mb-6 border border-gray-200 rounded-lg p-4 lg:p-5 transition-all">
                        <textarea
                            v-model="form.content"
                            placeholder="分享新鲜事..."
                            rows="6"
                            required
                            class="w-full px-3 py-3 bg-white placeholder-gray-400 focus:outline-none resize-none text-base rounded-lg border-0 focus:ring-0 transition-all lg:text-lg"
                            @input="handleContentChange"
                            @blur="handleBlurSave"
                        ></textarea>

                        <!-- 添加标签按钮 -->
                        <button
                            type="button"
                            class="flex items-center gap-1 px-2.5 py-1 rounded-full bg-gray-100 transition-colors mt-2 hover:bg-gray-200"
                            @click="goToTagSelect"
                            v-if="selectedTags.length === 0"
                        >
                            <i class="iconfont icon-biaoqian_o text-[14px] text-gray-500"></i>
                            <span class="text-[13px] text-gray-700">
                                添加标签
                                <span class="text-red-500">*</span>
                            </span>
                        </button>

                        <!-- 显示已选择的标签 -->
                        <div class="flex flex-wrap gap-2 mt-2" v-if="selectedTags.length > 0">
                            <span
                                class="flex items-center gap-1 px-2.5 py-1 rounded-full bg-gray-100 transition-colors hover:bg-gray-200"
                                v-for="tag in selectedTags"
                                :key="tag.id"
                            >
                                <i class="iconfont icon-biaoqian_o text-[14px] text-blue-600"></i>
                                <span class="text-[13px] text-gray-700">{{ tag.name }}</span>
                                <span
                                    class="ml-1 cursor-pointer hover:text-red-500 transition-colors text-xs"
                                    @click.stop="removeTag(tag.id)"
                                >×</span>
                            </span>
                            <button
                                type="button"
                                class="flex items-center gap-1 px-2.5 py-1 rounded-full bg-gray-100 transition-colors hover:bg-gray-200 text-xs"
                                @click="goToTagSelect"
                            >
                                <i class="iconfont icon-jiahao text-[12px] text-gray-500"></i>
                                <span class="text-[13px] text-gray-700">添加更多</span>
                            </button>
                        </div>
                    </div>

                    <!-- 整合的功能区域 -->
                    <div class="mb-6 border border-gray-200 rounded-lg p-4 lg:p-5 transition-all">
                        <!-- 作者 -->
                        <div class="flex items-center py-3 flex-col sm:flex-row">
                            <div class="flex items-center w-full sm:w-2/12 mb-2 sm:mb-0">
                                <i class="iconfont icon-zuozhe text-gray-900 mr-2 text-[16px]"></i>
                                <label class="text-sm font-medium text-gray-700">作者</label>
                            </div>
                            <div class="w-full sm:w-10/12">
                                <input
                                    v-model="form.author"
                                    type="text"
                                    placeholder="例如：鲁迅"
                                    class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm"
                                    @input="handleContentChange"
                                    @blur="handleBlurSave"
                                >
                            </div>
                        </div>

                        <!-- 分隔线 -->
                        <div class="border-t border-gray-100"></div>

                        <!-- 来源 -->
                        <div class="flex items-center py-3 flex-col sm:flex-row">
                            <div class="flex items-center w-full sm:w-1/6 mb-2 sm:mb-0">
                                <i class="iconfont icon-book text-gray-900 mr-2 text-[16px]"></i>
                                <label class="text-sm font-medium text-gray-700">来源</label>
                            </div>
                            <div class="w-full sm:w-5/6">
                                <input
                                    v-model="form.source"
                                    type="text"
                                    placeholder="例如：朝花夕拾"
                                    class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm"
                                    @input="handleContentChange"
                                    @blur="handleBlurSave"
                                >
                            </div>
                        </div>

                        <!-- 分隔线 -->
                        <div class="border-t border-gray-100"></div>

                        <!-- 分类选择 -->
                        <div class="flex items-center py-3 flex-col sm:flex-row">
                            <div class="flex items-center w-full sm:w-2/12 mb-2 sm:mb-0">
                                <i class="iconfont icon-fenlei text-gray-900 mr-2 text-[16px]"></i>
                                <label class="text-sm font-medium text-gray-700">
                                    分类
                                </label>
                            </div>
                            <div class="w-full sm:w-10/12">
                                <!-- 自定义下拉框触发器 -->
                                <div
                                    class="relative category-dropdown-container"
                                    @click="isCategoryOpen = !isCategoryOpen"
                                >
                                    <div class="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-white cursor-pointer hover:border-gray-300 transition-all flex justify-between items-center">
                                        <span v-if="form.categoryId">
                                            {{ categories.find(c => c.id === form.categoryId)?.name || '选择分类' }}
                                        </span>
                                        <span v-else class="text-gray-400">选择分类</span>
                                        <i class="iconfont" :class="isCategoryOpen ? 'icon-xiala-copy' : 'icon-xiala'" style="font-size: 16px; color: #9CA3AF;"></i>
                                    </div>

                                    <!-- 下拉选项列表 -->
                                    <div
                                        v-if="isCategoryOpen"
                                        class="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-lg border border-gray-100 z-10 max-h-60 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200"
                                    >
                                        <div
                                            v-for="category in categories"
                                            :key="category.id"
                                            class="px-3 py-2.5 text-sm hover:bg-gray-50 cursor-pointer transition-colors flex items-center"
                                            @click.stop="selectCategory(category.id)"
                                        >
                                            <i
                                                class="iconfont icon-duigou text-blue-500 mr-2"
                                                v-if="form.categoryId === category.id"
                                                style="font-size: 14px;"
                                            ></i>
                                            <span v-else class="w-4"></span> <!-- 占位元素，保持对齐 -->
                                            {{ category.name }}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- 分隔线 -->
                        <div class="border-t border-gray-100"></div>

                        <!-- 是否原创选择 -->
                        <div class="flex items-center py-3 flex-col sm:flex-row">
                            <div class="flex items-center w-full sm:w-2/12 mb-2 sm:mb-0">
                                <i class="iconfont icon-yuanchuang text-gray-900 mr-2 text-[16px]"></i>
                                <label class="text-sm font-medium text-gray-700">
                                    原创
                                </label>
                            </div>
                            <div class="w-full sm:w-10/12">
                                <div class="flex rounded-lg overflow-hidden border border-gray-200 h-12">
                                    <!-- 原创选项 -->
                                    <div
                                        @click="form.original = '1'; handleContentChange()"
                                        class="flex-1 transition-all duration-200 cursor-pointer flex flex-col justify-center px-2"
                                        :class="form.original === '1'
                        ? 'bg-blue-500 text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-50'"
                                    >
                                        <div class="text-center">
                                            <span class="font-medium text-sm">原创</span>
                                        </div>
                                        <div class="text-center mt-0.5">
                        <span class="text-[11px]" :class="form.original === '1' ? 'text-blue-100' : 'text-gray-500'">
                            可设置分享权限
                        </span>
                                        </div>
                                    </div>

                                    <!-- 分隔线 -->
                                    <div class="w-px bg-gray-200" :class="form.original === '1' ? 'bg-blue-400' : ''"></div>

                                    <!-- 非原创选项 -->
                                    <div
                                        @click="form.original = '0'; handleContentChange()"
                                        class="flex-1 transition-all duration-200 cursor-pointer flex flex-col justify-center px-2"
                                        :class="form.original === '0'
                        ? 'bg-blue-500 text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-50'"
                                    >
                                        <div class="text-center">
                                            <span class="font-medium text-sm">非原创</span>
                                        </div>
                                        <div class="text-center mt-0.5">
                        <span class="text-[11px]" :class="form.original === '0' ? 'text-blue-100' : 'text-gray-500'">
                            默认公开分享
                        </span>
                                        </div>
                                    </div>
                                </div>
                                <!-- 隐藏的原生单选按钮用于表单验证 -->
                                <input type="radio" name="original" value="1" v-model="form.original" class="hidden" required>
                                <input type="radio" name="original" value="0" v-model="form.original" class="hidden" required>
                            </div>
                        </div>
                    </div>
                </form>

                <!-- 底部提示 -->
                <div class="mt-4 px-4 text-xs text-amber-600 text-center pb-5 lg:max-w-3xl lg:mx-auto">
                    <p>修改即表示你同意遵守社区规范和内容版权相关规定</p>
                </div>
            </div>

            <!-- 右侧边栏 - 仅在大屏幕显示 -->
            <div class="hidden lg:block w-80 flex-shrink-0 p-6">
                <div class="sticky top-20 bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                    <h3 class="font-medium text-gray-900 mb-3">推荐分类</h3>
                    <div class="flex flex-wrap gap-2 mb-4">
                        <span
                            class="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm cursor-pointer hover:bg-gray-200 transition-colors"
                            @click="form.categoryId = category.id; isCategoryOpen = false; handleContentChange()"
                            v-for="category in categories.slice(0, 6)"
                            :key="category.id"
                        >
                            {{ category.name }}
                        </span>
                    </div>

                    <h3 class="font-medium text-gray-900 mb-3 mt-6">编辑提示</h3>
                    <ul class="text-sm text-gray-600 space-y-3">
                        <li class="flex items-start">
                            <i class="iconfont icon-lightbulb text-blue-500 mt-0.5 mr-2"></i>
                            <span>修改标签可优化内容推荐效果</span>
                        </li>
                        <li class="flex items-start">
                            <i class="iconfont icon-shoucang1 text-green-500 mt-0.5 mr-2"></i>
                            <span>完善作者和来源信息提升专业性</span>
                        </li>
                        <li class="flex items-start">
                            <i class="iconfont icon-edit text-purple-500 mt-0.5 mr-2"></i>
                            <span>修改后需重新审核，预计1-2小时</span>
                        </li>
                    </ul>
                </div>
            </div>
        </div>

        <!-- 保存失败重试弹窗（仅草稿状态显示） -->
        <div v-if="isDraft && showRetryDialog" class="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50 p-4">
            <div class="bg-white rounded-xl p-6 max-w-md w-full">
                <h3 class="text-lg font-medium text-gray-900 mb-2">保存失败</h3>
                <p class="text-gray-600 mb-4">{{ saveErrorMsg || '网络异常或服务器错误，请重试' }}</p>
                <div class="flex gap-3 justify-end">
                    <button
                        class="px-4 py-2 border border-gray-200 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                        @click="showRetryDialog = false"
                    >
                        取消
                    </button>
                    <button
                        class="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                        @click="retrySave"
                    >
                        重试
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, shallowRef, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from '@/api'
import { showToast } from '@/utils/toast'
import NavBar from "@/components/NavBar.vue";

// 防抖函数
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

// 节流函数（用于控制保存频率）
const throttle = (func, interval = 3000) => {
    let lastTime = 0
    return (...args) => {
        const now = Date.now()
        if (now - lastTime >= interval) {
            lastTime = now
            func.apply(this, args)
        }
    }
}

const route = useRoute()
const router = useRouter()
const isMobile = ref(false)

// 表单数据
const form = ref({
    id: '',
    content: '',
    author: '',
    source: '',
    categoryId: '',
    tagIds: [],
    original: '0',  // 默认非原创
    createdId: ''
})

const originalQuote = ref(null) // 保存原始引文数据
const isDraft = ref(false) // 判断是否为草稿状态

// 状态数据
const loading = ref(true)
const submitting = ref(false)
const categories = ref([])
const tags = ref([])
const tagSearch = ref('')
const selectedTags = ref([])
const isCategoryOpen = ref(false) // 控制分类下拉框显示/隐藏
let tagDebounceTimer = null
const lastTagIds = ref('') // 用于记录上一次的标签ID，避免重复请求
const isLoadingTags = ref(false) // 标签加载状态

// 草稿自动保存相关状态
const isSavingDraft = ref(false)
const saveStatus = ref('default') // default:默认提示, saving:保存中, success:保存成功
const showRetryDialog = ref(false)
const saveErrorMsg = ref('')
const autoSaveTimer = ref(null)

// 暂存数据的键名
const initialStorageKey = `quote_edit_${route.params.id || 'temp'}`;
let STORAGE_KEY = initialStorageKey; // 使用let以便在ID变化时更新

// 检查屏幕尺寸
const checkScreenSize = () => {
    isMobile.value = window.innerWidth < 768
}

// 获取引文详情
const fetchQuoteDetail = async (id) => {
    try {
        const response = await axios.get(`/quote/updateDetail/${id}`)
        if (response.data.code === 200) {
            const quote = response.data.data
            originalQuote.value = { ...quote } // 保存原始数据
            // 判断是否为草稿状态
            isDraft.value = quote.status === 3

            console.log(isDraft.value)
            form.value = {
                id: quote.id,
                content: quote.content,
                author: quote.author || '',
                source: quote.source || '',
                categoryId: quote.categoryId || '',
                tagIds: quote.tags ? quote.tags.map(tag => tag.id) : [],
                original: quote.original ? '1' : '0',
                createdId: quote.createdId
            }
            selectedTags.value = quote.tags || []

            // 保存到本地存储，防止数据丢失
            saveToLocalStorage();

            // 如果是草稿状态，启动自动保存
            if (isDraft.value) {
                startAutoSave();
            }
        } else {
            showToast(response.data.message || '获取引文详情失败')
            goBack()
        }
    } catch (error) {
        console.error('获取引文详情失败:', error)
        showToast('获取引文详情失败')
        goBack()
    } finally {
        loading.value = false
    }
}

// 获取分类列表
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

// 获取标签列表（带搜索功能）
const fetchTags = async (searchText = '') => {
    try {
        // 构造请求参数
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

// 处理从路由参数返回的标签
const processTags = async (tagIdsStr) => {
    if (isLoadingTags.value) return
    if (tagIdsStr === lastTagIds.value) return

    lastTagIds.value = tagIdsStr

    try {
        isLoadingTags.value = true
        const tagIds = JSON.parse(tagIdsStr)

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
            form.value.tagIds = tagIds
        } else {
            selectedTags.value = []
            form.value.tagIds = []
        }

        // 保存到本地存储
        saveToLocalStorage();

        // 如果是草稿，触发自动保存
        if (isDraft.value) {
            handleContentChange();
        }
    } catch (error) {
        console.error('解析标签ID失败:', error)
    } finally {
        isLoadingTags.value = false
    }
}

// 创建防抖版本的处理函数
const debouncedProcessTags = shallowRef(debounce(processTags, 500))

// 处理从路由参数返回的标签
const handleTagsFromRoute = (tagIdsStr) => {
    if (typeof tagIdsStr !== 'string' || !tagIdsStr.trim()) {
        selectedTags.value = []
        form.value.tagIds = []
        lastTagIds.value = ''
        return
    }

    debouncedProcessTags.value(tagIdsStr)
}

// 标签搜索防抖处理
const handleTagSearch = () => {
    clearTimeout(tagDebounceTimer)
    tagDebounceTimer = setTimeout(() => {
        fetchTags(tagSearch.value)
    }, 500)
}

// 过滤标签
const filteredTags = computed(() => {
    return tags.value.filter(tag =>
        tag.name.toLowerCase().includes(tagSearch.value.toLowerCase())
    )
})

// 移除标签
const removeTag = (tagId) => {
    if (typeof tagId === 'undefined') return

    form.value.tagIds = form.value.tagIds.filter(id => id !== tagId)
    selectedTags.value = selectedTags.value.filter(tag => tag.id !== tagId)

    // 保存到本地存储
    saveToLocalStorage();

    // 如果是草稿，触发自动保存
    if (isDraft.value) {
        handleContentChange();
    }
}

// 选择分类
const selectCategory = (categoryId) => {
    form.value.categoryId = categoryId
    isCategoryOpen.value = false

    // 保存到本地存储
    saveToLocalStorage();

    // 如果是草稿，触发自动保存
    if (isDraft.value) {
        handleContentChange();
    }
}

// 保存数据到本地存储
const saveToLocalStorage = () => {
    try {
        const dataToSave = {
            form: form.value,
            selectedTags: selectedTags.value,
            isDraft: isDraft.value,
            timestamp: new Date().getTime()
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    } catch (error) {
        console.error('保存数据到本地存储失败:', error);
    }
}

// 从本地存储恢复数据
const restoreFromLocalStorage = () => {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);
        if (savedData) {
            const parsedData = JSON.parse(savedData);
            // 检查数据是否有效（1小时内）
            const oneHourAgo = new Date().getTime() - 3600000;
            if (parsedData.timestamp && parsedData.timestamp > oneHourAgo) {
                form.value = parsedData.form;
                selectedTags.value = parsedData.selectedTags;
                isDraft.value = parsedData.isDraft || false;
            } else {
                // 数据过期，清除
                localStorage.removeItem(STORAGE_KEY);
                fetchQuoteDetail(route.params.id)
            }
        } else {
            fetchQuoteDetail(route.params.id)
        }
    } catch (error) {
        console.error('从本地存储恢复数据失败:', error);
        localStorage.removeItem(STORAGE_KEY);
        fetchQuoteDetail(route.params.id)
    }
}

// 清除本地存储的数据
const clearLocalStorage = () => {
    localStorage.removeItem(initialStorageKey);
    localStorage.removeItem(STORAGE_KEY);
}

// 跳转到标签选择页面
const goToTagSelect = () => {
    // 保存当前表单数据
    saveToLocalStorage();

    const currentTagIds = selectedTags.value.map(tag => tag.id)
    router.push({
        path: '/tags',
        query: {
            selectedTags: JSON.stringify(currentTagIds),
            from: 'update',
            quoteId: form.value.id
        }
    })
}

// 构建更新前的引文对象
const buildBeforeQuoteVo = () => {
    if (!originalQuote.value) return null

    const category = categories.value.find(c => c.id === originalQuote.value.categoryId)

    return {
        id: originalQuote.value.id,
        content: originalQuote.value.content,
        author: originalQuote.value.author || '',
        source: originalQuote.value.source || '',
        original: originalQuote.value.original || 0,
        categoryId: originalQuote.value.categoryId || '',
        categoryName: category ? category.name : '',
        tags: originalQuote.value.tags || [],
        status: originalQuote.value.status || 4,
    }
}

// 构建更新后的引文对象
const buildAfterQuoteVo = () => {
    const selectedCategory = categories.value.find(c => c.id === form.value.categoryId)

    return {
        id: form.value.id,
        content: form.value.content,
        author: form.value.author || '',
        source: form.value.source || '',
        categoryName: selectedCategory ? selectedCategory.name : '',
        original: form.value.original === '1' ? 1 : 0,
        categoryId: form.value.categoryId || '',
        tags: selectedTags.value.filter(tag => form.value.tagIds.includes(tag.id)),
        createdId: form.value.createdId,
        status: 0,
    }
}

// 表单提交
const submitForm = async () => {
    if (!form.value.content.trim()) {
        showToast('内容不能为空')
        return
    }

    if (!form.value.categoryId) {
        showToast('请选择分类')
        return
    }

    // 检查是否有选中的标签
    if (form.value.tagIds.length === 0) {
        showToast('请至少选择一个标签')
        return
    }

    submitting.value = true
    try {
        // 草稿状态调用创建接口
        if (isDraft.value) {
            const quoteDto = {
                id: form.value.id,
                content: form.value.content,
                author: form.value.author,
                source: form.value.source,
                categoryId: form.value.categoryId,
                tagIds: form.value.tagIds,
                original: form.value.original === '1' ? 1 : 0
            };
            
            const response = await axios.post('/quote/create', quoteDto);
            if (response.data.code === 200) {
                showToast('引文创建成功，请耐心等待审核');
                // 提交成功后清除本地存储（包括初始键和当前键）
                clearLocalStorage();
                goBack();
            } else {
                showToast(response.data.message || '创建失败');
            }
        } 
        // 非草稿状态调用更新接口
        else {
            const updateDto = {
                quoteId: form.value.id,
                beforeQuoteVo: buildBeforeQuoteVo(),
                afterQuoteVo: buildAfterQuoteVo()
            }

            const response = await axios.post('/quote/update', updateDto)
            if (response.data.code === 200) {
                showToast('提交更新成功，请耐心等待审核')
                // 提交成功后清除本地存储（包括初始键和当前键）
                clearLocalStorage();
                goBack()
            } else {
                showToast(response.data.message || '更新失败')
            }
        }
    } catch (error) {
        throw error
    } finally {
        submitting.value = false
    }
}

// 返回列表
const goBack = () => {
    // 返回时清除本地存储（包括初始键和当前键）
    clearLocalStorage();
    router.push('/creator/articles')
}

// 草稿自动保存相关函数
const saveAsDraft = async () => {
    if (!isDraft.value || isSavingDraft.value || submitting.value) return
    isSavingDraft.value = true
    saveStatus.value = 'saving'

    // 空表单无需保存
    if (!form.value.content && !form.value.author && !form.value.source && !form.value.categoryId) {
        isSavingDraft.value = false
        saveStatus.value = 'default'
        return
    }

    try {
        const response = await axios.post('/quote/saveAsDraft', {
            id: form.value.id,
            content: form.value.content,
            author: form.value.author,
            source: form.value.source,
            categoryId: form.value.categoryId,
            tagIds: form.value.tagIds,
            original: form.value.original === '1' ? 1 : 0
        })

        if (response.data.code === 200) {
            const id = response.data.data
            // 如果ID发生变化，更新STORAGE_KEY以确保后续操作使用正确的键
            if (form.value.id !== id) {
                // 先保存当前的STORAGE_KEY作为旧键
                const oldStorageKey = STORAGE_KEY;
                form.value.id = id
                // 更新STORAGE_KEY，这样goBack时能清除正确的缓存
                STORAGE_KEY = `quote_edit_${id}`
                // 移除旧的本地存储键
                localStorage.removeItem(oldStorageKey);
            }
            saveToLocalStorage()
            showRetryDialog.value = false
            saveStatus.value = 'success'
        }
    } catch (error) {
        saveErrorMsg.value = error.response?.data?.message || '网络异常，请检查网络连接'
        showRetryDialog.value = true
        saveStatus.value = 'default'
        console.error('保存草稿失败:', error)
    } finally {
        isSavingDraft.value = false
    }
}

// 节流后的保存函数
const throttledSaveAsDraft = throttle(saveAsDraft)

// 内容变化处理
const handleContentChange = () => {
    if (!isDraft.value) return

    saveToLocalStorage()
    throttledSaveAsDraft()
}

// 焦点离开时保存
const handleBlurSave = () => {
    if (isDraft.value && !isSavingDraft.value && !submitting.value) {
        saveAsDraft()
    }
}

// 重试保存
const retrySave = () => {
    showRetryDialog.value = false
    if (isDraft.value) {
        saveAsDraft()
    }
}

// 启动自动保存定时器
const startAutoSave = () => {
    if (!isDraft.value || autoSaveTimer.value) return

    // 7秒自动保存一次
    autoSaveTimer.value = setInterval(() => {
        if (!isSavingDraft.value && !submitting.value && form.value.content) {
            saveAsDraft()
        }
    }, 7000)
}

// 停止自动保存
const stopAutoSave = () => {
    if (autoSaveTimer.value) {
        clearInterval(autoSaveTimer.value)
        autoSaveTimer.value = null
    }
}

// 快捷键处理 (Ctrl+S/Cmd+S)
const handleKeydown = (e) => {
    if (isDraft.value && (e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        if (!isSavingDraft.value && !submitting.value) {
            saveAsDraft()
        }
    }
}

// 页面离开时处理
const handleBeforeUnload = () => {
    if (isDraft.value && form.value.content) {
        saveToLocalStorage()
        return '你有未保存的草稿内容，是否确定离开？'
    }
}

// 监听表单数据变化，自动保存（仅草稿状态）
watch([
    () => form.value.content,
    () => form.value.author,
    () => form.value.source,
    () => form.value.categoryId,
    () => form.value.original,
    () => form.value.tagIds
], debounce(() => {
    saveToLocalStorage();
    if (isDraft.value) {
        throttledSaveAsDraft();
    }
}, 500))

// 点击外部关闭下拉框
const handleClickOutside = (e) => {
    const categoryDropdown = document.querySelector('.category-dropdown-container')
    if (categoryDropdown && !categoryDropdown.contains(e.target)) {
        isCategoryOpen.value = false
    }
}

// 初始化数据
onMounted(async () => {
    checkScreenSize()
    window.addEventListener('resize', checkScreenSize)
    document.addEventListener('keydown', handleKeydown)
    window.addEventListener('beforeunload', handleBeforeUnload)
    await fetchCategories()

    // 先尝试从本地存储恢复数据
    restoreFromLocalStorage();

    if ( !route.query.tags  && form.value.tagIds.length > 0) {
        // 如果从本地存储加载了数据且有标签ID，获取标签详情
        try {
            const params = { ids: form.value.tagIds };
            const response = await axios.post('/tag/list', params);
            selectedTags.value = response.data.data
        } catch (error) {
            console.error('加载已选标签详情失败:', error)
        }

        // 如果是草稿状态，启动自动保存
        if (isDraft.value) {
            startAutoSave();
        }
    } else if (route.query.tags) {
        handleTagsFromRoute(route.query.tags)
    }
    loading.value = false;
    document.addEventListener('click', handleClickOutside)
})

// 组件卸载前清理
onBeforeUnmount(() => {
    stopAutoSave()
    clearLocalStorage();
})

onUnmounted(() => {
    window.removeEventListener('resize', checkScreenSize)
    document.removeEventListener('click', handleClickOutside)
    document.removeEventListener('keydown', handleKeydown)
    window.removeEventListener('beforeunload', handleBeforeUnload)
})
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

/* 响应式补充样式 */
@media (min-width: 1024px) {
    .lg\:content-auto {
        content-visibility: auto;
    }
}

/* 弹窗动画 */
.fade-in {
    animation: fadeIn 0.3s ease-in-out;
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(-10px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}
</style>