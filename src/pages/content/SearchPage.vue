<template>
  <div class="search-page">
    <AppTopNav v-if="!isMobile" class="sticky top-0 z-30" />

    <header v-else class="search-page__mobile-header">
      <div class="search-page__mobile-header-row">
        <button class="search-page__back" type="button" @click="goBack">
          <i class="iconfont icon-fanhui1"></i>
        </button>
        <div class="search-page__mobile-title">搜索</div>
      </div>
    </header>

    <SearchResultTemplate
      :wide="true"
      :page-state="pageState"
      :state-title="stateTitle"
      :state-description="stateDescription"
    >
      <template #hero>
        <div class="search-page__hero-shell" :class="{ 'search-page__hero-shell--mobile': isMobile }">
          <DsCard class="search-page__hero" variant="content">
            <div class="search-page__hero-copy">
              <p class="search-page__eyebrow">SEARCH RESULT</p>
              <h1 class="search-page__title">在内容库里检索值得停留的句子</h1>
              <p class="search-page__description">
                使用统一的阅读型搜索结果模式，在单一节奏里继续浏览、筛选和打开详情。
              </p>
            </div>

            <div class="search-page__field-row">
              <DsSearchField
                :model-value="inputKeyword"
                placeholder="请输入搜索内容"
                size="lg"
                clearable
                leading-icon="⌕"
                action-text=""
                @update:model-value="inputKeyword = $event"
                @search="performSearch"
                @clear="clearKeyword"
              >
                <template #suffix>
                  <DsButton label="搜索" size="sm" :busy="loadingResults" @click="performSearch" />
                </template>
              </DsSearchField>
            </div>

            <div v-if="searching" class="search-page__summary">
              <div>
                <p class="search-page__eyebrow">RESULT SNAPSHOT</p>
                <h2 class="search-page__summary-title">“{{ keyword }}” 的搜索结果</h2>
                <p class="search-page__summary-description">共找到 {{ searchResults.total }} 条相关内容</p>
              </div>

              <div class="search-page__summary-pills">
                <DsTag tone="neutral" size="sm">第 {{ searchResults.current || 1 }}/{{ Math.max(searchResults.pages || 1, 1) }} 页</DsTag>
                <button
                  class="search-page__type-switch"
                  :class="{ 'search-page__type-switch--active': currentType === 'quote' }"
                  type="button"
                  @click="changeType('quote')"
                >
                  文案
                </button>
              </div>
            </div>
          </DsCard>
        </div>
      </template>

      <div v-if="showPanel && !searching" class="search-page__panel">
        <GlobalSearchPanel
          :show-history="!inputKeyword.trim()"
          :show-suggestions="Boolean(inputKeyword.trim())"
          :loading="suggestionLoading || historyLoading"
          :history="searchHistory"
          :suggestions="suggestions"
          @clear-history="openClearHistoryModal"
          @select-keyword="searchWithKeyword"
        />
      </div>

      <section v-if="searching && pageState === 'ready'" class="search-page__results">
        <article
          v-for="item in searchResults.records"
          :key="item.id"
          class="search-page__result-card"
          @click="goToQuoteDetail(item.id)"
        >
          <div class="search-page__result-row">
            <img
              :src="item.userInfo?.avatarUrl || defaultAvatar"
              alt="用户头像"
              class="search-page__avatar"
            />

            <div class="search-page__result-main">
              <div class="search-page__result-head">
                <div class="search-page__result-meta">
                  <h3 class="search-page__result-name">{{ item.userInfo?.nickname || "未知用户" }}</h3>
                  <p class="search-page__result-time">{{ formatDateTime(item.createdTime) }}</p>
                </div>

                <FollowActionButton
                  v-if="currentUser && currentUser.id !== item.createdId"
                  :following="item.follow"
                  :loading="followLoading[item.createdId]"
                  @click.stop="toggleFollow(item)"
                />
              </div>

              <div v-if="item.content" class="search-page__result-content">
                {{ item.content }}
              </div>

              <div v-if="item.author || item.source" class="search-page__source">
                <span v-if="item.author">作者：{{ item.author }}</span>
                <span v-if="item.author && item.source"> / </span>
                <span v-if="item.source">来源：{{ item.source }}</span>
              </div>

              <div class="search-page__tags">
                <DsTag v-if="item.categoryName" tone="brand" size="sm">{{ item.categoryName }}</DsTag>
                <DsTag
                  v-for="tag in item.tags || []"
                  :key="tag.id"
                  tone="neutral"
                  size="sm"
                >
                  # {{ tag.name }}
                </DsTag>
              </div>
            </div>
          </div>
        </article>

        <div v-if="hasMore && searchResults.records.length" class="search-page__load-more">
          <DsButton
            :label="loadingMore ? '加载中...' : '加载更多'"
            variant="secondary"
            :busy="loadingMore"
            @click="loadMoreResults"
          />
        </div>
      </section>

      <template #stateAction>
        <DsButton label="重新加载" variant="secondary" @click="retrySearch" />
      </template>
    </SearchResultTemplate>

    <AppBottomNav v-if="isMobile" class="fixed bottom-0 left-0 right-0 z-40" />

    <DsModal :open="showClearHistoryConfirm" title="清空搜索历史" @close="showClearHistoryConfirm = false">
      <p class="search-page__modal-copy">确定要清空全部搜索历史吗？</p>
      <template #footer>
        <div class="search-page__modal-actions">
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
import { DsButton, DsCard, DsModal, DsSearchField, DsTag } from "@/design-system";
import SearchResultTemplate from "@/widgets/layout/SearchResultTemplate.vue";
import AppBottomNav from "@/widgets/navigation/AppBottomNav.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import GlobalSearchPanel from "@/widgets/search/GlobalSearchPanel.vue";
import FollowActionButton from "@/widgets/quote/FollowActionButton.vue";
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

