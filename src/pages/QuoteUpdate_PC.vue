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
                            <span>标签/话题修改会影响内容推荐</span>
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
                                :disabled="!form.content || submitting || form.tagIds.length === 0"
                            >
                                <span v-if="submitting" class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                <span>{{ submitting ? '提交中...' : '提交' }}</span>
                            </button>
                        </div>
                    </div>
                </div>

                <!-- 加载状态 -->
                <div v-if="loading" class="bg-white p-4 lg:p-6 lg:mt-5 rounded-xl shadow-sm py-20 flex flex-col items-center justify-center mt-20">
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
                            @click="openTagModal"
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
                                @click="openTagModal"
                            >
                                <i class="iconfont icon-jiahao text-[12px] text-gray-500"></i>
                                <span class="text-[13px] text-gray-700">添加更多</span>
                            </button>
                        </div>

                        <!-- 话题选择区块（新增，参照创建页实现） -->
                        <div class="mt-4 pt-4 border-t border-gray-100">
                            <div class="flex items-center mb-1.5">
                                <i class="iconfont icon-huati text-[14px] text-blue-500 mr-1.5"></i>
                                <label class="text-sm font-medium text-gray-700">话题</label>
                                <span class="ml-1 text-xs text-gray-400">(可选，最多选1个)</span>
                            </div>

                            <!-- 添加话题按钮 -->
                            <button
                                type="button"
                                class="flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 transition-colors hover:bg-blue-100"
                                @click="openTopicModal"
                                v-if="selectedTopics.length === 0"
                            >
                                <i class="iconfont icon-jiahao text-[12px] text-blue-500"></i>
                                <span class="text-[13px] text-blue-700">选择话题</span>
                            </button>

                            <!-- 显示已选择的话题 -->
                            <div class="flex flex-wrap gap-2 mt-2" v-if="selectedTopics.length > 0">
                                <span
                                    class="flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 transition-colors hover:bg-blue-100"
                                    v-for="topic in selectedTopics"
                                    :key="topic.id"
                                >
                                    <i class="iconfont icon-huati text-[14px] text-blue-600"></i>
                                    <span class="text-[13px] text-blue-800">#{{ topic.name }}</span>
                                    <span
                                        class="ml-1 cursor-pointer hover:text-red-500 transition-colors text-xs"
                                        @click.stop="removeTopic(topic.id)"
                                    >×</span>
                                </span>
                                <!-- 更换话题按钮 -->
                                <button
                                    type="button"
                                    class="flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 transition-colors hover:bg-blue-100 text-xs"
                                    @click="openTopicModal"
                                >
                                    <i class="iconfont icon-bianji text-[12px] text-blue-500"></i>
                                    <span class="text-[13px] text-blue-700">更换话题</span>
                                </button>
                            </div>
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

                        <!-- 标题 -->
                        <div class="flex items-center py-3 flex-col sm:flex-row">
                            <div class="flex items-center w-full sm:w-1/6 mb-2 sm:mb-0">
                                <i class="iconfont icon-book text-gray-900 mr-2 text-[16px]"></i>
                                <label class="text-sm font-medium text-gray-700">标题</label>
                            </div>
                            <div class="w-full sm:w-5/6">
                                <input
                                    v-model="form.title"
                                    type="text"
                                    placeholder="例如：蜀道难"
                                    class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm"
                                    @input="handleContentChange"
                                    @blur="handleBlurSave"
                                >
                            </div>
                        </div>

                        <!-- 分隔线 -->
                        <div class="border-t border-gray-100"></div>

                        <!-- 朝代选择 -->
                        <div class="flex items-center py-3 flex-col sm:flex-row">
                            <div class="flex items-center w-full sm:w-2/12 mb-2 sm:mb-0">
                                <i class="iconfont icon-a-tongyongIcontubiaoLineAntDesign_2x text-gray-900 mr-2 text-[16px]"></i>
                                <label class="text-sm font-medium text-gray-700">朝代</label>
                            </div>
                            <div class="w-full sm:w-10/12">
                                <select
                                    v-model="form.dynasty"
                                    class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm"
                                    @change="handleContentChange"
                                >
                                    <option value="">请选择朝代</option>
                                    <option value="先秦">先秦</option>
                                    <option value="汉">汉</option>
                                    <option value="魏晋">魏晋</option>
                                    <option value="南北朝">南北朝</option>
                                    <option value="隋">隋</option>
                                    <option value="唐">唐</option>
                                    <option value="宋">宋</option>
                                    <option value="元">元</option>
                                    <option value="明">明</option>
                                    <option value="清">清</option>
                                    <option value="近代">近代</option>
                                    <option value="现代">现代</option>
                                </select>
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
                                        @click="form.original = '1'; saveAsDraftAndStorage()"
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
                                        @click="form.original = '0'; saveAsDraftAndStorage()"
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

            <!-- 右侧边栏 - 仅在大屏幕显示（新增话题相关提示） -->
            <div class="hidden lg:block w-80 flex-shrink-0 p-6">
                <div class="sticky top-20 bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                    <h3 class="font-medium text-gray-900 mb-3 mt-6">编辑提示</h3>
                    <ul class="text-sm text-gray-600 space-y-3">
                        <li class="flex items-start">
                            <i class="iconfont icon-lightbulb text-blue-500 mt-0.5 mr-2"></i>
                            <span>修改标签/话题可优化内容推荐效果</span>
                        </li>
                        <li class="flex items-start">
                            <i class="iconfont icon-huati text-pink-500 mt-0.5 mr-2"></i>
                            <span>选择热门话题可提升内容流量</span>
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

        <!-- 标签选择弹窗组件 -->
        <TagSelectModal
            v-model:visible="showTagModal"
            :initial-tag-ids="form.tagIds"
            :max-select="3"
            @confirm="handleTagConfirm"
            @close="showTagModal = false"
        />

        <!-- 话题选择弹窗组件（新增） -->
        <TopicSelectModal
            v-model:visible="showTopicModal"
            :initial-topic-ids="form.topicIds"
            :max-select="1"
            @confirm="handleTopicConfirm"
            @close="showTopicModal = false"
        />
    </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, shallowRef, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from '@/api'
