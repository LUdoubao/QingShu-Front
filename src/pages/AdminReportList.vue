<template>
    <!-- 顶部导航栏 -->
    <div class="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100">
        <div class="h-12 flex items-center justify-between px-4">
            <button @click="goBack" class="p-2 text-gray-800 flex items-center">
                <i class="iconfont icon-fanhui1" style="font-size: 1.5rem !important;"></i>
            </button>
            <h1 class="text-lg font-semibold text-gray-900">所有举报记录</h1>
            <div class="w-10"></div>
        </div>

        <!-- 筛选栏 -->
        <div class="px-2 py-3 overflow-x-auto scrollbar-hide">
            <div class="flex gap-3 min-w-max">
                <button
                    v-for="(item, idx) in filterOptions"
                    :key="idx"
                    @click="changeFilter(item.value)"
                    class="px-4 py-1.5 rounded-full text-sm transition-all"
                    :class="activeFilter === item.value
                        ? 'bg-gray-800 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
                >
                    {{ item.label }}
                </button>
            </div>
        </div>

        <!-- 二级筛选：举报类型 -->
        <div class="px-2 py-2 overflow-x-auto scrollbar-hide border-t border-gray-100">
            <div class="flex gap-3 min-w-max">
                <button
                    v-for="(item, idx) in typeOptions"
                    :key="idx"
                    @click="changeTypeFilter(item.value)"
                    class="px-3 py-1 rounded-full text-xs transition-all"
                    :class="activeTypeFilter === item.value
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
                >
                    {{ item.label }}
                </button>
            </div>
        </div>
    </div>

    <!-- 主内容区 -->
    <div class="pt-[140px] bg-gray-50 min-h-screen">
        <!-- 加载状态 -->
        <div v-if="loading && currentPage === 1" class="flex flex-col items-center justify-center py-16">
            <div class="w-8 h-8 border-4 border-gray-200 border-t-gray-800 rounded-full animate-spin mb-3"></div>
            <p class="text-xs text-gray-500">加载举报记录中...</p>
        </div>

        <!-- 空状态 -->
        <div v-else-if="reports.length === 0 && !loading" class="flex flex-col items-center justify-center py-16 px-4">
            <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <i class="iconfont icon-jubao text-red-500"></i>
            </div>
            <h3 class="text-base font-medium text-gray-800 mb-1">暂无举报记录</h3>
            <p class="text-xs text-gray-500 text-center">
                {{ getEmptyText() }}
            </p>
        </div>

        <!-- 举报记录列表 -->
        <div v-else class="notification-list px-4 pb-20 mt-2">
            <div
                v-for="(report, idx) in reports"
                :key="report.id"
                class="notification-card bg-white rounded-xl shadow-sm mb-3 overflow-hidden hover:shadow-md transition transition-shadow"
                :class="report.status === 0 ? 'border-l-2 border-yellow-500' : ''"
            >
                <div class="card-header flex items-center justify-between px-4 py-3">
                    <div class="flex items-center">
                        <div
                            class="w-8 h-8 rounded-full flex items-center justify-center mr-3"
                            :class="getStatusBgClass(report.status)"
                        >
                            <i class="iconfont" :class="getStatusIconClass(report.status)"></i>
                        </div>
                        <h3 class="text-sm font-medium text-gray-800">
                            {{ getReportTitle(report) }}
                        </h3>
                    </div>
                    <div class="flex items-center gap-2">
                        <span v-if="report.status === 0" class="w-2 h-2 bg-yellow-500 rounded-full ml-2 align-self-center" title="待审核"></span>
                        <span class="text-xs text-gray-400">{{ formatTime(report.createdTime) }}</span>
                    </div>
                </div>

                <div class="card-body px-4 py-0 pb-3">
                    <p class="text-sm text-gray-600 leading-relaxed line-clamp-2">{{ report.description || '无举报描述' }}</p>
                </div>

                <div class="card-footer px-4 py-3 border-t border-gray-100 flex justify-between items-center">
                    <div class="flex flex-col">
                        <span class="text-xs text-gray-500">
                            被举报对象: {{ report.reportedTypeName }}
                        </span>
                        <span class="text-xs text-gray-500 mt-1">
                            举报人ID: {{ report.userId }}
                        </span>
                    </div>
                    <button
                        @click="goToDetail(report.id)"
                        class="flex items-center text-blue-500"
                    >
                        <span class="text-sm font-medium">查看详情</span>
                        <i class="iconfont icon-youjiantou text-xs ml-1"></i>
                    </button>
                </div>
            </div>

            <!-- 加载更多 -->
            <div v-if="isLoadingMore" class="flex justify-center py-4">
                <div class="w-6 h-6 border-2 border-gray-200 border-t-gray-800 rounded-full animate-spin"></div>
            </div>

            <!-- 没有更多数据 -->
            <div v-if="!hasMore && reports.length > 0" class="flex justify-center py-4 text-xs text-gray-500">
                已加载全部记录
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from '@/api'

