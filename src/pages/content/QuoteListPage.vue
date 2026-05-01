<template>
  <div class="quote-list-page">
    <AppTopNav />

    <ContentFeedTemplate :wide="true">
      <template #sidebar>
        <QuoteFilterPanel
          :search-keyword="tagSearch"
          :tags="availableTags"
          :selected-tags="selectedTags"
          :loading="tagsLoading"
          @update:searchKeyword="tagSearch = $event"
          @toggleTag="toggleTag"
          @clearTags="clearTags"
        />
      </template>

      <template #summary>
        <div class="quote-list-page__summary-shell">
          <DsCard class="quote-list-page__summary-card" density="compact">
            <div class="quote-list-page__summary-head">
              <div class="quote-list-page__summary-copy">
                <p class="quote-list-page__eyebrow">内容广场</p>
                <h1 class="quote-list-page__title">发现值得停留的句子</h1>
                <p class="quote-list-page__description">在更轻的阅读节奏里浏览、点赞、收藏与评论。</p>
              </div>

              <div class="quote-list-page__summary-actions">
                <DsButton
                  v-if="isMobile"
                  :label="selectedTags.length ? `筛选 ${selectedTags.length}` : '筛选标签'"
                  variant="secondary"
                  size="sm"
                  @click="openFilter"
                />
                <DsButton v-else label="刷新列表" variant="ghost" size="sm" @click="retry" />
              </div>
            </div>

            <div class="quote-list-page__summary-meta">
              <DsTag tone="neutral" size="sm">共 {{ total }} 条文案</DsTag>
              <DsTag v-if="selectedTags.length" tone="brand" size="sm">{{ selectedTags.length }} 个筛选生效中</DsTag>
              <span v-if="isRefreshing" class="quote-list-page__refreshing">正在更新内容...</span>
            </div>

            <div v-if="selectedTags.length" class="quote-list-page__selected-tags">
              <button
                v-for="tag in selectedTags"
                :key="`chip-${tag.id}`"
                class="quote-list-page__selected-chip"
                type="button"
                @click="removeTag(tag.id)"
              >
                # {{ tag.name }}
              </button>
              <button class="quote-list-page__clear" type="button" @click="clearTags">清空筛选</button>
            </div>
          </DsCard>
        </div>
      </template>

      <section class="quote-list-page__feed-column">
        <div v-if="showInitialLoading" class="quote-list-page__skeleton-list">
          <DsCard v-for="key in skeletonKeys" :key="key" class="quote-list-page__skeleton-card" density="compact">
            <div class="quote-list-page__skeleton-head">
              <DsSkeleton height="2.625rem" width="2.625rem" />
              <div class="quote-list-page__skeleton-copy">
                <DsSkeleton height="0.875rem" width="7rem" />
                <DsSkeleton height="0.75rem" width="11rem" />
              </div>
            </div>
            <div class="quote-list-page__skeleton-body">
              <DsSkeleton height="1rem" width="92%" />
              <DsSkeleton height="1rem" width="100%" />
              <DsSkeleton height="1rem" width="84%" />
            </div>
            <div class="quote-list-page__skeleton-actions">
              <DsSkeleton height="2.25rem" width="4.5rem" />
              <DsSkeleton height="2.25rem" width="4.5rem" />
              <DsSkeleton height="2.25rem" width="4.5rem" />
            </div>
          </DsCard>
        </div>

        <DsCard v-else-if="showErrorState" class="quote-list-page__state-card" density="compact">
          <div class="quote-list-page__state-copy">
            <p class="quote-list-page__state-eyebrow">加载失败</p>
            <h2 class="quote-list-page__state-title">{{ stateTitle || "文案列表暂时不可用" }}</h2>
            <p class="quote-list-page__state-description">{{ stateDescription || "请稍后重试" }}</p>
          </div>
          <div class="quote-list-page__state-actions">
            <DsButton label="重新加载" size="sm" @click="retry" />
          </div>
        </DsCard>

        <DsCard v-else-if="showEmptyState" class="quote-list-page__state-card" density="compact">
          <div class="quote-list-page__state-copy">
            <p class="quote-list-page__state-eyebrow">暂无结果</p>
            <h2 class="quote-list-page__state-title">{{ emptyTitle }}</h2>
            <p class="quote-list-page__state-description">{{ emptyDescription }}</p>
          </div>
          <div class="quote-list-page__state-actions">
            <DsButton
              :label="selectedTags.length ? '清空筛选' : '刷新列表'"
              size="sm"
              @click="selectedTags.length ? clearTags() : retry()"
            />
          </div>
        </DsCard>

        <div v-else class="quote-list-page__feed">
          <QuoteCard
            v-for="quote in records"
            :key="quote.id"
            :quote="quote"
            :current-user-id="currentUserId"
            :follow-loading="Boolean(followLoading[String(quote.createdId)])"
            :like-loading="Boolean(likeLoading[String(quote.id)])"
            :favorite-loading="Boolean(folderLoading && String(activeQuoteId) === String(quote.id))"
            show-comment
            @openDetail="openQuoteDetail(quote.id)"
            @openTopic="openTopic"
            @like="toggleLike(quote)"
            @favorite="handleFavorite(quote)"
            @comment="openQuoteDetail(quote.id)"
            @follow="toggleFollow(quote)"
          />

          <div class="quote-list-page__load-state">
            <p v-if="loadingMore">正在加载更多内容...</p>
            <p v-else-if="hasMore">继续下滑，发现更多文案</p>
            <p v-else>已经看到最后一条了</p>
          </div>
        </div>
      </section>
    </ContentFeedTemplate>

    <AppBottomNav v-if="isMobile" class="fixed bottom-0 left-0 right-0 z-40" />

    <DsModal :open="filterOpen" title="标签筛选" @close="closeFilter">
      <QuoteFilterPanel
        closable
        :search-keyword="tagSearch"
        :tags="availableTags"
        :selected-tags="selectedTags"
        :loading="tagsLoading"
        @close="closeFilter"
        @update:searchKeyword="tagSearch = $event"
        @toggleTag="toggleTag"
        @clearTags="clearTags"
      />
    </DsModal>

    <FavoriteFolderPanel
      ref="favoriteRef"
      :open="showFavoritePanel"
      :folders="favoriteFolders"
      :selected-folder-id="selectedFolderId"
      @close="closeFavoritePanel"
      @selectFolder="handleFavoriteSelection"
      @createFolder="handleFavoriteFolderCreateFromPanel"
      @goToFavorites="goToFavorites"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { DsButton, DsCard, DsModal, DsSkeleton, DsTag } from "@/design-system";
