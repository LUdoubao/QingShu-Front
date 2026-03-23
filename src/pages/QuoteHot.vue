<template>
    <div class="hot-ranking-page min-h-screen bg-slate-50">
        <div
            class="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
            :class="isHeaderCollapsed ? 'bg-white/95 backdrop-blur shadow-sm' : 'bg-transparent'"
        >
            <div class="flex items-center justify-between px-4 py-3">
                <button class="flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition-colors hover:bg-white/80" @click="handleGoBack">
                    <i class="iconfont icon-fanhui1 text-lg"></i>
                </button>
                <div v-if="isHeaderCollapsed" class="text-center">
                    <h1 class="text-base font-semibold text-slate-900">点赞热榜</h1>
                    <p class="text-[11px] text-slate-500">{{ currentTitle }}</p>
                </div>
                <div v-else class="w-10"></div>
                <button class="flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition-colors hover:bg-white/80" @click="shareTo">
                    <i class="iconfont icon-a-xianxingfenxiang text-lg"></i>
                </button>
            </div>
        </div>

        <div class="px-4 pb-6 pt-16">
            <section
                class="overflow-hidden rounded-[28px] bg-gradient-to-br from-orange-500 via-rose-500 to-red-600 px-5 pb-6 pt-5 text-white shadow-lg shadow-orange-200/70 transition-all duration-300"
                :class="isHeaderCollapsed ? 'max-h-0 py-0 opacity-0 pointer-events-none mb-0' : 'max-h-[260px] opacity-100 mb-4'"
            >
                <div class="flex items-start justify-between gap-3">
                    <div>
                        <p class="text-xs uppercase tracking-[0.3em] text-white/75">QingShu Hot Rank</p>
                        <h1 class="mt-2 text-3xl font-bold">点赞热榜</h1>
                        <p class="mt-2 text-sm text-white/85">{{ currentTitle }} · {{ scoreDescription }}</p>
                    </div>
                    <div class="rounded-2xl bg-white/15 px-3 py-2 text-right backdrop-blur">
                        <div class="text-[11px] text-white/70">最近更新</div>
                        <div class="mt-1 text-sm font-medium">{{ updateTimeText }}</div>
                    </div>
                </div>
            </section>

            <section class="sticky top-[60px] z-40 -mx-1 mb-3 bg-slate-50/95 px-1 pb-2 pt-1 backdrop-blur">
                <div class="flex gap-2 overflow-x-auto scrollbar-hide">
                    <button
                        v-for="tab in tabs"
                        :key="tab.key"
                        class="whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-all"
                        :class="activeType === tab.key ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-600'"
                        @click="switchTab(tab.key)"
                    >
                        {{ tab.label }}
                    </button>
                </div>
            </section>

            <section class="mb-3 rounded-3xl bg-white p-4 shadow-sm">
                <div class="flex items-start justify-between gap-3">
                    <div>
                        <h2 class="text-lg font-semibold text-slate-900">{{ currentTitle }}</h2>
                        <p class="mt-1 text-sm leading-6 text-slate-500">{{ descriptionLine }}</p>
                    </div>
                    <span class="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-600">{{ totalText }}</span>
                </div>
                <div class="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
                    <span class="rounded-full bg-slate-100 px-3 py-1">刷新周期 {{ refreshText }}</span>
                    <span v-if="windowText" class="rounded-full bg-slate-100 px-3 py-1">{{ windowText }}</span>
                    <span v-if="risingThresholdText" class="rounded-full bg-slate-100 px-3 py-1">{{ risingThresholdText }}</span>
                </div>
            </section>

            <section class="space-y-3">
                <div v-if="loading && !hotContents.length" class="space-y-3">
                    <div v-for="index in 4" :key="index" class="animate-pulse rounded-3xl bg-white p-4 shadow-sm">
                        <div class="flex gap-4">
                            <div class="h-10 w-10 rounded-2xl bg-slate-100"></div>
                            <div class="flex-1">
                                <div class="h-4 w-3/4 rounded bg-slate-100"></div>
                                <div class="mt-3 h-3 w-1/2 rounded bg-slate-100"></div>
                                <div class="mt-4 h-14 rounded-2xl bg-slate-100"></div>
                            </div>
                        </div>
                    </div>
                </div>

                <div v-else-if="error" class="rounded-3xl bg-white px-6 py-12 text-center shadow-sm">
                    <p class="text-base font-medium text-slate-700">{{ error }}</p>
                    <button class="mt-5 rounded-full bg-slate-900 px-5 py-2 text-sm font-medium text-white" @click="fetchHotContents(true)">重新加载</button>
                </div>

                <div v-else-if="!hotContents.length" class="rounded-3xl bg-white px-6 py-12 text-center shadow-sm">
                    <p class="text-base font-medium text-slate-700">当前榜单暂时没有内容</p>
                    <p class="mt-2 text-sm text-slate-400">稍后再来看看，新的热度内容正在生成中。</p>
                </div>

                <article v-for="item in hotContents" :key="item.contentId" class="rounded-3xl bg-white p-4 shadow-sm transition-transform duration-200 active:scale-[0.99]">
                    <div class="flex gap-4">
                        <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-base font-bold" :class="rankClass(item.rank)">
                            {{ item.rank }}
                        </div>
                        <div class="min-w-0 flex-1">
                            <div class="flex flex-wrap items-center gap-2">
                                <span class="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium" :class="trendBadgeClass(item.trend)">
                                    {{ trendText(item.trend) }}
                                </span>
                                <span class="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium" :class="rankChangeClass(item.rankChange)">
                                    {{ rankChangeText(item.rankChange) }}
                                </span>
                            </div>

                            <router-link :to="`/quotes/${item.contentId}`" class="mt-3 block text-base font-semibold leading-7 text-slate-900 transition-colors hover:text-rose-600">
                                {{ item.quoteContent || '内容暂不可用' }}
                            </router-link>

                            <div class="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
                                <span v-if="item.authorName">作者 {{ item.authorName }}</span>
                                <span v-if="item.quoteId">内容ID {{ item.quoteId }}</span>
                                <span>热度值 {{ formatNumber(item.heatValue) }}</span>
                            </div>

                            <div class="mt-4 rounded-2xl bg-slate-50 px-4 py-3">
                                <div class="flex items-center justify-between gap-3 text-sm">
                                    <div>
                                        <div class="font-medium text-slate-800">{{ primaryMetricLabel }}</div>
                                        <div class="mt-1 text-xl font-bold text-slate-900">{{ formatNumber(primaryMetricValue(item)) }}</div>
                                    </div>
                                    <div class="text-right">
                                        <div class="font-medium text-slate-500">{{ secondaryMetricLabel }}</div>
                                        <div class="mt-1 text-base font-semibold text-slate-700">{{ formatNumber(secondaryMetricValue(item)) }}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </article>
            </section>

            <div v-if="hotContents.length" class="pb-6 pt-5 text-center">
                <button v-if="hasMore && !loadingMore" class="rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 shadow-sm" @click="fetchHotContents()">加载更多</button>
                <p v-else-if="loadingMore" class="text-sm text-slate-500">正在加载更多内容...</p>
                <p v-else class="text-sm text-slate-400">已经到底啦</p>
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from '@/api'
import { showToast } from '@/utils/toast.js'