import { showToast } from '@/utils/toast'
import NavBar from "@/components/NavBar.vue";
// 引入标签/话题选择弹窗组件（新增TopicSelectModal）
import TagSelectModal from "@/components/TagSelectModal.vue";
import TopicSelectModal from "@/components/TopicSelectModal.vue";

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

// 控制弹窗显示（新增话题弹窗）
const showTagModal = ref(false)
const showTopicModal = ref(false) // 新增：话题弹窗控制

// 表单数据 - 新增topicIds字段
const form = ref({
    id: '',
    content: '',
    author: '',
    source: '',
    title: '',
    dynasty: '', // 新增：朝代字段
    tagIds: [],
    topicIds: [], // 新增：话题ID列表
    original: '0',  // 默认非原创
    createdId: ''
})

const originalQuote = ref(null) // 保存原始引文数据
const isDraft = ref(false) // 判断是否为草稿状态

// 状态数据 - 新增selectedTopics
const loading = ref(true)
const submitting = ref(false)
const tags = ref([])
const selectedTags = ref([])
const selectedTopics = ref([]) // 新增：选中的话题列表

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

// 获取引文详情 - 新增话题字段赋值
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
                title: quote.title || '',
                dynasty: quote.dynasty || '', // 新增：处理朝代字段
                tagIds: quote.tags ? quote.tags.map(tag => tag.id) : [],
                topicIds: quote.topic ? [quote.topic.id] : [],
                original: quote.original ? '1' : '0',
                createdId: quote.createdId
            }
            selectedTags.value = quote.tags || []
            selectedTopics.value = quote.topic ? [quote.topic] : [],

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

// 打开标签选择弹窗
const openTagModal = () => {
    showTagModal.value = true
}

