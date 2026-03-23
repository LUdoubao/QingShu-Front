<template>
    <div class="min-h-screen bg-slate-100">
        <NavBar class="sticky top-0 z-30 border-b border-slate-200 bg-white shadow-none" />

        <div class="mx-auto grid max-w-7xl grid-cols-12 gap-6 px-4 py-6">
            <main class="col-span-12 lg:col-span-8">
                <section class="overflow-hidden rounded-[32px] bg-gradient-to-br from-slate-900 via-rose-800 to-orange-500 px-7 py-7 text-white shadow-xl shadow-orange-200/60">
                    <div class="flex items-start justify-between gap-6">
                        <div>
                            <p class="text-xs uppercase tracking-[0.35em] text-white/60">Hot Ranking</p>
                            <h1 class="mt-3 text-4xl font-bold">点赞热榜</h1>
                            <p class="mt-3 max-w-2xl text-sm leading-6 text-white/80">{{ descriptionLine }}</p>
                        </div>
                        <div class="rounded-3xl bg-white/10 px-4 py-3 text-right backdrop-blur">
                            <div class="text-xs text-white/60">最近更新</div>
                            <div class="mt-2 text-sm font-medium">{{ updateTimeText }}</div>
                        </div>
                    </div>

                    <div class="mt-6 flex flex-wrap gap-3 text-xs text-white/85">
                        <span class="rounded-full bg-white/10 px-4 py-2">{{ totalText }}</span>
                        <span class="rounded-full bg-white/10 px-4 py-2">刷新周期 {{ refreshText }}</span>
                        <span v-if="windowText" class="rounded-full bg-white/10 px-4 py-2">{{ windowText }}</span>
                        <span v-if="risingThresholdText" class="rounded-full bg-white/10 px-4 py-2">{{ risingThresholdText }}</span>
                    </div>
                </section>

                <section class="mt-6 rounded-[28px] bg-white p-2 shadow-sm">
                    <div class="flex gap-2 overflow-x-auto scrollbar-hide">
                        <button
                            v-for="tab in tabs"
                            :key="tab.key"
                            class="whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-medium transition-all"
                            :class="activeType === tab.key ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'"
                            @click="switchTab(tab.key)"
                        >
                            {{ tab.label }}
                        </button>
                    </div>
                </section>

                <section class="mt-4 rounded-[28px] bg-white p-5 shadow-sm">
                    <h2 class="text-xl font-semibold text-slate-900">{{ currentTitle }}</h2>
                    <p class="mt-2 text-sm leading-6 text-slate-500">{{ scoreDescription }}</p>
                </section>

                <section class="mt-6">
                    <div v-if="loading && !hotContents.length" class="space-y-4">
                        <div v-for="index in 4" :key="index" class="animate-pulse rounded-[28px] bg-white p-5 shadow-sm">
                            <div class="flex gap-4">
                                <div class="h-12 w-12 rounded-2xl bg-slate-100"></div>
                                <div class="flex-1">
                                    <div class="h-5 w-2/3 rounded bg-slate-100"></div>
                                    <div class="mt-3 h-4 w-1/3 rounded bg-slate-100"></div>
                                    <div class="mt-4 h-16 rounded-2xl bg-slate-100"></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div v-else-if="error" class="rounded-[28px] bg-white px-8 py-14 text-center shadow-sm">
                        <p class="text-base font-medium text-slate-700">{{ error }}</p>
                        <button class="mt-5 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-medium text-white" @click="fetchHotContents(true)">重新加载</button>
                    </div>

                    <div v-else-if="!hotContents.length" class="rounded-[28px] bg-white px-8 py-14 text-center shadow-sm">
                        <p class="text-base font-medium text-slate-700">当前榜单暂时没有内容</p>
                        <p class="mt-2 text-sm text-slate-400">等服务端生成新的热度快照后，这里会自动展示。</p>
                    </div>

                    <div v-else class="space-y-4">
                        <article v-for="item in hotContents" :key="item.contentId" class="rounded-[28px] bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                            <div class="flex gap-5">
                                <div class="flex flex-col items-center">
                                    <div class="flex h-12 w-12 items-center justify-center rounded-2xl text-lg font-bold" :class="rankClass(item.rank)">
                                        {{ item.rank }}
                                    </div>
                                    <span class="mt-2 text-xs font-medium text-slate-400">No.{{ item.rank }}</span>
                                </div>

                                <div class="min-w-0 flex-1">
                                    <div class="flex flex-wrap items-center gap-2">
                                        <span class="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium" :class="trendBadgeClass(item.trend)">
                                            {{ trendText(item.trend) }}
                                        </span>
                                        <span class="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium" :class="rankChangeClass(item.rankChange)">
                                            {{ rankChangeText(item.rankChange) }}
                                        </span>
                                        <span class="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
                                            热度值 {{ formatNumber(item.heatValue) }}
                                        </span>
                                    </div>

                                    <router-link :to="`/quotes/${item.contentId}`" class="mt-4 block text-xl font-semibold leading-9 text-slate-900 transition-colors hover:text-rose-600">
                                        {{ item.quoteContent || '内容暂不可用' }}
                                    </router-link>

                                    <div class="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-500">
                                        <span v-if="item.authorName">作者 {{ item.authorName }}</span>
                                        <span v-if="item.quoteId">内容ID {{ item.quoteId }}</span>
                                        <span v-if="item.authorId">作者ID {{ item.authorId }}</span>
                                    </div>

                                    <div class="mt-5 grid gap-3 md:grid-cols-2">
                                        <div class="rounded-3xl bg-slate-50 px-4 py-4">
                                            <div class="text-sm font-medium text-slate-500">{{ primaryMetricLabel }}</div>
                                            <div class="mt-2 text-2xl font-bold text-slate-900">{{ formatNumber(primaryMetricValue(item)) }}</div>
                                        </div>
                                        <div class="rounded-3xl bg-slate-50 px-4 py-4">
                                            <div class="text-sm font-medium text-slate-500">{{ secondaryMetricLabel }}</div>
                                            <div class="mt-2 text-2xl font-bold text-slate-900">{{ formatNumber(secondaryMetricValue(item)) }}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </article>
                    </div>
                </section>

                <div v-if="hotContents.length" class="py-6 text-center">
                    <button v-if="hasMore && !loadingMore" class="rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-medium text-slate-700 shadow-sm" @click="fetchHotContents()">加载更多</button>
                    <p v-else-if="loadingMore" class="text-sm text-slate-500">正在加载更多内容...</p>
                    <p v-else class="text-sm text-slate-400">已经到底啦</p>
                </div>
            </main>

            <aside class="col-span-12 space-y-6 lg:col-span-4">
                <section class="rounded-[28px] bg-white p-6 shadow-sm">
                    <h3 class="text-lg font-semibold text-slate-900">榜单说明</h3>
                    <p class="mt-3 text-sm leading-7 text-slate-500">{{ descriptionLine }}</p>
                    <div class="mt-5 space-y-3 text-sm text-slate-600">
                        <div class="rounded-2xl bg-slate-50 px-4 py-3">
                            <div class="text-xs text-slate-400">统计方式</div>
                            <div class="mt-1 font-medium text-slate-800">{{ scoreDescription }}</div>
                        </div>
                        <div class="rounded-2xl bg-slate-50 px-4 py-3">
                            <div class="text-xs text-slate-400">刷新频率</div>
                            <div class="mt-1 font-medium text-slate-800">{{ refreshText }}</div>
                        </div>
                    </div>
                </section>

                <section class="rounded-[28px] bg-white p-6 shadow-sm">
                    <div class="flex items-center justify-between">
                        <h3 class="text-lg font-semibold text-slate-900">创作中心</h3>
                        <span class="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-600">投稿上榜</span>
                    </div>
                    <p class="mt-3 text-sm leading-7 text-slate-500">发布优质内容、积累点赞互动，你的作品也有机会出现在当前热榜。</p>
                    <div class="mt-5 grid gap-3">
                        <button class="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white" @click="goToCreatorCenter">进入创作中心</button>
                        <button class="rounded-2xl bg-orange-50 px-4 py-3 text-sm font-medium text-orange-600" @click="goToCreateContent">发布新引文</button>
                    </div>
                </section>
            </aside>
        </div>

        <MobileBottomNav class="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white lg:hidden" />
    </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from '@/api'
