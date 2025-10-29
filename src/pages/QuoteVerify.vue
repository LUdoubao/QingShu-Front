<template>
    <div class="min-h-screen bg-gray-50 flex flex-col">
        <!-- 顶部导航 -->
        <NavBar class="sticky top-0 z-50 backdrop-blur-sm shadow-sm" />

        <!-- 主内容区 -->
        <div class="flex-grow">
            <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
                <!-- 主内容网格布局 -->
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <!-- 侧边栏 - 仅桌面显示 -->
                    <div class="hidden lg:block lg:col-span-3 space-y-6">
                        <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                            <h3 class="font-medium text-gray-800 mb-4">审核统计</h3>
                            <div class="space-y-4">
                                <div class="flex justify-between items-center">
                                    <span class="text-gray-600 text-sm">待审核总数</span>
                                    <span class="text-blue-600 font-medium">{{ totalQuotes }}</span>
                                </div>
                                <div class="flex justify-between items-center">
                                    <span class="text-gray-600 text-sm">今日新增</span>
                                    <span class="text-green-600 font-medium">{{ todayNewCount }}</span>
                                </div>
                                <div class="flex justify-between items-center">
                                    <span class="text-gray-600 text-sm">本周处理</span>
                                    <span class="text-purple-600 font-medium">{{ weeklyProcessed }}</span>
                                </div>
                            </div>
                        </div>

                        <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                            <h3 class="font-medium text-gray-800 mb-3">审核指南</h3>
                            <ul class="text-gray-600 text-sm space-y-2">
                                <li class="flex items-start">
                                    <i class="iconfont icon-dian text-gray-400 mt-1 mr-2"></i>
                                    <span>检查引文内容是否符合社区规范</span>
                                </li>
                                <li class="flex items-start">
                                    <i class="iconfont icon-dian text-gray-400 mt-1 mr-2"></i>
                                    <span>确认作者和来源信息的准确性</span>
                                </li>
                                <li class="flex items-start">
                                    <i class="iconfont icon-dian text-gray-400 mt-1 mr-2"></i>
                                    <span>标签应与内容主题相关</span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <!-- 主内容区 -->
                    <div class="lg:col-span-9">
                        <!-- 移动端统计卡片 -->
                        <div class="lg:hidden bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
                            <div class="grid grid-cols-3 gap-2 text-center">
                                <div>
                                    <div class="text-blue-600 font-medium text-lg">{{ totalQuotes }}</div>
                                    <div class="text-gray-500 text-xs mt-1">待审核</div>
                                </div>
                                <div>
                                    <div class="text-green-600 font-medium text-lg">{{ todayNewCount }}</div>
                                    <div class="text-gray-500 text-xs mt-1">今日新增</div>
                                </div>
                                <div>
                                    <div class="text-purple-600 font-medium text-lg">{{ weeklyProcessed }}</div>
                                    <div class="text-gray-500 text-xs mt-1">本周处理</div>
                                </div>
                            </div>
                        </div>

                        <!-- 内容区域 -->
                        <div class="space-y-6">
                            <!-- 加载状态 -->
                            <div v-if="loading" class="flex flex-col items-center justify-center py-20 bg-white rounded-xl shadow-sm border border-gray-100">
                                <div class="w-12 h-12 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin mb-4"></div>
                                <p class="text-gray-500">加载中，请稍候...</p>
                            </div>

                            <!-- 空状态 -->
                            <div v-else-if="quotes.length === 0" class="flex flex-col items-center justify-center py-20 bg-white rounded-xl shadow-sm border border-gray-100 text-center">
                                <i class="iconfont icon-kongshuju text-6xl text-gray-200 mb-4"></i>
                                <h3 class="text-gray-700 text-xl mb-2">暂无待审核引文</h3>
                                <p class="text-gray-500 max-w-md">当前没有需要审核的引文内容，您可以稍后再来查看</p>
                                <button
                                    class="mt-6 px-5 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium"
                                    @click="fetchVerifyQuotes"
                                >
                                    刷新列表
                                </button>
                            </div>

                            <!-- 引文列表 -->
                            <div v-else class="space-y-5">
                                <div
                                    v-for="quote in quotes"
                                    :key="quote.id"
                                    class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden transition-all duration-200 hover:shadow-md transform hover:-translate-y-0.5"
                                >
                                    <div class="p-5 sm:p-6">
                                        <!-- 分类和时间 -->
                                        <div class="flex justify-between items-center mb-4">
                                            <div
                                                v-if="quote.categoryName"
                                                class="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-medium"
                                            >
                                                {{ quote.categoryName }}
                                            </div>
                                            <div class="text-gray-500 text-sm">
                                                {{ formatDate(quote.createdTime) }}
                                            </div>
                                        </div>

                                        <!-- 引文内容 -->
                                        <div class="text-gray-800 text-lg sm:text-xl italic mb-4 leading-relaxed font-serif whitespace-pre-wrap">
                                            {{ quote.content }}
                                        </div>

                                        <!-- 作者和来源 -->
                                        <div class="text-blue-700 mb-5 font-medium">
                                            - {{ quote.author || '佚名' }}
                                            <span v-if="quote.source" class="text-purple-600 italic ml-2">《{{ quote.source }}》</span>
                                        </div>

                                        <!-- 标签 -->
                                        <div class="flex flex-wrap gap-2 mb-5">
                      <span
                          v-for="tag in quote.tags"
                          :key="tag.id"
                          class="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs"
                      >
                        {{ tag.name }}
                      </span>
                                        </div>

                                        <!-- 审核操作按钮 -->
                                        <div class="flex justify-end pt-4 border-t border-gray-100 gap-3">
                                            <button
                                                class="px-4 py-2 border border-red-100 text-red-600 rounded-lg hover:bg-red-50 transition-colors text-sm font-medium flex items-center"
                                                @click="handleVerify(quote.id, 'reject')"
                                                :disabled="isProcessing"
                                            >
                                                <span v-if="isProcessing && processingId === quote.id && action === 'reject'" class="w-3 h-3 border-2 border-red-600 border-t-transparent rounded-full animate-spin mr-1.5"></span>
                                                拒绝
                                            </button>

                                            <button
                                                class="px-4 py-2 border border-green-100 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium flex items-center"
                                                @click="handleVerify(quote.id, 'approve')"
                                                :disabled="isProcessing"
                                            >
                                                <span v-if="isProcessing && processingId === quote.id && action === 'approve'" class="w-3 h-3 border-2 border-green-600 border-t-transparent rounded-full animate-spin mr-1.5"></span>
                                                通过
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <!-- 分页 -->
                                <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-5">
                                    <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
                                        <div class="text-gray-500 text-sm">
                                            共 {{ totalQuotes }} 条记录，第 {{ pageNo }} / {{ totalPages }} 页
                                        </div>
                                        <div class="flex gap-2">
                                            <button
                                                :disabled="pageNo <= 1"
                                                class="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                                                @click="changePage(pageNo - 1)"
                                            >
                                                <i class="iconfont icon-shangyiyeqianyiye"></i>
                                                <span>上一页</span>
                                            </button>
                                            <button
                                                :disabled="pageNo >= totalPages"
                                                class="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                                                @click="changePage(pageNo + 1)"
                                            >
                                                <span>下一页</span>
                                                <i class="iconfont icon-xiayiyehouyiye"></i>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- 移动端底部导航 -->
        <MobileBottomNav class="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200" />
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import axios from '@/api'
import NavBar from '@/components/NavBar.vue'
import MobileBottomNav from '@/components/MobileBottomNav.vue'
// 状态数据
const quotes = ref([])
const loading = ref(true)
const pageNo = ref(1)
const pageSize = ref(10)
const totalQuotes = ref(0)
const isProcessing = ref(false)
const processingId = ref(null)
const action = ref('')
// 新增统计数据
const todayNewCount = ref(5)
const weeklyProcessed = ref(28)