// 处理标签选择确认
const handleTagConfirm = (result) => {
    // 更新选中的标签列表和表单中的tagIds
    selectedTags.value = result.list
    form.value.tagIds = result.ids

    // 保存到本地存储
    saveToLocalStorage();

    // 如果是草稿状态，触发自动保存
    if (isDraft.value) {
        saveAsDraft()
    }

    // 关闭弹窗
    showTagModal.value = false
}

// 移除标签
const removeTag = (tagId) => {
    if (typeof tagId === 'undefined') return

    form.value.tagIds = form.value.tagIds.filter(id => id !== tagId)
    selectedTags.value = selectedTags.value.filter(tag => tag.id !== tagId)

    // 保存到本地存储
    saveToLocalStorage();

    // 如果是草稿，触发自动保存
    if (isDraft.value) {
        saveAsDraft()
    }
}

// ========== 话题相关交互（新增） ==========
// 打开话题选择弹窗
const openTopicModal = () => {
    showTopicModal.value = true
}

// 处理话题选择确认
const handleTopicConfirm = (result) => {
    // 更新选中的话题列表和表单中的topicIds
    selectedTopics.value = result.list
    form.value.topicIds = result.ids

    // 保存到本地存储
    saveToLocalStorage();

    // 如果是草稿状态，触发自动保存
    if (isDraft.value) {
        saveAsDraft()
    }

    // 关闭弹窗
    showTopicModal.value = false
}

// 移除单个话题
const removeTopic = (topicId) => {
    // 从选中列表中移除
    selectedTopics.value = selectedTopics.value.filter(topic => topic.id !== topicId)
    // 更新表单中的topicIds
    form.value.topicIds = form.value.topicIds.filter(id => id !== topicId)

    // 保存到本地存储
    saveToLocalStorage();

    // 如果是草稿，触发自动保存
    if (isDraft.value) {
        saveAsDraft()
    }
}

