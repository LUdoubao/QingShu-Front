<template>
  <div class="min-h-screen bg-slate-50">
    <AppTopNav v-if="!isMobile" class="sticky top-0 z-30 bg-white/95 shadow-none backdrop-blur" />

    <header v-else class="fixed left-0 right-0 top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div class="flex h-14 items-center px-4">
        <button @click="goBack" class="flex h-9 w-9 items-center justify-center rounded-full text-slate-700">
          <i class="iconfont icon-fanhui1 text-xl"></i>
        </button>
        <div class="ml-3 text-base font-semibold text-slate-900">搜索</div>
      </div>
    </header>

    <SearchResultTemplate
      :wide="true"
      :page-state="pageState"
      :state-title="stateTitle"
      :state-description="stateDescription"
    >
      <main class="px-4 pb-10 pt-20 md:pt-6">
        <div class="mx-auto max-w-5xl">
          <section class="mb-4 rounded-[28px] bg-white p-4 shadow-sm ring-1 ring-slate-100">
            <div class="flex items-center gap-3">
              <div class="relative flex-1">
                <input
                  v-model="inputKeyword"
                  type="text"
                  placeholder="请输入搜索内容"
                  class="h-11 w-full rounded-full border border-slate-200 bg-slate-100 pl-10 pr-10 text-sm text-slate-900 outline-none transition focus:border-red-300 focus:bg-white focus:ring-4 focus:ring-red-50"
                  @focus="showPanel = true"
                  @input="handleInput"
                  @keydown.enter="performSearch"
                />
                <i class="iconfont icon-sousuo absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"></i>
                <button
                  v-if="inputKeyword"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                  @click="clearKeyword"
                >
                  <i class="iconfont icon-guanbi"></i>
                </button>
              </div>
              <button class="shrink-0 text-sm font-semibold text-red-500" @click="performSearch">搜索</button>
            </div>

            <div v-if="searching" class="mt-4 border-t border-slate-100 pt-4">
              <div class="flex items-center justify-between gap-4">
                <div>
                  <p class="text-xs uppercase tracking-[0.28em] text-slate-400">搜索结果</p>
                  <h1 class="mt-2 text-lg font-semibold text-slate-900">“{{ keyword }}” 的搜索结果</h1>
                  <p class="mt-2 text-sm text-slate-500">共找到 {{ searchResults.total }} 条相关内容</p>
                </div>
                <span class="rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-500">
                  第 {{ searchResults.current || 1 }}/{{ Math.max(searchResults.pages || 1, 1) }} 页
                </span>
              </div>

              <div class="mt-5 flex gap-6">
                <button
                  class="border-b-2 pb-2 text-sm font-medium transition-colors"
                  :class="currentType === 'quote' ? 'border-red-500 text-red-500' : 'border-transparent text-slate-500'"
                  @click="changeType('quote')"
                >
                  文案
                </button>
              </div>
            </div>
          </section>

          <GlobalSearchPanel
            v-if="showPanel && !searching"
            :show-history="!inputKeyword.trim()"
            :show-suggestions="Boolean(inputKeyword.trim())"
            :loading="suggestionLoading || historyLoading"
            :history="searchHistory"
            :suggestions="suggestions"
            @clear-history="openClearHistoryModal"
            @select-keyword="searchWithKeyword"
          />

          <section v-if="searching && pageState === 'ready'" class="space-y-4">
            <article
              v-for="item in searchResults.records"
              :key="item.id"
              class="overflow-hidden rounded-[28px] bg-white p-4 shadow-sm ring-1 ring-slate-100 transition hover:-translate-y-0.5 hover:shadow-md md:p-6"
              @click="goToQuoteDetail(item.id)"
            >
              <div class="flex items-start gap-4">
                <img
                  :src="item.userInfo?.avatarUrl || defaultAvatar"
                  alt="用户头像"
                  class="h-11 w-11 rounded-full object-cover ring-2 ring-slate-100 md:h-14 md:w-14"
                />

                <div class="min-w-0 flex-1">
                  <div class="flex items-start justify-between gap-4">
                    <div class="min-w-0">
                      <h3 class="truncate text-sm font-semibold text-slate-900 md:text-lg">{{ item.userInfo?.nickname || '未知用户' }}</h3>
                      <p class="mt-1 text-xs text-slate-400 md:text-sm">{{ formatDateTime(item.createdTime) }}</p>
                    </div>

                    <button
                      v-if="currentUser && currentUser.id !== item.createdId"
                      class="shrink-0 rounded-full px-3 py-1.5 text-xs font-medium text-white transition md:px-4 md:py-2 md:text-sm"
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

                  <div v-if="item.content" class="mt-3 whitespace-pre-line text-sm leading-7 text-slate-700 md:text-base md:leading-8">
                    {{ item.content }}
                  </div>

                  <div v-if="item.author || item.source" class="mt-4 inline-flex rounded-2xl bg-slate-50 px-4 py-2 text-xs text-slate-500 md:text-sm">
                    <span v-if="item.author">作者：{{ item.author }}</span>
                    <span v-if="item.author && item.source"> · </span>
                    <span v-if="item.source">来源：{{ item.source }}</span>
                  </div>

                  <div class="mt-4 flex flex-wrap gap-2">
                    <span v-if="item.categoryName" class="rounded-full bg-rose-50 px-3 py-1 text-xs text-rose-500 md:text-sm">
                      {{ item.categoryName }}
                    </span>
                    <span
                      v-for="tag in item.tags || []"
                      :key="tag.id"
                      class="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600 md:text-sm"
                    >
                      # {{ tag.name }}
                    </span>
                  </div>
                </div>
              </div>
            </article>

            <div v-if="hasMore && searchResults.records.length" class="pt-2 text-center">
              <button
                class="rounded-full border border-red-200 bg-white px-6 py-3 text-sm font-medium text-red-500 transition hover:bg-red-50"
                :disabled="loadingMore"
                @click="loadMoreResults"
              >
                <span v-if="loadingMore">
                  <i class="iconfont icon-jiazai animate-spin mr-1"></i> 加载中...
                </span>
                <span v-else>加载更多</span>
              </button>
            </div>
          </section>
        </div>
      </main>

      <template #stateAction>
        <button class="rounded-full bg-slate-900 px-5 py-2 text-sm font-medium text-white" @click="retrySearch">
          重新加载
        </button>
      </template>
    </SearchResultTemplate>

    <AppBottomNav v-if="isMobile" class="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white" />

    <DsModal :open="showClearHistoryConfirm" title="清空搜索历史" @close="showClearHistoryConfirm = false">
      <p class="text-sm text-slate-600">确定要清空全部搜索历史吗？</p>
      <template #footer>
        <div class="flex w-full justify-end gap-3">
          <DsButton label="取消" variant="secondary" @click="showClearHistoryConfirm = false" />
          <DsButton label="清空" variant="danger" @click="confirmClearHistory" />
        </div>
      </template>
    </DsModal>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ENV } from "@/config/env";