const router = useRouter()

const tabs = [
    { key: 'all', label: '热门榜' },
    { key: 'daily', label: '24小时榜' },
    { key: 'weekly', label: '本周榜' },
    { key: 'monthly', label: '本月榜' },
    { key: 'rising', label: '飙升榜' }
]

const titleMap = { all: '热门榜', daily: '24小时榜', weekly: '本周榜', monthly: '本月榜', rising: '飙升榜' }
const scoreSourceTextMap = {
    blended_heat: '综合累计热度与近期热度',
    recent_likes_24h: '按近24小时点赞热度排序',
    recent_likes_7d: '按近7天点赞热度排序',
    recent_likes_30d: '按近30天点赞热度排序',
    rising_score: '按增长速度与增长量综合排序'
}
const trendTextMap = { NEW: '新上榜', UP: '上升', DOWN: '下降', HOT: '持续热门', STABLE: '稳定' }

const hotContents = ref([])
const activeType = ref('all')
const loading = ref(false)
const loadingMore = ref(false)
const error = ref('')
const isHeaderCollapsed = ref(false)
const page = ref(1)
const limit = ref(20)
const total = ref(0)
const generatedAt = ref('')
const scoreSource = ref('')
const rankMeta = ref({})

const currentTitle = computed(() => titleMap[activeType.value] || '点赞热榜')
const currentScoreSource = computed(() => rankMeta.value.scoreSource || scoreSource.value)
const scoreDescription = computed(() => scoreSourceTextMap[currentScoreSource.value] || '按实时热度综合排序')
const refreshText = computed(() => rankMeta.value.refreshIntervalMinutes ? `${rankMeta.value.refreshIntervalMinutes} 分钟` : '以服务端刷新为准')
const windowText = computed(() => rankMeta.value.windowHours ? `统计窗口 ${rankMeta.value.windowHours} 小时` : '')
const risingThresholdText = computed(() => rankMeta.value.risingMinCurrentLikes != null ? `最低上榜点赞数 ${rankMeta.value.risingMinCurrentLikes}` : '')
const totalText = computed(() => `共 ${formatNumber(total.value)} 条内容`)
const updateTimeText = computed(() => formatTime(generatedAt.value))
const descriptionLine = computed(() => [currentTitle.value, scoreDescription.value, risingThresholdText.value].filter(Boolean).join(' · '))
const hasMore = computed(() => hotContents.value.length < total.value)
const primaryMetricLabel = computed(() => activeType.value === 'all' ? '总点赞' : '本周期点赞')
const secondaryMetricLabel = computed(() => activeType.value === 'all' ? '近窗口热度' : '总点赞')

