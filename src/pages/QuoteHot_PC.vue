<template>
    <div class="hot-ranking-page relative min-h-screen flex flex-col bg-gray-50">
        <!-- 顶部导航栏 - 仿照知乎导航样式 -->
        <NavBar class="sticky top-0 z-50 bg-white border-b text-gray-950 border-gray-200 shadow-sm" />

        <!-- 主内容容器 -->
        <div class="flex-1 container mx-auto px-4 py-1 md:py-6">
            <!-- 热榜标题区域 -->
            <div class="mb-6 md:mb-8">
                <p class="text-gray-500 text-sm">发现最热门的引文内容</p>
            </div>

            <!-- 主体内容网格布局 - PC端左右分栏，移动端单列 -->
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <!-- 左侧热榜主列表 -->
                <div class="lg:col-span-8">
                    <!-- 排行类型标签栏 -->
                    <div class="bg-white rounded-lg shadow-sm p-1 mb-6">
                        <div class="flex space-x-1 overflow-x-auto scrollbar-hide">
                            <button
                                v-for="(tab, index) in tabs"
                                :key="index"
                                class="whitespace-nowrap px-4 py-2 text-sm font-medium rounded-md transition-all duration-200"
                                :class="activeTab === index ? 'bg-red-50 text-red-600' : 'text-gray-600 hover:bg-gray-50'"
                                @click="switchTab(index)"
                            >
                                {{ tab }}
                            </button>
                        </div>
                    </div>

                    <!-- 更新时间说明 -->
                    <div class="text-sm text-gray-500 mb-4">
                        更新于：{{ updateTime }}
                    </div>

                    <!-- 主内容区域 - 可滚动 -->
                    <div
                        ref="contentScroll"
                        class="flex-1 w-full overflow-y-auto"
                        @scroll="handleScroll"
                    >
                        <!-- 加载状态 -->
                        <div v-if="loading" class="loading-state py-20 flex flex-col items-center justify-center bg-white rounded-lg shadow-sm p-6">
                            <div class="w-10 h-10 border-4 border-gray-200 border-t-red-500 rounded-full animate-spin mb-4"></div>
                            <p class="text-gray-500">加载中...</p>
                        </div>

                        <!-- 错误状态 -->
                        <div v-else-if="error" class="error-state py-20 flex flex-col items-center justify-center bg-white rounded-lg shadow-sm p-6 text-center">
                            <i class="iconfont icon-cuowutishi text-5xl text-red-400 mb-6"></i>
                            <p class="text-gray-600 mb-6">{{ error }}</p>
                            <button
                                @click="fetchHotContents"
                                class="text-red-500 py-2 px-6 border border-red-200 rounded-full hover:bg-red-50 transition-colors"
                            >
                                重试
                            </button>
                        </div>

                        <!-- 空状态 -->
                        <div v-else-if="hotContents.length === 0" class="empty-state py-20 flex flex-col items-center justify-center bg-white rounded-lg shadow-sm p-6 text-center">
                            <i class="iconfont icon-kongshuju text-5xl text-gray-200 mb-6"></i>
                            <p class="text-gray-400">暂无热门内容</p>
                        </div>

                        <!-- 排行榜列表 -->
                        <div v-else class="ranking-list space-y-2">
                            <!-- PC端前三名特殊样式 -->
                            <div class="hidden lg:block space-y-4 mb-6">
                                <div v-if="hotContents[0]" class="bg-white rounded-lg shadow-sm p-5 border-l-4 border-yellow-400 hover:shadow-md transition-shadow">
                                    <div class="flex">
                                        <div class="rank-number w-10 h-10 flex items-center justify-center text-2xl font-bold text-yellow-500 mr-4 flex-shrink-0">
                                            1
                                        </div>
                                        <div class="flex-1">
                                            <h3 class="content-text text-gray-900 text-lg font-medium mb-3 line-clamp-2">
                                                <router-link :to="`/quotes/${hotContents[0].id}`" class="hover:text-red-500 transition-colors">
                                                    {{ hotContents[0].content }}
                                                </router-link>
                                            </h3>
                                            <div class="content-meta flex flex-wrap items-center gap-3 text-sm text-gray-500 mb-3">
                                                <span v-if="hotContents[0].author" class="author">- {{ hotContents[0].author }}</span>
                                                <span v-if="hotContents[0].source" class="source">《{{ hotContents[0].source }}》</span>
                                                <span v-if="hotContents[0].tag" class="tag px-2 py-1 bg-gray-100 rounded text-xs">{{ hotContents[0].tag }}</span>
                                            </div>
                                            <div class="flex items-center text-red-500 text-sm">
                                                <i class="iconfont icon-dianzan1 mr-1"></i>
                                                <span>{{ formatNumber(hotContents[0].likeCount) }} 热度</span>
                                                <span v-if="hotContents[0].trend" class="ml-3 flex items-center" :class="hotContents[0].trend === 'up' ? 'text-green-500' : 'text-red-500'">
                          <i class="iconfont mr-1" :class="hotContents[0].trend === 'up' ? 'icon-shangzhang' : 'icon-xiajiang'"></i>
                          {{ hotContents[0].trend === 'up' ? '上升' : '下降' }}
                        </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div v-if="hotContents[1]" class="bg-white rounded-lg shadow-sm p-5 border-l-4 border-gray-300 hover:shadow-md transition-shadow">
                                    <div class="flex">
                                        <div class="rank-number w-10 h-10 flex items-center justify-center text-2xl font-bold text-gray-400 mr-4 flex-shrink-0">
                                            2
                                        </div>
                                        <div class="flex-1">
                                            <h3 class="content-text text-gray-900 text-lg font-medium mb-3 line-clamp-2">
                                                <router-link :to="`/quotes/${hotContents[1].id}`" class="hover:text-red-500 transition-colors">
                                                    {{ hotContents[1].content }}
                                                </router-link>
                                            </h3>
                                            <div class="content-meta flex flex-wrap items-center gap-3 text-sm text-gray-500 mb-3">
                                                <span v-if="hotContents[1].author" class="author">- {{ hotContents[1].author }}</span>
                                                <span v-if="hotContents[1].source" class="source">《{{ hotContents[1].source }}》</span>
                                                <span v-if="hotContents[1].tag" class="tag px-2 py-1 bg-gray-100 rounded text-xs">{{ hotContents[1].tag }}</span>
                                            </div>
                                            <div class="flex items-center text-red-500 text-sm">
                                                <i class="iconfont icon-dianzan1 mr-1"></i>
                                                <span>{{ formatNumber(hotContents[1].likeCount) }} 热度</span>
                                                <span v-if="hotContents[1].trend" class="ml-3 flex items-center" :class="hotContents[1].trend === 'up' ? 'text-green-500' : 'text-red-500'">
                          <i class="iconfont mr-1" :class="hotContents[1].trend === 'up' ? 'icon-shangzhang' : 'icon-xiajiang'"></i>
                          {{ hotContents[1].trend === 'up' ? '上升' : '下降' }}
                        </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div v-if="hotContents[2]" class="bg-white rounded-lg shadow-sm p-5 border-l-4 border-amber-600 hover:shadow-md transition-shadow">
                                    <div class="flex">
                                        <div class="rank-number w-10 h-10 flex items-center justify-center text-2xl font-bold text-amber-600 mr-4 flex-shrink-0">
                                            3
                                        </div>
                                        <div class="flex-1">
                                            <h3 class="content-text text-gray-900 text-lg font-medium mb-3 line-clamp-2">
                                                <router-link :to="`/quotes/${hotContents[2].id}`" class="hover:text-red-500 transition-colors">
                                                    {{ hotContents[2].content }}
                                                </router-link>
                                            </h3>
                                            <div class="content-meta flex flex-wrap items-center gap-3 text-sm text-gray-500 mb-3">
                                                <span v-if="hotContents[2].author" class="author">- {{ hotContents[2].author }}</span>
                                                <span v-if="hotContents[2].source" class="source">《{{ hotContents[2].source }}》</span>
                                                <span v-if="hotContents[2].tag" class="tag px-2 py-1 bg-gray-100 rounded text-xs">{{ hotContents[2].tag }}</span>
                                            </div>
                                            <div class="flex items-center text-red-500 text-sm">
                                                <i class="iconfont icon-dianzan1 mr-1"></i>
                                                <span>{{ formatNumber(hotContents[2].likeCount) }} 热度</span>
                                                <span v-if="hotContents[2].trend" class="ml-3 flex items-center" :class="hotContents[2].trend === 'up' ? 'text-green-500' : 'text-red-500'">
                          <i class="iconfont mr-1" :class="hotContents[2].trend === 'up' ? 'icon-shangzhang' : 'icon-xiajiang'"></i>
                          {{ hotContents[2].trend === 'up' ? '上升' : '下降' }}
                        </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- 通用列表项 - 移动端显示全部，PC端从第4名开始 -->
                            <div class="space-y-1">
                                <div
                                    v-for="(item, index) in hotContents"
                                    :key="item.id"
                                    class="ranking-item flex items-center p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow"
                                    :class="{
                    'lg:hidden': index < 3,
                    'border-l-2 border-transparent hover:border-gray-200': index >= 3
                  }"
                                >
                                    <!-- 排名变化标识 -->
                                    <div v-if="item.trend" class="mr-2 flex-shrink-0">
                                        <i class="iconfont" :class="item.trend === 'up' ? 'icon-shangzhang text-green-500' : 'icon-xiajiang text-red-500'"></i>
                                    </div>

                                    <!-- 排名 -->
                                    <div class="rank-number w-8 h-8 flex items-center justify-center text-lg font-bold mr-3 flex-shrink-0"
                                         :class="{
                         'text-yellow-500': index === 0,
                         'text-gray-400': index === 1,
                         'text-amber-600': index === 2,
                         'text-gray-500': index >= 3
                       }">
                                        {{ index + 1 }}
                                    </div>

                                    <!-- 内容 -->
                                    <div class="content flex-1 min-w-0">
                                        <h3 class="content-text text-gray-900 text-sm md:text-base line-clamp-2 mb-1">
                                            <router-link :to="`/quotes/${item.id}`" class="hover:text-red-500 transition-colors">
                                                {{ item.content }}
                                            </router-link>
                                        </h3>

                                        <div class="content-meta flex items-center gap-2 text-xs text-gray-500 flex-wrap">
                                            <span v-if="item.author" class="author">- {{ item.author }}</span>
                                            <span v-if="item.source" class="source">《{{ item.source }}》</span>
                                            <span v-if="item.tag" class="tag px-1.5 py-0.5 bg-gray-100 rounded text-xs">{{ item.tag }}</span>
                                        </div>
                                    </div>

                                    <!-- 右侧点赞数 -->
                                    <div class="right-info flex items-center text-red-500 text-sm ml-3 flex-shrink-0">
                                        <i class="iconfont icon-dianzan1 mr-1"></i>
                                        <span>{{ formatNumber(item.likeCount) }}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- 已加载全部 -->
                        <div v-if="hotContents.length > 0 && !loading" class="py-10 flex flex-col items-center justify-center">
                            <p class="text-gray-500">已经到底啦~</p>
                        </div>
                    </div>
                </div>

                <!-- 右侧边栏 - 仅PC端显示，仿照知乎右侧布局 -->
                <div class="hidden lg:block lg:col-span-4 space-y-6">
                    <!-- 创作中心卡片 -->
                    <div class="bg-white rounded-lg shadow-sm p-5 border border-gray-100">
                        <div class="flex items-center justify-between mb-4">
                            <h3 class="font-medium text-gray-900">创作中心</h3>
                            <span class="text-xs text-gray-500">Lv2</span>
                        </div>
                        <div class="grid grid-cols-2 gap-4 mb-5">
                            <div class="text-center p-3 bg-gray-50 rounded-md">
                                <div class="text-gray-500 text-sm mb-1">今日阅读</div>
                                <div class="text-gray-900 font-medium">0</div>
                            </div>
                            <div class="text-center p-3 bg-gray-50 rounded-md">
                                <div class="text-gray-500 text-sm mb-1">新增赞同</div>
                                <div class="text-gray-900 font-medium">0</div>
                            </div>
                        </div>
                        <button class="w-full py-2 bg-blue-50 text-blue-600 rounded-md hover:bg-blue-100 transition-colors text-sm font-medium">
                            进入创作中心
                        </button>
                    </div>

                    <!-- 投稿卡片 -->
                    <div class="bg-white rounded-lg shadow-sm p-5 border border-gray-100">
                        <h3 class="font-medium text-gray-900 mb-3">分享你的引文</h3>
                        <p class="text-gray-500 text-sm mb-4">优质内容将有机会登上热榜</p>
                        <button class="w-full py-2 bg-red-50 text-red-600 rounded-md hover:bg-red-100 transition-colors text-sm font-medium">
                            发布新引文
                        </button>
                    </div>

                    <!-- 推荐关注 -->
                    <div class="bg-white rounded-lg shadow-sm p-5 border border-gray-100">
                        <h3 class="font-medium text-gray-900 mb-4">推荐关注</h3>
                        <div class="space-y-4">
                            <div class="flex items-center justify-between">
                                <div class="flex items-center">
                                    <div class="w-10 h-10 rounded-full bg-gray-200 overflow-hidden mr-3">
                                        <img src="https://picsum.photos/200/200?random=1" alt="用户头像" class="w-full h-full object-cover">
                                    </div>
                                    <div>
                                        <div class="text-sm font-medium text-gray-900">文学爱好者</div>
                                        <div class="text-xs text-gray-500">分享经典文学引文</div>
                                    </div>
                                </div>
                                <button class="text-xs text-blue-600 border border-blue-200 px-3 py-1 rounded-full hover:bg-blue-50 transition-colors">
                                    关注
                                </button>
                            </div>

                            <div class="flex items-center justify-between">
                                <div class="flex items-center">
                                    <div class="w-10 h-10 rounded-full bg-gray-200 overflow-hidden mr-3">
                                        <img src="https://picsum.photos/200/200?random=2" alt="用户头像" class="w-full h-full object-cover">
                                    </div>
                                    <div>
                                        <div class="text-sm font-medium text-gray-900">哲学语录</div>
                                        <div class="text-xs text-gray-500">精选哲学思想片段</div>
                                    </div>
                                </div>
                                <button class="text-xs text-blue-600 border border-blue-200 px-3 py-1 rounded-full hover:bg-blue-50 transition-colors">
                                    关注
                                </button>
                            </div>

                            <div class="flex items-center justify-between">
                                <div class="flex items-center">
                                    <div class="w-10 h-10 rounded-full bg-gray-200 overflow-hidden mr-3">
                                        <img src="https://picsum.photos/200/200?random=3" alt="用户头像" class="w-full h-full object-cover">
                                    </div>
                                    <div>
                                        <div class="text-sm font-medium text-gray-900">诗歌精选</div>
                                        <div class="text-xs text-gray-500">现代诗与古典诗词</div>
                                    </div>
                                </div>
                                <button class="text-xs text-blue-600 border border-blue-200 px-3 py-1 rounded-full hover:bg-blue-50 transition-colors">
                                    关注
                                </button>
                            </div>
                        </div>
                        <button class="w-full mt-4 py-1.5 text-sm text-gray-600 hover:text-gray-900 transition-colors">
                            查看更多
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- 移动端底部导航 -->
        <MobileBottomNav class="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200" />
    </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import axios from '@/api'
import NavBar from '@/components/NavBar.vue'
import MobileBottomNav from '@/components/MobileBottomNav.vue'

import { useRouter } from "vue-router";
import { showToast } from "@/utils/toast.js";

const router = useRouter()

// 状态变量
const hotContents = ref([])
const loading = ref(false)
const error = ref(null)
const activeTab = ref(0)
const tabs = ref(['点赞榜', '评论榜', '热点榜', '原创榜', '诗歌榜'])
const updateTime = ref(new Date().toLocaleString())
const isScrollUp = ref(false) // 滚动方向标识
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
    if (index !== 0) {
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
    // 判断滚动方向
    isScrollUp.value = scrollTop > lastScrollTop && scrollTop > 100
    lastScrollTop = scrollTop
}

onMounted(() => {
    fetchHotContents(true)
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

/* 排行项样式优化 */
.ranking-item {
    transition: all 0.2s ease;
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

/* 响应式调整 */
@media (max-width: 1023px) {
    .ranking-item {
        padding: 12px 16px;
    }
}

.container {
    max-width: 1200px;
}
</style>