watch(inputKeyword, (value) => {
  showPanel.value = true;
  requestSuggestions(value);
});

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

<style scoped>
.search-page {
  min-height: 100vh;
  background: var(--ds-color-bg-app);
}

.search-page__mobile-header {
  position: fixed;
  inset-inline: 0;
  top: 0;
  z-index: var(--ds-z-nav);
  border-bottom: 1px solid color-mix(in srgb, var(--ds-color-border-default) 82%, white);
  background: color-mix(in srgb, var(--ds-color-bg-surface) 94%, white);
  backdrop-filter: blur(14px);
}

.search-page__mobile-header-row {
  display: grid;
  grid-template-columns: 2.5rem 1fr;
  align-items: center;
  gap: var(--ds-space-3);
  min-height: 3.75rem;
  padding-inline: var(--ds-layout-gutter-mobile);
}

.search-page__back {
  width: 2.5rem;
  height: 2.5rem;
  border: 1px solid color-mix(in srgb, var(--ds-color-border-default) 88%, white);
  border-radius: var(--ds-radius-pill);
  background: var(--ds-color-bg-surface);
  color: var(--ds-color-text-primary);
}

.search-page__mobile-title,
.search-page__title,
.search-page__summary-title,
.search-page__result-name {
  margin: 0;
  color: var(--ds-color-text-primary);
}

.search-page__hero-shell--mobile,
.search-page__results {
  padding-top: 4.75rem;
}

.search-page__hero,
.search-page__hero-copy,
.search-page__summary,
.search-page__results {
  display: grid;
  gap: var(--ds-space-4);
}

.search-page__eyebrow {
  margin: 0;
  font-size: var(--ds-font-size-xs);
  letter-spacing: var(--ds-letter-spacing-eyebrow);
  text-transform: uppercase;
  color: var(--ds-color-text-muted);
}

.search-page__title {
  font-size: clamp(1.9rem, 2.4vw, 2.5rem);
  line-height: 1.1;
}

.search-page__description,
.search-page__summary-description,
.search-page__result-time,
.search-page__source,
.search-page__modal-copy {
  margin: 0;
  color: var(--ds-color-text-secondary);
  line-height: var(--ds-line-height-lg);
}

.search-page__field-row {
  display: grid;
}

.search-page__summary-pills,
.search-page__tags,
.search-page__modal-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-2);
}

.search-page__type-switch {
  min-height: 2rem;
  padding: 0 var(--ds-space-3);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-pill);
  background: var(--ds-color-bg-surface);
  color: var(--ds-color-text-secondary);
}

.search-page__type-switch--active {
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 28%, white);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 8%, white);
  color: var(--ds-color-brand-primary);
}

.search-page__panel,
.search-page__result-card {
  border: 1px solid color-mix(in srgb, var(--ds-color-border-default) 88%, white);
  border-radius: var(--ds-radius-xl);
  background: var(--ds-color-bg-surface);
  box-shadow: var(--ds-shadow-sm);
}

.search-page__result-card {
  padding: var(--ds-space-5);
  cursor: pointer;
}

.search-page__result-row,
.search-page__result-head {
  display: grid;
  gap: var(--ds-space-3);
}

.search-page__avatar {
  width: 3rem;
  height: 3rem;
  border-radius: 999px;
  object-fit: cover;
}

.search-page__result-main,
.search-page__result-meta {
  display: grid;
  gap: var(--ds-space-2);
}

.search-page__result-content {
  color: var(--ds-color-text-primary);
  line-height: 1.8;
  white-space: pre-wrap;
}

.search-page__load-more {
  display: flex;
  justify-content: center;
  padding-block: var(--ds-space-4);
}

@media (min-width: 768px) {
  .search-page__summary {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: end;
  }

  .search-page__result-row {
    grid-template-columns: auto minmax(0, 1fr);
  }

  .search-page__result-head {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: start;
  }
}
</style>
