<template>
    <div class="min-h-screen bg-slate-50">
        <NavBar class="sticky top-0 z-30 bg-white/95 shadow-none backdrop-blur" />

        <main class="pb-10 pt-6">
            <div class="mx-auto max-w-5xl px-4 md:px-6">
                <section v-if="searching" class="mb-6 rounded-[28px] bg-white p-5 shadow-sm ring-1 ring-slate-100">
                    <div class="flex items-center justify-between gap-4">
                        <div>
                            <p class="text-xs uppercase tracking-[0.28em] text-slate-400">Search</p>
                            <h1 class="mt-2 text-2xl font-semibold text-slate-900">“{{ keyword }}” 的搜索结果</h1>
                            <p class="mt-2 text-sm text-slate-500">共找到 {{ searchResults.total }} 条相关内容</p>
                        </div>
                        <span class="rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-500">
                            第 {{ searchResults.current || 1 }}/{{ Math.max(searchResults.pages || 1, 1) }} 页
                        </span>
                    </div>

                    <div class="mt-5 flex gap-6 border-t border-slate-100 pt-4">
                        <button
                            @click="changeType('quote')"
                            :class="currentType === 'quote' ? 'border-red-500 text-red-500' : 'border-transparent text-slate-500'"
                            class="border-b-2 pb-2 text-sm font-medium transition-colors"
                        >
                            文案
                        </button>
                    </div>
                </section>

                <section v-if="searching" class="space-y-4">
                    <div v-if="loadingResults" class="rounded-[28px] bg-white p-12 text-center shadow-sm ring-1 ring-slate-100">
                        <div class="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-slate-200 border-t-red-500"></div>
                        <p class="mt-4 text-sm text-slate-500">搜索中...</p>
                    </div>

                    <div v-else-if="searchError" class="rounded-[28px] bg-white p-12 text-center shadow-sm ring-1 ring-slate-100">
                        <p class="text-red-500">{{ searchError }}</p>
                        <button @click="retrySearch" class="mt-3 text-sm font-medium text-red-500 hover:underline">重试</button>
                    </div>

                    <template v-else>
                        <div v-if="searchResults.records.length" class="space-y-4">
                            <article
                                v-for="item in searchResults.records"
                                :key="item.id"
                                @click="goToQuoteDetail(item.id)"
                                class="overflow-hidden rounded-[28px] bg-white p-6 shadow-sm ring-1 ring-slate-100 transition hover:-translate-y-0.5 hover:shadow-md"
                            >
                                <div class="flex items-start gap-4">
                                    <img
                                        :src="item.userInfo?.avatarUrl || `${ENV.API_FRONT}/api/public/oss/files?fileKey=k2025-26i1q0Ga5wwxHKUkRW23xmb62PZgdFUl57v6O`"
                                        alt="用户头像"
                                        class="h-14 w-14 rounded-full object-cover ring-2 ring-slate-100"
                                    >

                                    <div class="min-w-0 flex-1">
                                        <div class="flex items-start justify-between gap-4">
                                            <div class="min-w-0">
                                                <h3 class="truncate text-lg font-semibold text-slate-900">{{ item.userInfo?.nickname || '未知用户' }}</h3>
                                                <p class="mt-1 text-sm text-slate-400">{{ $formatDateTime(item.createdTime) }}</p>
                                            </div>

                                            <button
                                                v-if="store.state.user && store.state.user.id !== item.createdId"
                                                class="shrink-0 rounded-full px-4 py-2 text-sm font-medium text-white transition"
                                                :class="item.follow ? 'bg-slate-400 hover:bg-slate-500' : 'bg-amber-500 hover:bg-amber-600'"
                                                :disabled="followLoading[item.createdId]"
                                                @click.stop="toggleFollow(item)"
                                            >
                                                <span v-if="followLoading[item.createdId]">
                                                    <i class="iconfont icon-jiazai animate-spin mr-1 text-xs"></i>
                                                </span>
                                                <span v-else>{{ item.follow ? '已关注' : '关注' }}</span>
                                            </button>
                                        </div>

                                        <div v-if="item.content" class="mt-4 whitespace-pre-line text-base leading-8 text-slate-700">
                                            {{ item.content }}
                                        </div>

                                        <div v-if="item.author || item.source" class="mt-4 inline-flex rounded-2xl bg-slate-50 px-4 py-2 text-sm text-slate-500">
                                            <span v-if="item.author">作者：{{ item.author }}</span>
                                            <span v-if="item.author && item.source"> · </span>
                                            <span v-if="item.source">来源：{{ item.source }}</span>
                                        </div>

                                        <div class="mt-4 flex flex-wrap gap-2">
                                            <span v-if="item.categoryName" class="rounded-full bg-rose-50 px-3 py-1 text-sm text-rose-500">
                                                {{ item.categoryName }}
                                            </span>
                                            <span
                                                v-for="tag in item.tags || []"
                                                :key="tag.id"
                                                class="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600"
                                            >
                                                # {{ tag.name }}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </article>
                        </div>

                        <div v-else class="rounded-[28px] bg-white p-14 text-center shadow-sm ring-1 ring-slate-100">
                            <div class="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100">
                                <i class="iconfont icon-kongshuju text-3xl text-slate-400"></i>
                            </div>
                            <p class="mt-4 text-slate-500">暂无相关内容，换个关键词试试</p>
                        </div>

                        <div v-if="hasMore && searchResults.records.length" class="pt-2 text-center">
                            <button
                                @click="loadMoreResults"
                                class="rounded-full border border-red-200 bg-white px-6 py-3 text-sm font-medium text-red-500 transition hover:bg-red-50"
                                :disabled="loadingMore"
                            >
                                <span v-if="loadingMore">
                                    <i class="iconfont icon-jiazai animate-spin mr-1"></i> 加载中...
                                </span>
                                <span v-else>加载更多</span>
                            </button>
                        </div>
                    </template>
                </section>
            </div>
        </main>
    </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'