// 初始化加载
onMounted(() => {
    fetchVerifyQuotes()
})

// 获取待审核引文
const fetchVerifyQuotes = async () => {
    loading.value = true
    try {
        const response = await axios.post('/quote/verify/list', {
            page: pageNo.value,
            size: pageSize.value
        })

        if (response.data.code === 200) {
            quotes.value = response.data.data.records
            totalQuotes.value = response.data.data.total
        }
    } catch (error) {
        console.error('加载审核列表失败:', error)
    } finally {
        loading.value = false
    }
}

// 处理审核
const handleVerify = async (quoteId, verifyAction) => {
    if (isProcessing.value) return

    isProcessing.value = true
    processingId.value = quoteId
    action.value = verifyAction

    try {
        const currentQuote = quotes.value.find(q => q.id === quoteId)
        const tagIds = currentQuote?.tags?.map(tag => tag.id) || []
        const createdId = currentQuote.createdId
        const content = currentQuote.content

        const response = await axios.post('/quote/verify', {
            id: quoteId,
            status: verifyAction === 'approve' ? 1 : 0, // 1通过 0拒绝
            tagIds: tagIds, // 添加标签ID集合
            createdId: createdId, // 创建人
            content: content//内容
        })

        if (response.data.code === 200) {
            // 审核成功后从列表中移除
            quotes.value = quotes.value.filter(q => q.id !== quoteId)
            totalQuotes.value -= 1
        }
    } catch (error) {
        console.error('审核操作失败:', error)
    } finally {
        isProcessing.value = false
        processingId.value = null
        action.value = ''
    }
}

// 分页
const changePage = (newPage) => {
    pageNo.value = newPage
    fetchVerifyQuotes()
}

// 工具函数
const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' }
    return new Date(dateString).toLocaleDateString('zh-CN', options)
}

const totalPages = computed(() => {
    return Math.ceil(totalQuotes.value / pageSize.value)
})
</script>