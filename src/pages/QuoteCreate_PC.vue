<template>
    <div class="min-h-screen bg-gray-50 flex flex-col">
        <!-- 顶部导航栏 - 响应式调整 -->
        <NavBar v-if="!isMobile" class="sticky top-0 z-30 backdrop-blur-sm shadow-sm" />

        <!-- 主体内容区 - 采用弹性布局实现响应式 -->
        <div class="flex-1 flex flex-col lg:flex-row">
            <!-- 左侧边栏 - 仅在大屏幕显示 -->
            <div class="hidden lg:block w-64 flex-shrink-0 border-r border-gray-200 bg-white h-[calc(100vh-48px)] sticky top-12 overflow-y-auto">
                <div class="p-4">
                    <h3 class="font-medium text-gray-900 mb-3">发布指南</h3>
                    <ul class="text-sm text-gray-600 space-y-2">
                        <li class="flex items-start">
                            <i class="iconfont icon-gonggao text-amber-500 mt-1 mr-2"></i>
                            <span>请确保引文内容符合社区规范</span>
                        </li>
                        <li class="flex items-start">
                            <i class="iconfont icon-zhengque text-green-500 mt-1 mr-2"></i>
                            <span>原创内容可设置个性化分享权限</span>
                        </li>
                        <li class="flex items-start">
                            <i class="iconfont icon-jinggao text-red-500 mt-1 mr-2"></i>
                            <span>请勿发布侵权或违法内容</span>
                        </li>
                    </ul>
                </div>
            </div>

            <!-- 中间主内容区 -->
            <div class="flex-1 max-w-4xl mx-auto w-full">
                <!-- 顶部标题栏 - 固定定位确保始终显示 -->
                <div class="fixed left-0 right-0 z-50 bg-white border-b border-gray-100 px-4 py-3 shadow-sm lg:static lg:mt-4
                 lg:mb-6 lg:border-0 lg:shadow-none lg:bg-transparent"
                     :class="isMobile ? 'top-0' : 'top-10'">
                    <div class="flex justify-between items-center max-w-3xl mx-auto lg:max-w-none">
                        <!-- 取消按钮 -->
                        <button
                            class="text-gray-500 hover:text-gray-900 transition-colors flex items-center gap-1"
                            @click="cancelCreate"
                        >
                            <i class="iconfont icon-zuo text-lg mr-1 hidden sm:inline-block"></i>
                            <span>取消</span>
                        </button>

                        <!-- 标题 - 始终居中 -->
                        <h1 class="text-lg font-medium text-gray-900">发布引文</h1>

                        <!-- 自动保存提示 + 发布按钮（右侧组合）- 动态切换提示文字 -->
                        <div class="flex items-center gap-2">
                            <!-- 自动保存提示文字（动态切换）- 仅大屏幕显示 -->
                            <span class="hidden sm:inline-block text-xs mr-1"
                                  :class="{'text-gray-500': saveStatus === 'default' || saveStatus === 'saving', 'text-green-500': saveStatus === 'success'}">
                                {{
                                    saveStatus === 'default' ? '文章将自动保存在草稿箱中' :
                                        saveStatus === 'saving' ? '保存中...' : '保存成功'
                                }}
                            </span>

                            <!-- 发布按钮 -->
                            <button
                                type="submit"
                                form="quoteForm"
                                class="px-4 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-md transition-colors flex items-center gap-1 disabled:opacity-70 disabled:cursor-not-allowed"
                                :disabled="!form.content || isSubmitting || !form.categoryId"
                            >
                                <span v-if="isSubmitting" class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                <span>{{ isSubmitting ? '发布中...' : '发布' }}</span>
                            </button>
                        </div>
                    </div>
                </div>

                <!-- 表单主体 - 响应式调整边距和宽度 -->
                <form id="quoteForm" @submit.prevent="submitForm" class="bg-white p-4 lg:p-6 lg:mt-5 rounded-xl shadow-sm"
                      :class="{
                        'mt-20': isMobile,  // 移动端添加20的margin-top（约5rem），避开标题栏
                        'lg:mt-5': !isMobile  // PC端保持原有样式
                    }"
                >
                    <!-- 内容输入区 - 优化PC端显示 -->
                    <div class="mb-6 border border-gray-200 rounded-lg p-4 lg:p-5 transition-all">
                        <textarea
                            v-model="form.content"
                            placeholder="分享新鲜事..."
                            rows="6"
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
                                @click="goToTagSelect"
                                v-for="tag in selectedTags"
                                :key="tag.id"
                            >
                                <i class="iconfont icon-biaoqian_o text-[14px] text-blue-600"></i>
                                <span class="text-[13px] text-gray-700">{{ tag.name }}</span>
                            </span>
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
                                    @blur="handleBlurSave"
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
                    <p>发布即表示你同意遵守社区规范和内容版权相关规定</p>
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

                    <h3 class="font-medium text-gray-900 mb-3 mt-6">发布提示</h3>
                    <ul class="text-sm text-gray-600 space-y-3">
                        <li class="flex items-start">
                            <i class="iconfont icon-lightbulb text-blue-500 mt-0.5 mr-2"></i>
                            <span>添加合适的标签可获得更多曝光</span>
                        </li>
                        <li class="flex items-start">
                            <i class="iconfont icon-shoucang1 text-green-500 mt-0.5 mr-2"></i>
                            <span>优质内容将有机会被推荐至首页</span>
                        </li>
                        <li class="flex items-start">
                            <i class="iconfont icon-edit text-purple-500 mt-0.5 mr-2"></i>
                            <span>完整填写作者和来源信息可提升专业性</span>
                        </li>
                    </ul>
                </div>
            </div>
        </div>

        <!-- 保存失败重试弹窗 -->
        <div v-if="showRetryDialog" class="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50 p-4">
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
import { onMounted, onUnmounted, ref, shallowRef, watch, onBeforeUnmount, onDeactivated } from 'vue'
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