const router = useRouter()

// 状态管理
const loading = ref(true)
const reports = ref([])
const activeFilter = ref('')
const activeTypeFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const hasMore = ref(true)
const isLoadingMore = ref(false)

// 筛选选项（适配后端状态码：0=待审核/1=审核中/2=通过/3=不通过/4=待复核）
const filterOptions = ref([
    { label: '全部', value: '' },
    { label: '待审核', value: '0' },
    // { label: '审核中', value: '1' },
    { label: '审核通过', value: '2' },
    { label: '审核不通过', value: '3' },
    { label: '待复核', value: '4' }
])

// 举报类型筛选（匹配后端reportedType）
const typeOptions = ref([
    { label: '所有类型', value: '' },
    { label: '内容', value: '1' },
    { label: '用户', value: '2' },
    { label: '评论', value: '3' },
    { label: '对话', value: '4' }
])

// 滚动监听处理
const handleScroll = () => {
    if (isLoadingMore.value || !hasMore.value || loading.value) return

    const scrollTop = document.documentElement.scrollTop || document.body.scrollTop
    const windowHeight = document.documentElement.clientHeight || window.innerHeight
    const documentHeight = document.documentElement.scrollHeight || document.body.scrollHeight

    if (documentHeight - windowHeight - scrollTop < 100) {
        loadMoreData()
    }
}

// 加载更多数据
const loadMoreData = async () => {
    isLoadingMore.value = true
    currentPage.value += 1
    await fetchReports(true)
    isLoadingMore.value = false
}

onMounted(() => {
    fetchReports()
    window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
    window.removeEventListener('scroll', handleScroll)
})

// 返回上一页
const goBack = () => {
    router.back()
}

// 获取举报记录（POST请求适配）
const fetchReports = async (isLoadMore = false) => {
    if (!isLoadMore) {
        loading.value = true
    }
    try {
        // 注意：POST请求的参数应放在请求体中，而非params
        const response = await axios.post('/user/admin/report/query', {
            status: activeFilter.value,
            reportedType: activeTypeFilter.value, // 匹配后端的reportedType字段
            pageNum: currentPage.value,
            pageSize: pageSize.value
        })

        if (response.data.code === 200) {
            const newData = response.data.data.records || [] // 后端分页数据通常在records字段
            if (isLoadMore) {
                reports.value = [...reports.value, ...newData]
            } else {
                reports.value = newData
            }
            // 计算是否还有更多数据（总页数判断）
            hasMore.value = currentPage.value < response.data.data.totalPages
        }
    } catch (error) {
        console.error('加载举报记录失败:', error)
        if (isLoadMore) {
            currentPage.value -= 1
        }
    } finally {
        if (!isLoadMore) {
            loading.value = false
        }
    }
}

// 切换状态筛选条件
const changeFilter = (filterValue) => {
    if (activeFilter.value === filterValue) return
    activeFilter.value = filterValue
    currentPage.value = 1
    hasMore.value = true
    fetchReports()
}