import { DsButton, DsModal } from "@/design-system";
import SearchResultTemplate from "@/widgets/layout/SearchResultTemplate.vue";
import AppBottomNav from "@/widgets/navigation/AppBottomNav.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import GlobalSearchPanel from "@/widgets/search/GlobalSearchPanel.vue";
import { useSearchHistory } from "@/features/search-history/useSearchHistory";
import { useSearchResults } from "@/features/search-query/useSearchResults";
import { useSearchSuggest } from "@/features/search-suggest/useSearchSuggest";
import { useUserFollow } from "@/features/user-follow/useUserFollow";
import { useResponsiveDevice } from "@/shared/lib/device";
import { formatDateTime } from "@/shared/lib/time";
import { showToast } from "@/shared/lib/toast";
import { useAuthSession } from "@/shared/auth/useAuthSession";

const router = useRouter();
const route = useRoute();
const { isMobile } = useResponsiveDevice();
const { user } = useAuthSession();
const { followLoading, toggleFollow } = useUserFollow();
const { searchHistory, historyLoading, loadHistory, removeAll } = useSearchHistory();
const { suggestions, suggestionLoading, requestSuggestions } = useSearchSuggest();
const { keyword, currentType, searchResults, loadingResults, loadingMore, searchError, hasMore, search } = useSearchResults();

const defaultAvatar = `${ENV.API_FRONT}/api/public/oss/files?fileKey=k2025-26i1q0Ga5wwxHKUkRW23xmb62PZgdFUl57v6O`;
const inputKeyword = ref("");
const showPanel = ref(false);
const showClearHistoryConfirm = ref(false);

const currentUser = computed(() => user.value);
const searching = computed(() => Boolean(keyword.value.trim()));
const pageState = computed(() => {
  if (loadingResults.value) return "loading";
  if (searchError.value) return "error";
  if (searching.value && !searchResults.value.records.length) return "empty";
  return "ready";
});
const stateTitle = computed(() => {
  if (searchError.value) return searchError.value;
  if (searching.value) return "暂无相关内容";
  return "";
});
const stateDescription = computed(() => {
  if (searchError.value) return "请稍后重试";
  if (searching.value) return "换个关键词试试";
  return "";
});

const syncFromRoute = async () => {
  const routeKeyword = String(route.query.keyword || "").trim();
  const routeType = String(route.query.type || "quote");

  inputKeyword.value = routeKeyword;
  showPanel.value = !routeKeyword;

  if (routeKeyword) {
    await search({ keyword: routeKeyword, type: routeType, page: 1 });
  }
};

const performSearch = async () => {
  const nextKeyword = inputKeyword.value.trim();
  if (!nextKeyword) return;

  await router.replace({
    path: route.path,
    query: {
      ...route.query,
      keyword: nextKeyword,
      type: currentType.value
    }
  });

  showPanel.value = false;
  await search({ keyword: nextKeyword, type: currentType.value, page: 1 });
};

const searchWithKeyword = async (nextKeyword) => {
  inputKeyword.value = nextKeyword;
  await performSearch();
};

const retrySearch = async () => {
  if (!inputKeyword.value.trim()) return;
  await performSearch();
};

const changeType = async (type) => {
  if (currentType.value === type) return;
  currentType.value = type;
  if (inputKeyword.value.trim()) {
    await performSearch();
  }
};

const loadMoreResults = async () => {
  if (!hasMore.value || loadingMore.value) return;
  await search({
    keyword: keyword.value,
    type: currentType.value,
    page: Number(searchResults.value.current || 1) + 1
  });
};

const handleInput = () => {
  showPanel.value = true;
  requestSuggestions(inputKeyword.value);
};

const clearKeyword = async () => {
  inputKeyword.value = "";
  keyword.value = "";
  showPanel.value = true;
  await router.replace({ path: route.path, query: {} });
};

const confirmClearHistory = async () => {
  await removeAll();
  showClearHistoryConfirm.value = false;
  showToast("已清空搜索历史");
};

const openClearHistoryModal = () => {
  showClearHistoryConfirm.value = true;
};

const goToQuoteDetail = (quoteId) => {
  router.push(`/quotes/${quoteId}`);
};

const goBack = () => {
  router.back();
};

watch(
  () => route.fullPath,
  () => {
    syncFromRoute();
  }
);

onMounted(async () => {
  await loadHistory();
  await syncFromRoute();
});
</script>
