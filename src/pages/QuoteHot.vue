<template>
    <div class="hot-ranking-page relative min-h-screen flex flex-col">
        <!-- 顶部固定栏 -->
        <div
            ref="topBar"
            class="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
            :class="isScrollUp ? 'bg-white shadow-sm' : 'bg-transparent'"
        >
            <div class="flex items-center justify-between px-4 py-3">
                <!-- 返回按钮 -->
                <button
                    class="w-10 h-10 rounded-full  backdrop-blur-sm flex items-center justify-center text-gray-950 hover:bg-white transition-colors"
                    @click="handleGoBack"
                >
                    <i class="iconfont icon-fanhui1 text-lg"></i>
                </button>

                <!-- 滚动后显示的标题 -->
                <h1 v-if="isScrollUp" class="text-lg font-bold text-gray-900">青书热榜</h1>

                <!-- 分享按钮 -->
                <button
                    class="w-10 h-10 rounded-full  backdrop-blur-sm flex items-center justify-center text-gray-950  transition-colors"
                    @click="shareTo"
                >
                    <i class="iconfont icon-a-xianxingfenxiang text-lg"></i>
                </button>
            </div>
        </div>

        <!-- 背景图区域 -->
        <div
            ref="bgSection"
            class="transition-all duration-300"
            :style="{
                height: isScrollUp ? '0' : '120px',
                opacity: isScrollUp ? '0' : '1'
            }"
        >
            <div class="w-full h-full bg-gradient-to-r from-pink-500 to-orange-400 flex items-center justify-center">
                <h1 class="text-3xl font-bold text-white">青书热榜</h1>
            </div>
        </div>

        <!-- 排行类型标签栏 -->
        <div class="px-4 py-2 relative z-40"
             :class="isScrollUp ? 'pt-16' : ''"
        >
            <div class="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide">
                <button
                    v-for="(tab, index) in tabs"
                    :key="index"
                    class="whitespace-nowrap px-4 py-2  text-sm font-medium  border-b-2"
                    :class="activeTab === index ? 'border-red-500 text-red-500' : ' border-transparent text-gray-700 '"
                    @click="switchTab(index)"
                >
                    {{ tab }}
                </button>
            </div>
        </div>

        <!-- 更新时间说明 -->
        <div class="px-4 py-2 text-sm text-gray-500">
            更新于：{{ updateTime }}
        </div>

        <!-- 主内容区域 - 可滚动 -->
        <div
            ref="contentScroll"
            class="flex-1 w-full overflow-y-auto"
            @scroll="handleScroll"
        >
            <!-- 加载状态 -->
            <div v-if="loading" class="loading-state py-16 flex flex-col items-center justify-center">
                <div class="w-8 h-8 border-3 border-gray-200 border-t-red-500 rounded-full animate-spin mb-3"></div>
                <p class="text-gray-500 text-sm">加载中...</p>
            </div>

            <!-- 错误状态 -->
            <div v-else-if="error" class="error-state py-16 flex flex-col items-center justify-center">
                <i class="iconfont icon-cuowutishi text-4xl text-red-400 mb-4"></i>
                <p class="text-gray-600 mb-4">{{ error }}</p>
                <button
                    @click="fetchHotContents"
                    class="text-red-500 text-sm py-1.5 px-3 border border-red-200 rounded-full hover:bg-red-50 transition-colors"
                >
                    重试
                </button>
            </div>

            <!-- 空状态 -->
            <div v-else-if="hotContents.length === 0" class="empty-state py-16 flex flex-col items-center justify-center">
                <i class="iconfont icon-kongshuju text-4xl text-gray-200 mb-4"></i>
                <p class="text-gray-400">暂无热门内容</p>
            </div>

            <!-- 排行榜列表 -->
            <div v-else class="ranking-list">
                <div
                    v-for="(item, index) in hotContents"
                    :key="item.id"
                    class="ranking-item flex items-center px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors"
                >
                    <!-- 排名变化标识 -->
                    <div v-if="item.trend" class="mr-2">
                        <i class="iconfont" :class="item.trend === 'up' ? 'icon-shangzhang text-green-500' : 'icon-xiajiang text-red-500'"></i>
                    </div>
                    <!-- 排名 -->
                    <div class="rank-number w-8 h-8 flex items-center justify-center text-lg font-bold mr-3"
                         :class="{
                           'text-yellow-500': index === 0,
                           'text-gray-400': index === 1,
                           'text-amber-700': index === 2,
                           'text-gray-500': index >= 3
                         }">
                        {{ index + 1 }}
                    </div>

                    <!-- 内容 -->
                    <div class="content flex-1 min-w-0">
                        <h3 class="content-text text-gray-900 text-sm sm:text-base line-clamp-2 mb-1">
                            <router-link :to="`/quotes/${item.id}`" class="hover:text-red-500 transition-colors">
                                {{ item.content.length > 20 ? item.content.substring(0, 30) + '...' : item.content }}
                            </router-link>
                        </h3>

                        <div class="content-meta flex items-center gap-2 text-xs text-gray-500 flex-wrap">
                            <span v-if="item.author" class="author">- {{ item.author }}</span>
                            <span v-if="item.source" class="source">《{{ item.source }}》</span>
                            <span v-if="item.tag" class="tag px-1.5 py-0.5 bg-gray-100 rounded text-xs">{{ item.tag }}</span>
                        </div>
                    </div>

                    <!-- 右侧点赞数 -->
                    <div class="right-info flex items-center text-red-500 text-sm ml-3">
                        <i class="iconfont icon-dianzanshu mr-1"></i>
                        <span>{{ formatNumber(item.likeCount) }}</span>
                    </div>
                </div>
            </div>

            <!-- 已加载全部 -->
            <div v-if="hotContents.length > 0 && !loading" class="py-8 flex flex-col items-center justify-center">
                <p class="text-gray-500 dark:text-gray-400 text-sm">已经到底啦~</p>
            </div>
        </div>

    </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import axios from '@/api'

