<template>
    <div class="min-h-screen bg-slate-50">
        <header class="fixed left-0 right-0 top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
            <div class="flex h-14 items-center px-4">
                <button @click="goBack" class="flex h-9 w-9 items-center justify-center rounded-full text-slate-700">
                    <i class="iconfont icon-fanhui1 text-xl"></i>
                </button>

                <div class="relative mx-3 flex-1">
                    <input
                        v-model="keyword"
                        type="text"
                        placeholder="请输入搜索内容"
                        class="h-11 w-full rounded-full border border-slate-200 bg-slate-100 pl-10 pr-10 text-sm text-slate-900 outline-none transition focus:border-red-300 focus:bg-white focus:ring-4 focus:ring-red-50"
                        @focus="showSearchPanel = true"
                        @input="handleInput"
                        @keydown.enter="performSearch"
                    >
                    <i class="iconfont icon-sousuo absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"></i>
                    <button
                        v-if="keyword"
                        @click="clearKeyword"
                        class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                    >
                        <i class="iconfont icon-guanbi"></i>
                    </button>
                </div>

                <button @click="performSearch" class="px-1 text-sm font-semibold text-red-500">
                    搜索
                </button>
            </div>

            <div v-if="searching" class="border-t border-slate-100 px-4">
                <div class="flex gap-4 overflow-x-auto py-2 no-scrollbar">
                    <button
                        @click="changeType('quote')"
                        :class="currentType === 'quote' ? 'border-red-500 text-red-500' : 'border-transparent text-slate-500'"
                        class="whitespace-nowrap border-b-2 pb-2 text-sm font-medium transition-colors"
                    >
                        文案
                    </button>
                </div>
            </div>
        </header>

        <main class="px-4 pb-6 pt-16">
            <section v-if="showSearchPanel && !searching && !hasSuggestions" class="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
                <div class="mb-4 flex items-center justify-between">
                    <h2 class="text-base font-semibold text-slate-900">搜索历史</h2>
                    <button
                        @click="showClearHistoryConfirm = true"
                        class="flex items-center text-sm text-red-500"
                    >
                        <i class="fa fa-trash-o mr-1"></i>
                        清空历史
                    </button>
                </div>

                <div v-if="searchHistory.length" class="flex flex-wrap gap-2">
                    <button
                        v-for="item in searchHistory"
                        :key="item.id || item.keyword"
                        @click="searchWithKeyword(item.keyword)"
                        class="max-w-full truncate rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-200"
                        :title="item.keyword"
                    >
                        {{ item.keyword }}
                    </button>
                </div>

                <div v-else class="py-8 text-center text-sm text-slate-400">
                    暂无搜索历史
                </div>
            </section>

            <section v-if="showSearchPanel && keyword.trim() && !searching" class="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-100">
                <div v-if="suggestionLoading" class="px-4 py-6 text-center text-sm text-slate-500">
                    正在获取建议...
                </div>

                <div v-else-if="hasSuggestions">
                    <button
                        v-for="item in suggestions"
                        :key="`${item.type}-${item.content}`"
                        @click="searchWithKeyword(item.content)"
                        class="flex w-full items-center justify-between border-b border-slate-100 px-4 py-4 text-left last:border-b-0"
                    >
                        <div class="flex min-w-0 flex-1 items-center gap-3 overflow-hidden">
                            <span class="rounded-full px-2.5 py-1 text-xs font-medium" :class="getTagClass(item.type)">
                                {{ item.typeText }}
                            </span>
                            <span class="block min-w-0 flex-1 truncate text-sm text-slate-800">
                                <span
                                    v-for="(part, index) in item.highlightedContent"
                                    :key="index"
                                    :class="part.highlight ? 'font-semibold text-red-500' : ''"
                                >
                                    {{ part.text }}
                                </span>
                            </span>
                        </div>
                        <i class="fa fa-angle-right text-slate-300"></i>
                    </button>
                </div>

                <div v-else class="px-4 py-8 text-center text-sm text-slate-400">
                    暂无相关建议
                </div>
            </section>

            <section v-if="searching" class="space-y-4">
                <div v-if="loadingResults" class="rounded-3xl bg-white px-4 py-12 text-center shadow-sm ring-1 ring-slate-100">
                    <div class="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-slate-200 border-t-red-500"></div>
                    <p class="mt-3 text-sm text-slate-500">搜索中...</p>
                </div>

                <div v-else-if="searchError" class="rounded-3xl bg-white px-4 py-12 text-center shadow-sm ring-1 ring-slate-100">
                    <p class="text-sm text-red-500">{{ searchError }}</p>
                    <button @click="retrySearch" class="mt-3 text-sm font-medium text-red-500">重试</button>
                </div>

                <template v-else>
                    <div class="rounded-3xl bg-gradient-to-r from-rose-50 to-orange-50 px-4 py-4 ring-1 ring-rose-100">
                        <p class="text-xs uppercase tracking-[0.24em] text-slate-400">Search Results</p>
                        <div class="mt-2 flex items-end justify-between gap-3">
                            <div>
                                <p class="text-base font-semibold text-slate-900">“{{ route.query.keyword || keyword }}”</p>
                                <p class="mt-1 text-sm text-slate-500">共找到 {{ searchResults.total }} 条相关内容</p>
                            </div>
                            <span class="rounded-full bg-white/80 px-3 py-1 text-xs text-slate-500">
                                第 {{ searchResults.current || 1 }}/{{ Math.max(searchResults.pages || 1, 1) }} 页
                            </span>
                        </div>
                    </div>

                    <div v-if="searchResults.records.length" class="space-y-3">
                        <article
                            v-for="item in searchResults.records"
                            :key="item.id"
                            @click="goToQuoteDetail(item.id)"
                            class="overflow-hidden rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-100 transition hover:-translate-y-0.5 hover:shadow-md"
                        >
                            <div class="flex items-start gap-3">
                                <img
                                    :src="item.userInfo?.avatarUrl || `${ENV.API_FRONT}/api/public/oss/files?fileKey=k2025-26i1q0Ga5wwxHKUkRW23xmb62PZgdFUl57v6O`"
                                    alt="用户头像"
                                    class="h-11 w-11 rounded-full object-cover ring-2 ring-slate-100"
                                >

                                <div class="min-w-0 flex-1">
                                    <div class="flex items-start justify-between gap-3">
                                        <div class="min-w-0">
                                            <h3 class="truncate text-sm font-semibold text-slate-900">{{ item.userInfo?.nickname || '未知用户' }}</h3>
                                            <p class="mt-1 text-xs text-slate-400">{{ $formatDateTime(item.createdTime) }}</p>
                                        </div>
                                        <button
                                            v-if="store.state.user && store.state.user.id !== item.createdId"
                                            class="shrink-0 rounded-full px-3 py-1.5 text-xs font-medium text-white transition"
                                            :class="item.follow ? 'bg-slate-400' : 'bg-amber-500'"
                                            :disabled="followLoading[item.createdId]"
                                            @click.stop="toggleFollow(item)"
                                        >
                                            <span v-if="followLoading[item.createdId]">
                                                <i class="iconfont icon-jiazai animate-spin text-xs"></i>
                                            </span>
                                            <span v-else>{{ item.follow ? '已关注' : '关注' }}</span>
                                        </button>
                                    </div>

                                    <div v-if="item.content" class="mt-3 line-clamp-5 text-sm leading-7 text-slate-700">
                                        {{ item.content }}
                                    </div>

                                    <div v-if="item.author || item.source" class="mt-3 rounded-2xl bg-slate-50 px-3 py-2 text-xs text-slate-500">
                                        <span v-if="item.author">作者：{{ item.author }}</span>
                                        <span v-if="item.author && item.source"> · </span>
                                        <span v-if="item.source">来源：{{ item.source }}</span>
                                    </div>

                                    <div class="mt-3 flex flex-wrap gap-2">
                                        <span v-if="item.categoryName" class="rounded-full bg-rose-50 px-3 py-1 text-xs text-rose-500">
                                            {{ item.categoryName }}
                                        </span>
                                        <span
                                            v-for="tag in item.tags || []"
                                            :key="tag.id"
                                            class="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600"
                                        >
                                            # {{ tag.name }}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </article>
                    </div>

                    <div v-else class="rounded-3xl bg-white px-4 py-12 text-center shadow-sm ring-1 ring-slate-100">
                        <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                            <i class="iconfont icon-kongshuju text-2xl text-slate-400"></i>
                        </div>
                        <p class="mt-4 text-sm text-slate-500">暂无相关内容，换个关键词试试</p>
                    </div>

                    <div v-if="hasMore && searchResults.records.length" class="pb-2 pt-1 text-center">
                        <button
                            @click="loadMoreResults"
                            class="rounded-full border border-red-200 bg-white px-5 py-2 text-sm font-medium text-red-500 transition hover:bg-red-50"
                            :disabled="loadingMore"
                        >
                            <span v-if="loadingMore">加载中...</span>
                            <span v-else>加载更多</span>
                        </button>
                    </div>
                </template>
            </section>
        </main>

        <div v-if="showClearHistoryConfirm" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div class="w-full max-w-xs rounded-3xl bg-white">
                <div class="px-6 py-7 text-center text-base text-slate-900">确定清空所有搜索历史？</div>
                <div class="flex border-t border-slate-100">
                    <button @click="showClearHistoryConfirm = false" class="flex-1 py-3 text-slate-600">取消</button>
                    <button @click="handleClearHistory" class="flex-1 border-l border-slate-100 py-3 text-red-500">确定</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { clearSearchHistory, getSearchHistory, getSearchResults, getSearchSuggestions } from '@/api/search.js'