import QuoteCard from "@/entities/quote/ui/QuoteCard.vue";
import QuoteFilterPanel from "@/features/quote-filter/ui/QuoteFilterPanel.vue";
import { useQuoteFeedState } from "@/features/quote-feed/useQuoteFeedState";
import { useResponsiveDevice } from "@/shared/lib/device";
import FavoriteFolderPanel from "@/widgets/favorite/FavoriteFolderPanel.vue";
import ContentFeedTemplate from "@/widgets/layout/ContentFeedTemplate.vue";
import AppBottomNav from "@/widgets/navigation/AppBottomNav.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";

defineOptions({
  name: "QuoteListPage"
});

const skeletonKeys = [1, 2, 3, 4];
const router = useRouter();
const { isMobile } = useResponsiveDevice();
const favoriteRef = ref<any>(null);
const {
  records,
  total,
  loadingMore,
  hasMore,
  pageState,
  stateTitle,
  stateDescription,
  filterOpen,
  tagSearch,
  tagsLoading,
  availableTags,
  selectedTags,
  currentUserId,
  activeQuoteId,
  likeLoading,
  followLoading,
  favoriteFolders,
  selectedFolderId,
  folderLoading,
  showFavoritePanel,
  retry,
  openFilter,
  closeFilter,
  toggleTag,
  removeTag,
  clearTags,
  toggleLike,
  toggleFollow,
  handleFavorite,
  handleFavoriteSelection,
  handleFavoriteFolderCreate,
  goToFavorites,
  closeFavoritePanel
} = useQuoteFeedState();