import { useRouter } from "vue-router";
import {showToast} from "@/utils/toast.js";

const router = useRouter()

// 状态变量
const hotContents = ref([])
const loading = ref(false)
const error = ref(null)
const activeTab = ref(0)
const tabs = ref(['点赞榜', '评论榜', '热点榜', '原创榜', '诗歌榜'])
const updateTime = ref(new Date().toLocaleString())
const isScrollUp = ref(false) // 滚动方向标识
const topBar = ref(null)
const bgSection = ref(null)
const contentScroll = ref(null)
let lastScrollTop = 0

// 格式化数字（如1.2w）
const formatNumber = (num) => {
    if (num >= 10000) {
        return (num / 10000).toFixed(1) + 'w'
    }
    return num.toString()
}

// 返回上一页
const handleGoBack = () => {
    router.back()
}

// 切换标签
const switchTab = (index) => {
    if (index !== 0){
        showToast('功能开发中...')
        return
    }
    activeTab.value = index
    // 切换标签时重新加载对应榜单数据
    fetchHotContents(true)
}

const shareTo = () => {
    showToast('功能开发中...')
}
// 获取热门内容
const fetchHotContents = async (reset = false) => {
    try {
        if (reset) {
            hotContents.value = []
        }

        loading.value = true
        error.value = null

        const response = await axios.get('/like/hot', {
            params: {
                limit: 30
            }
        })

        if (response.data.code === 200 && response.data.data) {
            const rawData = response.data.data[0]?.hotContents || []
            // 模拟排名变化标识
            const enhancedData = rawData.map((item, idx) => ({
                ...item,
                trend: idx > 0 ? (Math.random() > 0.5 ? 'up' : 'down') : null // 首条无趋势标识
            }))

            if (reset) {
                hotContents.value = enhancedData
            } else {
                hotContents.value = [...hotContents.value, ...enhancedData]
            }
            hotContents.value = hotContents.value.reverse()
            console.log(hotContents.value);
            
        } else {
            throw new Error(response.data.message || '获取数据失败')
        }
    } catch (err) {
        error.value = '加载失败，请重试'
        console.error('获取热门排行榜失败:', err)
    } finally {
        loading.value = false
    }
}


// 处理滚动事件
const handleScroll = (e) => {
    const scrollTop = e.target.scrollTop
    // 判断滚动方向 & 控制顶部栏/背景样式变化
    isScrollUp.value = scrollTop > lastScrollTop && scrollTop > 100 // 滚动超过背景高度后改变状态
    lastScrollTop = scrollTop
}

onMounted(() => {
    fetchHotContents(true)
})

// 监听滚动状态，动态修改顶部栏样式
watch(isScrollUp, (newVal) => {
    if (topBar.value) {
        topBar.value.className = newVal
            ? 'fixed top-0 left-0 right-0 z-50 transition-all duration-300 bg-white shadow-sm'
            : 'fixed top-0 left-0 right-0 z-50 transition-all duration-300 bg-transparent';
    }
})
</script>

<style scoped>
.animate-spin {
    animation: spin 1s linear infinite;
}

@keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}

/* 横向标签栏滚动条隐藏 */
.scrollbar-hide::-webkit-scrollbar {
    display: none;
}
.scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
}

/* 页面基础布局 */
.hot-ranking-page {
    height: 100vh;
    background-color: #fff;
}

/* 顶部栏过渡动画 */
.fixed.top-0 {
    transition: background-color 0.3s ease, box-shadow 0.3s ease;
}

/* 背景区域过渡动画 */
.transition-all {
    transition: height 0.3s ease, opacity 0.3s ease;
}

/* 排行项样式优化 */
.ranking-item {
    padding-left: 6px;
    transition: background-color 0.2s ease;
}

.rank-number {
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.content-meta {
    flex-wrap: wrap;
}

.tag {
    margin-right: 2px;
    white-space: nowrap;
}

/* 图标字体基础样式 */
.iconfont {
    font-family: "iconfont" !important;
    font-size: inherit;
    font-style: normal;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
}
</style>