const handleGoBack = () => router.back()
const shareTo = () => showToast('分享功能开发中...')
const primaryMetricValue = (item) => activeType.value === 'all' ? item.likeCount : item.recentLikeCount
const secondaryMetricValue = (item) => activeType.value === 'all' ? item.recentLikeCount : item.likeCount

const formatNumber = (num) => {
    const value = Number(num || 0)
    if (value >= 10000) return `${(value / 10000).toFixed(value >= 100000 ? 0 : 1)}w`
    if (value >= 1000) return `${(value / 1000).toFixed(1)}k`
    return `${value}`
}

const formatTime = (value) => {
    if (!value) return '刚刚'
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return value
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

const normalizeItem = (item) => {
    const quote = item?.quote || {}
    return {
        contentId: item?.contentId,
        rank: item?.rank || 0,
        likeCount: item?.likeCount || 0,
        recentLikeCount: item?.recentLikeCount || 0,
        heatValue: item?.heatValue || 0,
        rankChange: item?.rankChange ?? null,
        trend: item?.trend || 'STABLE',
        quoteId: quote.id || item?.contentId,
        quoteContent: quote.content || '',
        authorName: quote.authorName || quote.author || '',
        authorId: quote.authorId || ''
    }
}

const switchTab = (type) => {
    if (loading.value || loadingMore.value) return
    if (activeType.value === type) return
    activeType.value = type
    fetchHotContents(true)
}

const fetchHotContents = async (reset = false) => {
    if (loading.value || loadingMore.value) return
    const nextPage = reset ? 1 : page.value + 1
    if (!reset && !hasMore.value) return

    if (reset) {
        loading.value = true
        error.value = ''
    } else {
        loadingMore.value = true
    }

    try {
        const response = await axios.get('/like/hot', {
            params: { type: activeType.value, page: nextPage, limit: limit.value }
        })

        const payload = Array.isArray(response.data?.data) ? response.data.data[0] : response.data?.data
        if (response.data?.code !== 200 || !payload) throw new Error(response.data?.message || '获取热榜失败')

        const list = Array.isArray(payload.hotContents) ? payload.hotContents.map(normalizeItem) : []
        page.value = payload.page || nextPage
        limit.value = payload.limit || limit.value
        total.value = Number(payload.total || 0)
        generatedAt.value = payload.generatedAt || ''
        scoreSource.value = payload.scoreSource || ''
        rankMeta.value = payload.rankMeta || {}
        hotContents.value = reset ? list : [...hotContents.value, ...list]
    } catch (err) {
        error.value = err?.message || '加载失败，请稍后重试'
        console.error('load hot contents failed', err)
    } finally {
        loading.value = false
        loadingMore.value = false
    }
}

const trendText = (trend) => trendTextMap[trend] || '稳定'
const trendBadgeClass = (trend) => {
    if (trend === 'UP') return 'bg-emerald-50 text-emerald-600'
    if (trend === 'DOWN') return 'bg-slate-100 text-slate-500'
    if (trend === 'NEW') return 'bg-amber-50 text-amber-600'
    if (trend === 'HOT') return 'bg-rose-50 text-rose-600'
    return 'bg-sky-50 text-sky-600'
}
const rankChangeText = (rankChange) => rankChange == null ? 'NEW' : rankChange > 0 ? `+${rankChange}` : rankChange < 0 ? `${rankChange}` : '-'
const rankChangeClass = (rankChange) => rankChange == null ? 'bg-amber-50 text-amber-600' : rankChange > 0 ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-500'
const rankClass = (rank) => rank === 1 ? 'bg-yellow-100 text-yellow-700' : rank === 2 ? 'bg-slate-200 text-slate-700' : rank === 3 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
const handleScroll = () => { isHeaderCollapsed.value = window.scrollY > 72 }

onMounted(() => {
    fetchHotContents(true)
    window.addEventListener('scroll', handleScroll, { passive: true })
})

onUnmounted(() => {
    window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.scrollbar-hide::-webkit-scrollbar { display: none; }
.scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
.iconfont {
    font-family: "iconfont" !important;
    font-size: inherit;
    font-style: normal;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
}
</style>