// 切换类型筛选条件
const changeTypeFilter = (typeValue) => {
    if (activeTypeFilter.value === typeValue) return
    activeTypeFilter.value = typeValue
    currentPage.value = 1
    hasMore.value = true
    fetchReports()
}

// 前往详情页
const goToDetail = (id) => {
    router.push(`/admin/reports/${id}`)
}

// 格式化时间
const formatTime = (timeString) => {
    const now = new Date()
    const createTime = new Date(timeString)
    const timeDiff = now - createTime

    if (timeDiff < 60 * 1000) {
        return '刚刚'
    } else if (timeDiff < 60 * 60 * 1000) {
        return `${Math.floor(timeDiff / (60 * 1000))}分钟前`
    } else if (timeDiff < 24 * 60 * 60 * 1000) {
        return `${Math.floor(timeDiff / (60 * 60 * 1000))}小时前`
    } else if (timeDiff < 48 * 60 * 60 * 1000) {
        return `昨天 ${createTime.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`
    } else {
        return createTime.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' })
    }
}

// 获取状态背景样式（根据后端状态码）
const getStatusBgClass = (status) => {
    switch (status) {
        case 0: return 'bg-yellow-100 text-yellow-500' // 待审核
        // case 1: return 'bg-blue-100 text-blue-500'   // 审核中
        case 2: return 'bg-green-100 text-green-500' // 审核通过
        case 3: return 'bg-red-100 text-red-500'     // 审核不通过
        case 4: return 'bg-purple-100 text-purple-500' // 待复核
        default: return 'bg-gray-100 text-gray-500'
    }
}

// 获取状态图标
const getStatusIconClass = (status) => {
    switch (status) {
        case 0: // 待审核
            return 'icon-daishenhe1'
        case 2: // 审核通过
            return 'icon-shenhetongguo'
        case 3: // 审核不通过
            return 'icon-shenhebutongguo'
        case 4: // 待复核
            return 'icon-daifuhe'
        default:
            return 'icon-jubao'
    }
}

// 生成举报标题（组合分类信息）
const getReportTitle = (report) => {
    const categories = [
        report.firstCategoryName,
        report.secondCategoryName,
        report.thirdCategoryName
    ].filter(Boolean)

    return categories.length
        ? `${report.reportedTypeName}举报：${categories.join('-')}`
        : `${report.reportedTypeName}举报`
}

// 获取空状态文本
const getEmptyText = () => {
    // 状态空文本映射
    const statusMap = {
        '0': '暂无待审核的举报记录',
        // '1': '暂无审核中的举报记录',
        '2': '暂无审核通过的举报记录',
        '3': '暂无审核不通过的举报记录',
        '4': '暂无待复核的举报记录'
    }

    // 类型空文本映射（匹配typeOptions）
    const typeMap = {
        '1': '内容',
        '2': '用户',
        '3': '评论',
        '4': '对话'
    }

    if (activeFilter.value) {
        return statusMap[activeFilter.value]
    }

    if (activeTypeFilter.value) {
        return `暂无${typeMap[activeTypeFilter.value] || ''}的举报记录`
    }

    return '暂无任何举报记录'
}
</script>

<style scoped>
@keyframes spin {
    to { transform: rotate(360deg); }
}

.animate-spin {
    animation: spin 1s linear infinite;
}

.scrollbar-hide::-webkit-scrollbar {
    display: none;
}

.scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
}

.notification-card {
    border-radius: 12px;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
    transition: shadow 0.3s ease, transform 0.2s ease;
}

.notification-card:hover {
    box-shadow: 0 6px 12px rgba(0, 0, 0, 0.08);
    transform: translateY(-1px);
}

.card-footer button {
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
}

.iconfont {
    font-size: 16px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
}

@media (max-width: 320px) {
    .h-16 {
        height: 56px;
    }

    .card-header .text-sm {
        font-size: 12px;
    }

    .card-body .text-sm {
        font-size: 11px;
    }
}

@media (min-width: 768px) {
    .notification-list {
        max-width: 600px;
        margin: 0 auto;
    }
}
</style>