import { showToast } from '@/utils/toast.js'
import { ENV } from '@/config/env'
import axios from '@/api/index.js'

const router = useRouter()
const route = useRoute()
const store = useStore()

const keyword = ref('')
const searchHistory = ref([])
const suggestions = ref([])
const searchResults = ref({ total: 0, records: [], current: 1, size: 10, pages: 0 })
const showSearchPanel = ref(true)
const searching = ref(false)
const showClearHistoryConfirm = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const loadingMore = ref(false)
const loadingResults = ref(false)
const suggestionLoading = ref(false)
const searchError = ref('')
const currentType = ref('quote')
const followLoading = ref({})
const debounceTimer = ref(null)
const lastSuggestToken = ref(0)
const lastSearchToken = ref(0)

const hasSuggestions = computed(() => suggestions.value.length > 0)
const hasMore = computed(() => (searchResults.value.current || 0) < (searchResults.value.pages || 0))

const normalizeSuggestions = (data, searchWord) => {
    const groups = [
        { key: 'quotes', type: 'quote', typeText: '文案' },
        { key: 'tags', type: 'tag', typeText: '标签' },
        { key: 'categories', type: 'category', typeText: '分类' }
    ]

    return groups.flatMap(({ key, type, typeText }) =>
        (data[key] || []).map((content) => ({
            type,
            typeText,
            content,
            highlightedContent: getHighlightedParts(content, searchWord)
        }))
    )
}