const router = useRouter()
const route = useRoute()
const isMobile = ref(false)

// 表单数据
const form = ref({
    id: '',
    content: '',
    author: '',
    source: '',
    categoryId: '',
    tagIds: [],
    original: '0'  // 默认非原创
})

// 分类相关
const categories = ref([])
const isCategoryOpen = ref(false) // 控制分类下拉框显示/隐藏
// 标签相关
const selectedTags = ref([])
const lastTagIds = ref('') // 用于记录上一次的标签ID，避免重复请求
const isLoadingTags = ref(false) // 标签加载状态

// 状态管理
const isSubmitting = ref(false)
const isSavingDraft = ref(false) // 草稿保存状态
const STORAGE_KEY = 'quoteDraftData' // 本地存储键名
const autoSaveTimer = ref(null) // 自动保存定时器
const showRetryDialog = ref(false) // 保存失败重试弹窗
const saveErrorMsg = ref('') // 保存失败信息
// 新增：自动保存提示状态（default:默认提示, saving:保存中, success:保存成功）
const saveStatus = ref('default')

// 屏幕尺寸检测
const checkScreenSize = () => {
    isMobile.value = window.innerWidth < 768
}

// 保存表单数据到本地存储（防抖）
const saveFormData = debounce((id) => {
    try {
        const dataToSave = {
            id: id || form.value.id ||  '',
            content: form.value.content,
            author: form.value.author,
            source: form.value.source,
            categoryId: form.value.categoryId,
            tagIds: form.value.tagIds,
            original: form.value.original,
            timestamp: new Date().getTime() // 添加时间戳用于过期判断
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave))
    } catch (error) {
        console.error('保存表单数据到本地失败:', error)
    }
}, 500)