// 保存数据到本地存储 - 新增话题相关字段
const saveToLocalStorage = () => {
    try {
        const dataToSave = {
            form: form.value,
            selectedTags: selectedTags.value,
            selectedTopics: selectedTopics.value, // 新增：保存选中的话题
            isDraft: isDraft.value,
            timestamp: new Date().getTime()
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    } catch (error) {
        console.error('保存数据到本地存储失败:', error);
    }
}

// 从本地存储恢复数据 - 新增话题相关字段处理
const restoreFromLocalStorage = () => {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);
        if (savedData) {
            const parsedData = JSON.parse(savedData);
            // 检查数据是否有效（1小时内）
            const oneHourAgo = new Date().getTime() - 3600000;
            if (parsedData.timestamp && parsedData.timestamp > oneHourAgo) {
                // 兼容旧数据，移除categoryId字段
                if (parsedData.form && parsedData.form.categoryId) {
                    delete parsedData.form.categoryId;
                }
                form.value = parsedData.form;
                selectedTags.value = parsedData.selectedTags;
                selectedTopics.value = parsedData.selectedTopics || []; // 新增：恢复选中的话题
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

// 构建更新前的引文对象 - 新增话题字段
const buildBeforeQuoteVo = () => {
    if (!originalQuote.value) return null

    let topic = {}
    if (originalQuote.value.topics && originalQuote.value.topics.length > 0) {
        topic = originalQuote.value.topics[0]
    }
    return {
        id: originalQuote.value.id,
        content: originalQuote.value.content,
        author: originalQuote.value.author || '',
        source: originalQuote.value.source || '',
        title: originalQuote.value.title || '',
        dynasty: originalQuote.value.dynasty || '', // 新增：处理朝代字段
        original: originalQuote.value.original || 0,
        tags: originalQuote.value.tags || [],
        topic,
        status: originalQuote.value.status || 4,
    }
}

// 构建更新后的引文对象 - 新增话题字段
const buildAfterQuoteVo = () => {
    let topic = {}
    if (selectedTopics.value && selectedTopics.value.length > 0 && form.value.topicIds && form.value.topicIds.length > 0) {
        const filter = selectedTopics.value.filter(topic => form.value.topicIds.includes(topic.id));
        topic = filter.length > 0 ? filter[0] : {}
    }
    return {
        id: form.value.id,
        content: form.value.content,
        author: form.value.author || '',
        source: form.value.source || '',
        title: form.value.title || '',
        dynasty: form.value.dynasty || '', // 新增：处理朝代字段
        original: form.value.original === '1' ? 1 : 0,
        tags: selectedTags.value.filter(tag => form.value.tagIds.includes(tag.id)),
        topic,
        createdId: form.value.createdId,
        status: 0,
    }
}

// 表单提交 - 新增话题参数
const submitForm = async () => {
    if (!form.value.content.trim()) {
        showToast('内容不能为空')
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
                title: form.value.title,
                dynasty: form.value.dynasty, // 新增：提交朝代
                tagIds: form.value.tagIds,
                topicIds: form.value.topicIds, // 新增：提交话题ID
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
        showToast(error.response?.data?.message || '提交失败，请重试')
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

// 草稿自动保存相关函数 - 新增topicIds参数
const saveAsDraft = async () => {
    if (!isDraft.value || isSavingDraft.value || submitting.value) return
    isSavingDraft.value = true
    saveStatus.value = 'saving'

    // 空表单无需保存
    if (!form.value.content && !form.value.author && !form.value.source && !form.value.title) {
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
            title: form.value.title,
            dynasty: form.value.dynasty, // 新增：提交朝代
            tagIds: form.value.tagIds,
            topicIds: form.value.topicIds, // 新增：提交话题ID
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
            // 3秒后恢复默认提示
            setTimeout(() => {
                if (saveStatus.value === 'success') {
                    saveStatus.value = 'default'
                }
            }, 3000)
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
const saveAsDraftAndStorage = () => {
    if (!isDraft.value) return

    saveToLocalStorage()
    saveAsDraft()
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

// 监听表单数据变化，自动保存（仅草稿状态）- 新增topicIds监听
watch([
    () => form.value.content,
    () => form.value.author,
    () => form.value.source,
    () => form.value.title,
    () => form.value.original,
    () => form.value.tagIds,
    () => form.value.topicIds // 新增：监听话题ID变化
], debounce(() => {
    saveToLocalStorage();
    if (isDraft.value) {
        saveAsDraft();
    }
}, 500))

// 初始化数据
onMounted(async () => {
    checkScreenSize()
    window.addEventListener('resize', checkScreenSize)
    document.addEventListener('keydown', handleKeydown)
    window.addEventListener('beforeunload', handleBeforeUnload)

    // 先尝试从本地存储恢复数据
    restoreFromLocalStorage();

    // 如果从本地存储加载了数据且有标签ID，确保标签详情正确
    if (form.value.tagIds.length > 0 && selectedTags.value.length === 0) {
        try {
            const params = { ids: form.value.tagIds };
            const response = await axios.post('/tag/list', params);
            selectedTags.value = response.data.data
        } catch (error) {
            console.error('加载已选标签详情失败:', error)
        }
    }

    // 新增：加载已选话题详情
    if (form.value.topicIds.length > 0 && selectedTopics.value.length === 0) {
        try {
            const topicId = form.value.topicIds[0];
            const response = await axios.get(`/topic/getName/${topicId}`);
            selectedTopics.value = response.data.data ? [response.data.data] : [];
        } catch (error) {
            console.error('加载已选话题详情失败:', error)
        }
    }

    // 如果是草稿状态，启动自动保存
    if (isDraft.value) {
        startAutoSave();
    }

    loading.value = false;
})

// 组件卸载前清理
onBeforeUnmount(() => {
    stopAutoSave()
    clearLocalStorage();
    window.removeEventListener('resize', checkScreenSize)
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

/* 话题区块专属样式（大厂风格）- 新增 */
.bg-blue-50 {
    background-color: #eff6ff;
}

.bg-blue-100 {
    background-color: #dbeafe;
}

.text-blue-500 {
    color: #3b82f6;
}

.text-blue-700 {
    color: #1d4ed8;
}

.text-blue-800 {
    color: #1e40af;
}

.text-pink-500 {
    color: #ec4899;
}
</style>