const showInitialLoading = computed(() => pageState.value === "loading" && !records.value.length);
const showErrorState = computed(() => pageState.value === "error" && !records.value.length);
const showEmptyState = computed(() => pageState.value === "empty");
const isRefreshing = computed(() => pageState.value === "loading" && records.value.length > 0);
const emptyTitle = computed(() => (selectedTags.value.length ? "没有匹配的文案" : "这里还没有公开文案"));
const emptyDescription = computed(() =>
  selectedTags.value.length
    ? "试试减少筛选标签，或者清空后继续浏览。"
    : "稍后再来看看，也可以先从其他专题开始阅读。"
);

const openQuoteDetail = (quoteId: number | string) => {
  if (isMobile.value) {
    router.push(`/quotes/${quoteId}`);
    return;
  }

  const target = router.resolve({
    name: "QuoteDetail",
    params: { id: quoteId }
  });

  window.open(target.href, "_blank", "noopener");
};

const openTopic = (topicId: number | string) => {
  router.push(`/topic/detail/${topicId}`);
};

const handleFavoriteFolderCreateFromPanel = async (folderName: string) => {
  await handleFavoriteFolderCreate(folderName, favoriteRef);
};
</script>

<style scoped>
.quote-list-page {
  min-height: 100vh;
  position: relative;
  background: var(--ds-feed-page-background);
}

.quote-list-page::before,
.quote-list-page::after {
  content: "";
  position: fixed;
  inset: auto;
  width: 26rem;
  height: 26rem;
  border-radius: 999px;
  pointer-events: none;
  filter: blur(56px);
  opacity: 0.42;
  z-index: -1;
}

.quote-list-page::before {
  top: 5rem;
  left: -10rem;
  background: rgba(23, 104, 255, 0.14);
}

.quote-list-page::after {
  top: 10rem;
  right: -12rem;
  background: rgba(15, 23, 42, 0.08);
}

.quote-list-page__summary-shell,
.quote-list-page__feed-column {
  width: min(100%, var(--ds-feed-main-width));
  margin: 0 auto;
}

/* 
 * 注意：右侧筛选区域的固定定位由 ContentFeedTemplate 组件的 .content-feed-template__sidebar 实现
 * 它使用了 position: sticky 和 top: calc(var(--ds-top-nav-height) + 1rem)
 * 在桌面端（≥1024px）会自动生效，移动端则通过模态框展示
 *
 * 粘性定位修复措施：
 * - ContentFeedTemplate.vue: sticky 定位、z-index、max-height、align-items: start、min-height: 100%
 * - ContentLandingTemplate.vue: overflow: visible、align-items: start、min-height: 100%
 * - ContentShell.vue: overflow: visible、display: block、min-height: 100%
 * - QuoteFilterPanel.vue: 背景色、阴影、毛玻璃效果、悬停效果、transition
 */

.quote-list-page__summary-card,
.quote-list-page__state-card,
.quote-list-page__skeleton-card {
  border-radius: var(--ds-radius-2xl);
  border-color: var(--ds-feed-border);
  background: var(--ds-feed-surface-strong);
  box-shadow: var(--ds-feed-shadow);
}

.quote-list-page__summary-card {
  background: transparent;
  border-color: transparent;
  box-shadow: none;
}

:deep(.quote-list-page__summary-card .ds-card__body) {
  padding: 0;
}

.quote-list-page__summary-head,
.quote-list-page__summary-actions,
.quote-list-page__summary-meta,
.quote-list-page__selected-tags,
.quote-list-page__state-actions,
.quote-list-page__skeleton-head,
.quote-list-page__skeleton-actions {
  display: flex;
  align-items: center;
}

.quote-list-page__summary-head {
  justify-content: space-between;
  gap: 1.5rem;
}