// 从本地存储加载表单数据
const loadFormData = () => {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY)
        if (savedData) {
            const parsedData = JSON.parse(savedData)
            // 检查数据是否在24小时内
            const now = new Date().getTime()
            const oneDay = 24 * 60 * 60 * 1000
            if (now - parsedData.timestamp < oneDay) {
                form.value = {
                    id: parsedData.id,
                    content: parsedData.content,
                    author: parsedData.author,
                    source: parsedData.source,
                    categoryId: parsedData.categoryId,
                    tagIds: parsedData.tagIds,
                    original: parsedData.original
                }
                return true
            }
        }
    } catch (error) {
        console.error('加载表单数据失败:', error)
    }
    return false
}

// 保存为草稿（全自动化，无需手动触发）
const saveAsDraft = async (isAutoSave = true) => {
    if (isSavingDraft.value) return
    isSavingDraft.value = true
    saveStatus.value = 'saving' // 切换为"保存中"状态

    // 空表单无需保存
    if (!form.value.content && !form.value.author && !form.value.source && !form.value.categoryId) {
        isSavingDraft.value = false
        saveStatus.value = 'default' // 恢复默认提示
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
            form.value.id = id
            // 同步更新本地存储
            saveFormData(id)
            // 关闭重试弹窗（如果打开）
            showRetryDialog.value = false
            // 切换为"保存成功"状态
            saveStatus.value = 'success'
        }
    } catch (error) {
        saveErrorMsg.value = error.response?.data?.message || '网络异常，请检查网络连接'
        showRetryDialog.value = true
        saveStatus.value = 'default' // 保存失败，恢复默认提示
        console.error('保存草稿失败:', error)
    } finally {
        isSavingDraft.value = false
    }
}

// 节流后的保存函数（3秒内最多执行一次）
const throttledSaveAsDraft = throttle(saveAsDraft)

// 内容变化处理（防抖保存本地 + 节流保存后端）
const handleContentChange = () => {
    // 保存到本地存储（防抖）
    saveFormData()
    // 保存到后端（节流）
    throttledSaveAsDraft(true)
}

// 焦点离开时保存
const handleBlurSave = () => {
    if (!isSavingDraft.value) {
        saveAsDraft(true)
    }
}

// 重试保存
const retrySave = () => {
    showRetryDialog.value = false
    saveAsDraft(true)
}

// 快捷键处理（Ctrl+S/Cmd+S - 触发自动保存，无手动保存按钮）
const handleKeydown = (e) => {
    // 检测Ctrl+S或Cmd+S
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault() // 阻止浏览器默认保存行为
        if (!isSavingDraft.value && !isSubmitting.value) {
            saveAsDraft(true) // 触发自动保存逻辑
        }
    }
}

// 页面离开时保存并清除缓存
const handleBeforeUnload = () => {
    // 仅保存到本地，避免阻塞页面卸载
    saveFormData()

    // 清除缓存（页面关闭时清除缓存）
    setTimeout(() => {
        clearFormData()
    }, 0)

    // 如果有未保存的内容，提示用户
    if (form.value.content) {
        return '你有未保存的内容，是否确定离开？'
    }
}

// 清除本地存储的表单数据
const clearFormData = () => {
    localStorage.removeItem(STORAGE_KEY)
    // 同时重置表单数据
    form.value = {
        id: '',
        content: '',
        author: '',
        source: '',
        categoryId: '',
        tagIds: [],
        original: '0'
    }
    selectedTags.value = []
}

// 初始化加载
onMounted(async () => {
    checkScreenSize()
    await fetchCategories()

    // 先尝试从本地存储加载数据
    const loadedFromStorage = loadFormData()

    // 如果没有从本地存储加载到数据，再检查路由参数
    if (!loadedFromStorage && route.query.tags) {
        handleTagsFromRoute(route.query.tags)
    } else if (loadedFromStorage && !route.query.tags && form.value.tagIds.length > 0) {
        // 如果从本地存储加载了数据且有标签ID，获取标签详情
        try {
            const params = { ids: form.value.tagIds };
            const response = await axios.post('/tag/list', params);
            selectedTags.value = response.data.data
        } catch (error) {
            console.error('加载已选标签详情失败:', error)
        }
    } else if (route.query.tags) {
        handleTagsFromRoute(route.query.tags)
    }

    // 注册事件监听
    document.addEventListener('click', handleClickOutside)
    document.addEventListener('keydown', handleKeydown)
    window.addEventListener('beforeunload', handleBeforeUnload)

    // 启动自动保存定时器（7秒间隔）
    autoSaveTimer.value = setInterval(() => {
        if (!isSavingDraft.value && !isSubmitting.value && form.value.content) {
            saveAsDraft(true)
        }
    }, 7000)
})

