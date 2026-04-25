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
      <main class="search-page__main" :class="{ 'search-page__main--mobile': isMobile }">
        <div class="search-page__container">
          <DsCard class="search-page__hero">
            <div class="search-page__hero-shell">
              <div class="search-page__hero-copy">
                <p class="search-page__eyebrow">Search Result</p>
                <h1 class="search-page__title">在内容库里检索值得停留的句子</h1>
                <p class="search-page__description">
                  使用统一的阅读型搜索结果模式，在单一节奏里继续浏览、筛选和打开详情。
                </p>
              </div>

              <div class="search-page__field-row">
                <div class="search-page__field">
                  <i class="iconfont icon-sousuo search-page__field-icon"></i>
                  <input
                    v-model="inputKeyword"
                    type="text"
                    placeholder="请输入搜索内容"
                    class="search-page__input"
                    @focus="showPanel = true"
                    @input="handleInput"
                    @keydown.enter="performSearch"
                  />
                  <button
                    v-if="inputKeyword"
                    class="search-page__clear"
                    type="button"
                    @click="clearKeyword"
                  >
                    <i class="iconfont icon-guanbi"></i>
                  </button>
                </div>

                <DsButton
                  label="搜索"
                  size="sm"
                  :busy="loadingResults"
                  @click="performSearch"
                />
              </div>

              <div v-if="searching" class="search-page__summary">
                <div>
                  <p class="search-page__eyebrow search-page__eyebrow--summary">Result Snapshot</p>
                  <h2 class="search-page__summary-title">“{{ keyword }}” 的搜索结果</h2>
                  <p class="search-page__summary-description">
                    共找到 {{ searchResults.total }} 条相关内容
                  </p>
                </div>

                <div class="search-page__summary-pills">
                  <span class="search-page__summary-pill">
                    第 {{ searchResults.current || 1 }}/{{ Math.max(searchResults.pages || 1, 1) }} 页
                  </span>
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
            </div>
          </DsCard>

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
                      <h3 class="search-page__result-name">
                        {{ item.userInfo?.nickname || "未知用户" }}
                      </h3>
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
                    <span v-if="item.author && item.source"> · </span>
                    <span v-if="item.source">来源：{{ item.source }}</span>
                  </div>

                  <div class="search-page__tags">
                    <DsTag
                      v-if="item.categoryName"
                      tone="brand"
                      size="sm"
                    >
                      {{ item.categoryName }}
                    </DsTag>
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
        </div>
      </main>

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
import { DsButton, DsCard, DsModal, DsTag } from "@/design-system";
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
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--ds-color-bg-surface) 96%, white) 0%,
      color-mix(in srgb, var(--ds-color-bg-surface) 90%, var(--ds-color-bg-app)) 100%
    );
  backdrop-filter: blur(14px);
}

.search-page__mobile-header-row {
  display: flex;
  align-items: center;
  gap: var(--ds-space-3);
  min-height: 3.5rem;
  padding-inline: var(--ds-layout-gutter-mobile);
}

.search-page__back {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border: 1px solid color-mix(in srgb, var(--ds-color-border-default) 84%, white);
  border-radius: 999px;
  background: color-mix(in srgb, var(--ds-color-bg-surface) 92%, white);
  color: var(--ds-color-text-primary);
}

.search-page__mobile-title {
  font-size: var(--ds-font-size-md);
  font-weight: var(--ds-font-weight-semibold);
  color: var(--ds-color-text-primary);
}

.search-page__main {
  padding-top: var(--ds-space-6);
}

.search-page__main--mobile {
  padding-top: 4.75rem;
  padding-bottom: 6.5rem;
}

.search-page__container {
  width: min(100%, var(--ds-layout-container-content));
  margin: 0 auto;
  display: grid;
  gap: var(--ds-space-5);
}

.search-page__hero {
  overflow: hidden;
  background:
    radial-gradient(circle at top right, color-mix(in srgb, var(--ds-color-brand-secondary) 18%, transparent), transparent 30%),
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--ds-color-bg-surface) 94%, white) 0%,
      color-mix(in srgb, var(--ds-color-bg-muted) 64%, white) 100%
    );
}

.search-page__hero-shell {
  display: grid;
  gap: var(--ds-space-5);
}

.search-page__hero-copy {
  display: grid;
  gap: var(--ds-space-2);
}

.search-page__eyebrow {
  margin: 0;
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-xs);
  letter-spacing: var(--ds-letter-spacing-eyebrow);
  text-transform: uppercase;
}

.search-page__eyebrow--summary {
  color: color-mix(in srgb, var(--ds-color-brand-primary) 72%, var(--ds-color-text-muted));
}

.search-page__title,
.search-page__summary-title {
  margin: 0;
  color: var(--ds-color-text-primary);
  letter-spacing: var(--ds-letter-spacing-tight);
}

.search-page__title {
  font-family: var(--ds-font-family-display);
  font-size: clamp(1.75rem, 4vw, 2.5rem);
  font-weight: var(--ds-font-weight-bold);
  line-height: 1.2;
}

.search-page__summary-title {
  font-size: var(--ds-font-size-xl);
  font-weight: var(--ds-font-weight-semibold);
}

.search-page__description,
.search-page__summary-description,
.search-page__modal-copy {
  margin: 0;
  color: var(--ds-color-text-secondary);
  font-size: var(--ds-font-size-sm);
  line-height: var(--ds-line-height-lg);
}