import NavBar from '@/components/NavBar.vue'
import MobileBottomNav from '@/components/MobileBottomNav.vue'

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
const totalText = computed(() => `当前已收录 ${formatNumber(total.value)} 条内容`)
const descriptionLine = computed(() => [currentTitle.value, scoreDescription.value, risingThresholdText.value].filter(Boolean).join(' · '))
const updateTimeText = computed(() => formatTime(generatedAt.value))
const hasMore = computed(() => hotContents.value.length < total.value)
const primaryMetricLabel = computed(() => activeType.value === 'all' ? '总点赞' : '本周期点赞')
const secondaryMetricLabel = computed(() => activeType.value === 'all' ? '近窗口热度' : '总点赞')

const goToCreatorCenter = () => router.push('/creator/center')
const goToCreateContent = () => router.push('/quotes/create')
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
const trendBadgeClass = (trend) => trend === 'UP' ? 'bg-emerald-50 text-emerald-600' : trend === 'DOWN' ? 'bg-slate-100 text-slate-500' : trend === 'NEW' ? 'bg-amber-50 text-amber-600' : trend === 'HOT' ? 'bg-rose-50 text-rose-600' : 'bg-sky-50 text-sky-600'
const rankChangeText = (rankChange) => rankChange == null ? 'NEW' : rankChange > 0 ? `+${rankChange}` : rankChange < 0 ? `${rankChange}` : '-'
const rankChangeClass = (rankChange) => rankChange == null ? 'bg-amber-50 text-amber-600' : rankChange > 0 ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-500'
const rankClass = (rank) => rank === 1 ? 'bg-yellow-100 text-yellow-700' : rank === 2 ? 'bg-slate-200 text-slate-700' : rank === 3 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'

onMounted(() => {
    fetchHotContents(true)
})
</script>

<style scoped>
.scrollbar-hide::-webkit-scrollbar { display: none; }
.scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
</style>