const mergeRecordsById = (currentRecords, nextRecords) => {
    const recordMap = new Map()
    ;[...currentRecords, ...nextRecords].forEach((item) => {
        recordMap.set(item.id, item)
    })
    return [...recordMap.values()]
}

const syncLocalHistory = (searchWord) => {
    const nextHistory = [
        { keyword: searchWord, timestamp: Date.now() },
        ...searchHistory.value.filter((item) => item.keyword !== searchWord)
    ].slice(0, 20)

    searchHistory.value = nextHistory
    localStorage.setItem('searchHistory', JSON.stringify(nextHistory))
}

const fetchHistory = async () => {
    try {
        searchHistory.value = await getSearchHistory()
        localStorage.setItem('searchHistory', JSON.stringify(searchHistory.value))
    } catch (error) {
        const savedHistory = localStorage.getItem('searchHistory')
        if (savedHistory) {
            try {
                searchHistory.value = JSON.parse(savedHistory)
            } catch {
                localStorage.removeItem('searchHistory')
            }
        } else {
            showToast(error.message || '获取搜索历史失败')
        }
    }
}

const fetchSuggestions = async (searchWord) => {
    const token = ++lastSuggestToken.value
    suggestionLoading.value = true

    try {
        const data = await getSearchSuggestions(searchWord)
        if (token !== lastSuggestToken.value) return
        suggestions.value = normalizeSuggestions(data, searchWord)
    } catch (error) {
        if (token === lastSuggestToken.value) {
            suggestions.value = []
        }
    } finally {
        if (token === lastSuggestToken.value) {
            suggestionLoading.value = false
        }
    }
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

    showSearchPanel.value = false
    searching.value = true
    suggestions.value = []
    currentPage.value = 1

    await router.push({
        path: route.path,
        query: { ...route.query, keyword: searchWord, type: currentType.value }
    })

    syncLocalHistory(searchWord)

    try {
        await fetchSearchResultsData(searchWord, 1)
    } catch (error) {
        if (!searchResults.value.records?.length) {
            searching.value = true
        }
    }
}