.quote-list-page__summary-copy {
  display: grid;
  gap: 0.625rem;
  max-width: 38rem;
}

.quote-list-page__eyebrow,
.quote-list-page__state-eyebrow {
  margin: 0;
  color: var(--ds-color-brand-primary);
  font-size: 0.72rem;
  font-weight: var(--ds-font-weight-semibold);
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.quote-list-page__title,
.quote-list-page__state-title {
  margin: 0;
  color: var(--ds-color-text-primary);
  letter-spacing: -0.02em;
}

.quote-list-page__title {
  font-size: clamp(1.8rem, 2vw + 0.4rem, 2.5rem);
  line-height: 1.06;
}

.quote-list-page__description,
.quote-list-page__state-description {
  margin: 0;
  color: var(--ds-color-text-secondary);
  font-size: 0.92rem;
  line-height: 1.75;
}

.quote-list-page__summary-actions,
.quote-list-page__summary-meta,
.quote-list-page__selected-tags,
.quote-list-page__state-actions,
.quote-list-page__skeleton-actions {
  flex-wrap: wrap;
  gap: 0.625rem;
}

.quote-list-page__summary-meta {
  margin-top: 0.125rem;
}

.quote-list-page__refreshing {
  color: var(--ds-color-text-muted);
  font-size: 0.78rem;
}

.quote-list-page__selected-tags {
  overflow-x: auto;
  padding-bottom: 0.125rem;
}

.quote-list-page__selected-chip {
  flex-shrink: 0;
  min-height: 1.875rem;
  padding: 0 0.75rem;
  border: 1px solid color-mix(in srgb, var(--ds-color-brand-primary) 16%, white);
  border-radius: 999px;
  background: color-mix(in srgb, var(--ds-color-brand-primary) 8%, white);
  color: var(--ds-color-brand-primary);
  cursor: pointer;
  font-size: 0.78rem;
}

.quote-list-page__clear {
  flex-shrink: 0;
  border: none;
  background: transparent;
  color: var(--ds-color-brand-primary);
  cursor: pointer;
  font-size: 0.78rem;
  font-weight: var(--ds-font-weight-semibold);
}

.quote-list-page__feed-column {
  display: grid;
  gap: 1.25rem;
  padding-bottom: calc(4rem + env(safe-area-inset-bottom, 0px) + var(--ds-space-6));
}

.quote-list-page__skeleton-list,
.quote-list-page__feed {
  display: grid;
  gap: 1.25rem;
}

.quote-list-page__skeleton-head {
  gap: 0.75rem;
}

.quote-list-page__skeleton-copy {
  display: grid;
  gap: 0.375rem;
  flex: 1;
}

.quote-list-page__skeleton-body {
  display: grid;
  gap: 0.625rem;
  padding-left: 0.125rem;
}

.quote-list-page__state-card {
  display: grid;
  gap: 1rem;
  box-shadow: var(--ds-feed-shadow);
}

.quote-list-page__load-state {
  display: flex;
  justify-content: center;
  padding: 0.75rem 0 1rem;
}

.quote-list-page__load-state p {
  margin: 0;
  color: var(--ds-color-text-muted);
  font-size: 0.78rem;
}

@media (max-width: 1023px) {
  .quote-list-page__summary-shell,
  .quote-list-page__feed-column {
    width: 100%;
  }
}

@media (max-width: 767px) {
  .quote-list-page::before,
  .quote-list-page::after {
    width: 18rem;
    height: 18rem;
    filter: blur(44px);
  }

  .quote-list-page__summary-head {
    align-items: flex-start;
    flex-direction: column;
  }

  .quote-list-page__summary-actions {
    width: 100%;
  }

  .quote-list-page__summary-card,
  .quote-list-page__state-card,
  .quote-list-page__skeleton-card {
    border-radius: var(--ds-radius-2xl);
    box-shadow: var(--ds-feed-shadow);
  }

  .quote-list-page__title {
    font-size: 1.6rem;
  }

  .quote-list-page__description {
    font-size: 0.88rem;
  }
}
</style>