.search-page__field-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ds-space-3);
}

.search-page__field {
  position: relative;
  flex: 1 1 18rem;
}

.search-page__field-icon {
  position: absolute;
  left: var(--ds-space-4);
  top: 50%;
  transform: translateY(-50%);
  color: var(--ds-color-text-muted);
}

.search-page__input {
  width: 100%;
  min-height: 3rem;
  padding: 0 3.25rem 0 2.75rem;
  border: 1px solid color-mix(in srgb, var(--ds-color-border-default) 88%, white);
  border-radius: var(--ds-radius-pill);
  background: color-mix(in srgb, var(--ds-color-bg-surface) 94%, white);
  color: var(--ds-color-text-primary);
  font-size: var(--ds-font-size-md);
  transition:
    border-color var(--ds-motion-fast) var(--ds-ease-standard),
    box-shadow var(--ds-motion-fast) var(--ds-ease-standard),
    background-color var(--ds-motion-fast) var(--ds-ease-standard);
}

.search-page__input::placeholder {
  color: var(--ds-color-text-muted);
}

.search-page__input:focus {
  outline: none;
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 62%, white);
  background: var(--ds-color-bg-surface);
  box-shadow: 0 0 0 4px var(--ds-color-focus-ring);
}

.search-page__clear {
  position: absolute;
  right: var(--ds-space-3);
  top: 50%;
  border: none;
  background: transparent;
  color: var(--ds-color-text-muted);
  transform: translateY(-50%);
}

.search-page__summary {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--ds-space-4);
  padding-top: var(--ds-space-4);
  border-top: 1px solid color-mix(in srgb, var(--ds-color-border-default) 72%, white);
}

.search-page__summary-pills {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ds-space-2);
}

.search-page__summary-pill,
.search-page__type-switch {
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  padding: 0 var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  font-size: var(--ds-font-size-sm);
}

.search-page__summary-pill {
  background: color-mix(in srgb, var(--ds-color-bg-muted) 92%, white);
  color: var(--ds-color-text-secondary);
}

.search-page__type-switch {
  border: 1px solid color-mix(in srgb, var(--ds-color-brand-primary) 14%, transparent);
  background: transparent;
  color: var(--ds-color-text-secondary);
}

.search-page__type-switch--active {
  background: color-mix(in srgb, var(--ds-color-brand-primary) 8%, white);
  color: var(--ds-color-brand-primary);
}

.search-page__panel {
  overflow: hidden;
  border-radius: var(--ds-radius-xl);
  box-shadow: var(--ds-shadow-sm);
}

.search-page__results {
  display: grid;
  gap: var(--ds-space-4);
}

.search-page__result-card {
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--ds-color-border-default) 82%, white);
  border-radius: var(--ds-radius-2xl);
  background: var(--ds-color-bg-surface);
  box-shadow: var(--ds-shadow-sm);
  transition:
    transform var(--ds-motion-fast) var(--ds-ease-standard),
    box-shadow var(--ds-motion-fast) var(--ds-ease-standard),
    border-color var(--ds-motion-fast) var(--ds-ease-standard);
  cursor: pointer;
}

.search-page__result-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--ds-shadow-md);
  border-color: color-mix(in srgb, var(--ds-color-border-strong) 70%, white);
}

.search-page__result-row {
  display: flex;
  align-items: flex-start;
  gap: var(--ds-space-4);
  padding: var(--ds-space-4);
}

.search-page__avatar {
  width: 3rem;
  height: 3rem;
  border-radius: 999px;
  object-fit: cover;
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--ds-color-bg-app) 72%, white);
}

.search-page__result-main {
  min-width: 0;
  flex: 1;
}

.search-page__result-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--ds-space-4);
}

.search-page__result-meta {
  min-width: 0;
}

.search-page__result-name {
  margin: 0;
  color: var(--ds-color-text-primary);
  font-size: clamp(var(--ds-font-size-md), 1.6vw, var(--ds-font-size-lg));
  font-weight: var(--ds-font-weight-semibold);
}

.search-page__result-time {
  margin: var(--ds-space-1) 0 0;
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}

.search-page__result-content {
  margin-top: var(--ds-space-4);
  color: var(--ds-color-text-primary);
  font-family: var(--ds-font-family-display);
  font-size: clamp(1rem, 1.6vw, 1.15rem);
  line-height: 1.9;
  white-space: pre-line;
}

.search-page__source {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--ds-space-1);
  margin-top: var(--ds-space-4);
  padding: 0.55rem var(--ds-space-4);
  border-radius: var(--ds-radius-pill);
  background: color-mix(in srgb, var(--ds-color-bg-muted) 84%, white);
  color: var(--ds-color-text-secondary);
  font-size: var(--ds-font-size-sm);
}

.search-page__tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-2);
  margin-top: var(--ds-space-4);
}

.search-page__load-more,
.search-page__modal-actions {
  display: flex;
  justify-content: center;
  gap: var(--ds-space-3);
}

.search-page__modal-actions {
  width: 100%;
  justify-content: flex-end;
}

@media (max-width: 767px) {
  .search-page__result-row {
    padding: var(--ds-space-4);
  }

  .search-page__result-head,
  .search-page__summary {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