const loadMoreResults = async () => {
    if (loadingMore.value || loadingResults.value || !hasMore.value) return
    await fetchSearchResultsData(keyword.value.trim(), currentPage.value + 1)
}

const retrySearch = () => {
    if (keyword.value.trim()) {
        performSearch()
    }
}

const searchWithKeyword = (searchWord) => {
    keyword.value = searchWord
    performSearch()
}

const handleInput = (event) => {
    const value = event.target.value.trim()
    showSearchPanel.value = true

    if (debounceTimer.value) {
        clearTimeout(debounceTimer.value)
    }

    if (!value) {
        suggestions.value = []
        suggestionLoading.value = false
        lastSuggestToken.value += 1
        return
    }

    debounceTimer.value = setTimeout(() => {
        fetchSuggestions(value)
    }, 300)
}

const clearKeyword = () => {
    keyword.value = ''
    suggestions.value = []
    suggestionLoading.value = false
    showSearchPanel.value = true
    searching.value = false
    searchError.value = ''
    searchResults.value = { total: 0, records: [], current: 1, size: 10, pages: 0 }
    lastSuggestToken.value += 1

    if (debounceTimer.value) {
        clearTimeout(debounceTimer.value)
    }
}

const changeType = (type) => {
    if (currentType.value === type) return
    currentType.value = type
    if (searching.value && keyword.value.trim()) {
        performSearch()
    }
}

const handleClearHistory = async () => {
    try {
        await clearSearchHistory()
        searchHistory.value = []
        localStorage.removeItem('searchHistory')
        showClearHistoryConfirm.value = false
        showToast('清空成功')
    } catch (error) {
        showToast(error.message || '清空失败，请稍后重试')
    }
}

const goBack = () => {
    router.push('/quotes')
}

const goToQuoteDetail = (quoteId) => {
    router.push(`/quotes/${quoteId}`)
}

const getHighlightedParts = (text, searchWord) => {
    if (!searchWord) return [{ text, highlight: false }]

    const parts = []
    let start = 0

    while (start < text.length) {
        const index = text.indexOf(searchWord, start)
        if (index === -1) {
            parts.push({ text: text.slice(start), highlight: false })
            break
        }

        if (index > start) {
            parts.push({ text: text.slice(start, index), highlight: false })
        }

        parts.push({ text: text.slice(index, index + searchWord.length), highlight: true })
        start = index + searchWord.length
    }

    return parts.filter((part) => part.text)
}

const getTagClass = (type) => {
    if (type === 'quote') return 'bg-emerald-50 text-emerald-600'
    if (type === 'tag') return 'bg-amber-50 text-amber-600'
    if (type === 'category') return 'bg-sky-50 text-sky-600'
    return 'bg-slate-100 text-slate-500'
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
        showSearchPanel.value = false
        await fetchSearchResultsData(keyword.value.trim(), 1)
    },
    { immediate: true }
)

onMounted(() => {
    fetchHistory()
    setTimeout(() => {
        const input = document.querySelector('input[placeholder="请输入搜索内容"]')
        input?.focus()
    }, 100)
})

onBeforeUnmount(() => {
    if (debounceTimer.value) {
        clearTimeout(debounceTimer.value)
    }
})
</script>