import NavBar from '@/components/NavBar.vue'
import { getSearchResults } from '@/api/search.js'
import { showToast } from '@/utils/toast.js'
import { ENV } from '@/config/env'
import axios from '@/api/index.js'

const router = useRouter()
const route = useRoute()
const store = useStore()

const keyword = ref('')
const searchResults = ref({ total: 0, records: [], current: 1, size: 10, pages: 0 })
const searching = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const loadingMore = ref(false)
const loadingResults = ref(false)
const searchError = ref('')
const currentType = ref('quote')
const followLoading = ref({})
const lastSearchToken = ref(0)

const hasMore = computed(() => (searchResults.value.current || 0) < (searchResults.value.pages || 0))

const mergeRecordsById = (currentRecords, nextRecords) => {
    const recordMap = new Map()
    ;[...currentRecords, ...nextRecords].forEach((item) => {
        recordMap.set(item.id, item)
    })
    return [...recordMap.values()]
}

const fetchSearchResultsData = async (searchWord, page = 1) => {
    const token = ++lastSearchToken.value
    const isFirstPage = page === 1

    if (isFirstPage) {
        loadingResults.value = true
        searchError.value = ''
    } else {
        loadingMore.value = true
    }

    try {
        const data = await getSearchResults({
            keyword: searchWord,
            page,
            size: pageSize.value,
            type: currentType.value
        })

        if (token !== lastSearchToken.value) return

        if (isFirstPage) {
            searchResults.value = {
                ...data,
                records: data.records || []
            }
        } else {
            searchResults.value = {
                ...searchResults.value,
                ...data,
                records: mergeRecordsById(searchResults.value.records || [], data.records || [])
            }
        }

        currentPage.value = data.current || page
    } catch (error) {
        if (token !== lastSearchToken.value) return
        searchError.value = error.message || '搜索失败，请稍后重试'
        if (!isFirstPage) {
            showToast('加载更多失败')
        }
        throw error
    } finally {
        if (token === lastSearchToken.value) {
            loadingResults.value = false
            loadingMore.value = false
        }
    }
}

const performSearch = async () => {
    const searchWord = keyword.value.trim()
    if (!searchWord) return

    searching.value = true
    currentPage.value = 1

    await router.push({
        path: route.path,
        query: { ...route.query, keyword: searchWord, type: currentType.value }
    })

    await fetchSearchResultsData(searchWord, 1)
}

const retrySearch = () => {
    if (keyword.value.trim()) {
        performSearch()
    }
}

const changeType = (type) => {
    if (currentType.value === type) return
    currentType.value = type
    if (keyword.value.trim()) {
        performSearch()
    }
}

const loadMoreResults = async () => {
    if (loadingMore.value || loadingResults.value || !hasMore.value) return
    await fetchSearchResultsData(keyword.value.trim(), currentPage.value + 1)
}

const goToQuoteDetail = (quoteId) => {
    router.push(`/quotes/${quoteId}`)
}

const toggleFollow = async (quote) => {
    if (!store.state.user) {
        showToast('请先登录')
        return router.push('/login')
    }

    const targetUserId = quote.createdId
    followLoading.value = { ...followLoading.value, [targetUserId]: true }

    try {
        const wasFollowing = quote.follow
        searchResults.value.records.forEach((item) => {
            if (item.createdId === targetUserId) {
                item.follow = !wasFollowing
            }
        })

        const request = wasFollowing
            ? axios.post(`/user/relations/unfollow?targetUserId=${Number(targetUserId)}`)
            : axios.post(`/user/relations/follow?targetUserId=${Number(targetUserId)}`)

        const response = await request

        if (response.data.code !== 200) {
            searchResults.value.records.forEach((item) => {
                if (item.createdId === targetUserId) {
                    item.follow = wasFollowing
                }
            })
            showToast(response.data.message || '操作失败')
            return
        }

        showToast(wasFollowing ? '已取消关注' : '关注成功')
    } catch (error) {
        searchResults.value.records.forEach((item) => {
            if (item.createdId === targetUserId) {
                item.follow = !item.follow
            }
        })
        showToast(error.response?.data?.message || '操作失败，请重试')
    } finally {
        followLoading.value = { ...followLoading.value, [targetUserId]: false }
    }
}

watch(
    () => route.query.keyword,
    async (newKeyword) => {
        if (!newKeyword) return
        keyword.value = String(newKeyword)
        currentType.value = route.query.type || 'quote'
        searching.value = true
        await fetchSearchResultsData(keyword.value.trim(), 1)
    },
    { immediate: true }
)
</script>