// 监听路由参数变化，确保从标签选择页面返回时能正确更新标签
watch(() => route.query.tags, (newTags) => {
    if (newTags) {
        handleTagsFromRoute(newTags)
    }
})

// 组件卸载前清理
onBeforeUnmount(() => {
    // 清除定时器
    if (autoSaveTimer.value) {
        clearInterval(autoSaveTimer.value)
    }
    // 移除事件监听
    document.removeEventListener('click', handleClickOutside)
    document.removeEventListener('keydown', handleKeydown)
    window.removeEventListener('beforeunload', handleBeforeUnload)

    // 组件卸载时不清除本地存储的数据，只有在提交成功或取消时才清除
    // clearFormData()
})

// 组件失活时不自动清除数据，避免标签选择返回时数据丢失
// onDeactivated(() => {
//     clearFormData()
// })

// 组件卸载时移除事件监听
onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside)
})

// 处理从路由参数返回的标签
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
            saveFormData() // 保存更新后的标签数据
            return
        }

        if (Array.isArray(tagIds) && tagIds.length > 0) {
            // 从接口中获取标签信息
            const params = { ids: tagIds };
            const response = await axios.post('/tag/list', params);
            selectedTags.value = response.data.data
            // 更新表单中的tagIds
            form.value.tagIds = tagIds
            saveFormData() // 保存更新后的标签数据
            handleContentChange() // 触发保存
        } else {
            // 如果标签为空，清空选择
            selectedTags.value = []
            form.value.tagIds = []
            saveFormData() // 保存更新后的标签数据
            handleContentChange() // 触发保存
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

// 选择分类
const selectCategory = (categoryId) => {
    form.value.categoryId = categoryId
    isCategoryOpen.value = false
    handleContentChange() // 触发保存
}

// 跳转到标签选择页面，并携带当前已选中的标签ID
const goToTagSelect = () => {
    const currentTagIds = selectedTags.value.map(tag => tag.id)
    saveFormData() // 跳转前保存表单数据
    router.push({
        path: '/tags',
        query: {
            selectedTags: JSON.stringify(currentTagIds),
            quoteId: ''
        }
    })
}

// 表单提交
const submitForm = async () => {
    if (isSubmitting.value) return
    isSubmitting.value = true

    if (!form.value.content) {
        showToast('请填写引文内容')
        isSubmitting.value = false
        return
    }
    if (!form.value.categoryId) {
        showToast('请选择分类')
        isSubmitting.value = false
        return
    }
    if (!form.value.tagIds || form.value.tagIds.length === 0) {
        showToast('请添加标签')
        isSubmitting.value = false
        return
    }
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
            showToast('发布成功,请耐心等待审核')
            clearFormData() // 提交成功后清除本地存储
            await router.push('/quotes')
        }
    } catch (error) {
        throw error;
    } finally {
        isSubmitting.value = false
    }
}

// 取消创建
const cancelCreate = () => {
    clearFormData() // 取消时清除本地存储
    router.push('/quotes')
}

// 监听分类变化保存数据
watch(() => form.value.categoryId, () => {
    saveFormData()
})

// 保存事件处理函数的引用
const handleClickOutside = (e) => {
    const categoryDropdown = document.querySelector('.category-dropdown-container')
    if (categoryDropdown && !categoryDropdown.contains(e.target)) {
        isCategoryOpen.value = false
    }
}

// 监听路由变化，仅在离开引文创建相关页面时清除缓存
watch(() => route.path, (newPath) => {
    if (!newPath.includes('/quotes/create') && !newPath.includes('/tags')) {
        clearFormData()
    }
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