<template>
  <div class="quote-recommend-page">
    <AppTopNav />

    <ContentFeedTemplate :wide="true">
      <template #summary>
        <div class="quote-recommend-page__summary-shell">
          <DsCard class="quote-recommend-page__hero" variant="content">
            <div class="quote-recommend-page__hero-grid">
              <div class="quote-recommend-page__hero-copy">
                <p class="quote-recommend-page__eyebrow">个性推荐</p>
                <h1 class="quote-recommend-page__hero-title">为你精选值得停留的句子</h1>
                <p class="quote-recommend-page__hero-description">
                  基于当前账号与本次会话，为你持续刷新更贴近阅读兴趣的内容。
                </p>

                <div class="quote-recommend-page__hero-actions">
                  <DsButton
                    label="刷新推荐"
                    variant="primary"
                    size="sm"
                    :busy="showRefreshBusy"
                    @click="refreshFeed"
                  />
                  <span v-if="refreshedAt" class="quote-recommend-page__hero-tip">
                    最近刷新：{{ formatDateTime(refreshedAt) }}
                  </span>
                </div>
              </div>

              <div class="quote-recommend-page__metrics">
                <DsMetricCard label="已载入" :value="records.length" meta="当前推荐流已展示的内容数量" />
                <DsMetricCard
                  label="最近刷新"
                  :value="refreshedAt ? formatDateTime(refreshedAt) : '刚刚建立'"
                  meta="刷新推荐后会持续更新内容"
                />
                <DsMetricCard
                  label="推荐会话"
                  :value="sessionId ? '已建立' : '待初始化'"
                  :meta="sessionId ? `会话 ID：${sessionId}` : '首次请求后将自动创建新的推荐会话。'"
                />
              </div>
            </div>
          </DsCard>

          <div class="quote-recommend-page__info-grid">
            <DsCard class="quote-recommend-page__info-card" variant="content">
              <template #header>
                <h2 class="quote-recommend-page__info-title">推荐说明</h2>
              </template>
              <p class="quote-recommend-page__info-copy">
                推荐内容会保留阅读结果，不展示原始排序信号。
              </p>
            </DsCard>

            <DsCard class="quote-recommend-page__info-card" variant="content">
              <template #header>
                <h2 class="quote-recommend-page__info-title">当前会话</h2>
              </template>
              <p class="quote-recommend-page__info-copy">
                {{ sessionId ? `会话 ID：${sessionId}` : "首次请求后将自动创建新的推荐会话。" }}
              </p>
            </DsCard>
          </div>
        </div>
      </template>

      <section class="quote-recommend-page__feed-column">
        <div v-if="showInitialLoading" class="quote-recommend-page__skeleton-list">
          <DsCard v-for="key in skeletonKeys" :key="key" class="quote-recommend-page__skeleton-card" density="compact">
            <div class="quote-recommend-page__skeleton-head">
              <DsSkeleton height="1rem" width="6rem" />
              <DsSkeleton height="1rem" width="10rem" />
            </div>
            <div class="quote-recommend-page__skeleton-body">
              <DsSkeleton height="1rem" width="88%" />
              <DsSkeleton height="1rem" width="100%" />
              <DsSkeleton height="1rem" width="72%" />
            </div>
            <div class="quote-recommend-page__skeleton-meta">
              <DsSkeleton height="2.25rem" width="100%" />
            </div>
          </DsCard>
        </div>

        <DsCard v-else-if="showErrorState" class="quote-recommend-page__state-card" density="compact">
          <div class="quote-recommend-page__state-copy">
            <p class="quote-recommend-page__state-eyebrow">推荐加载失败</p>
            <h2 class="quote-recommend-page__state-title">{{ stateTitle }}</h2>
            <p class="quote-recommend-page__state-description">{{ stateDescription }}</p>
          </div>
          <div class="quote-recommend-page__state-actions">
            <DsButton label="重新加载" size="sm" @click="retry" />
          </div>
        </DsCard>

        <DsCard v-else-if="showEmptyState" class="quote-recommend-page__state-card" density="compact">
          <div class="quote-recommend-page__state-copy">
            <p class="quote-recommend-page__state-eyebrow">暂时没有推荐</p>
            <h2 class="quote-recommend-page__state-title">{{ stateTitle }}</h2>
            <p class="quote-recommend-page__state-description">{{ stateDescription }}</p>
          </div>
          <div class="quote-recommend-page__state-actions">
            <DsButton label="刷新推荐" size="sm" @click="retry" />
          </div>
        </DsCard>

        <div v-else class="quote-recommend-page__feed">
          <QuoteCard
            v-for="quote in records"
            :key="quote.id"
            :quote="quote"
            :current-user-id="currentUserId"
            :follow-loading="Boolean(followLoading[String(quote.createdId)])"
            :like-loading="Boolean(likeLoading[String(quote.id)])"
            :favorite-loading="Boolean(folderLoading && String(activeQuoteId) === String(quote.id))"
            @openDetail="openQuoteDetail(quote.id)"
            @openTopic="openTopic"
            @like="toggleLike(quote)"
            @favorite="handleFavorite(quote)"
            @follow="toggleFollow(quote)"
          />

          <div class="quote-recommend-page__load-state">
            <p v-if="loadingMore">正在加载更多推荐...</p>
            <p v-else-if="hasMore">继续下滑，获取更多内容</p>
            <p v-else>已经看到全部推荐</p>
          </div>
        </div>
      </section>
    </ContentFeedTemplate>

    <AppBottomNav v-if="isMobile" class="fixed bottom-0 left-0 right-0 z-40" />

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
import { DsButton, DsCard, DsMetricCard, DsSkeleton } from "@/design-system";
import QuoteCard from "@/entities/quote/ui/QuoteCard.vue";
import { useRecommendFeedState } from "@/features/recommend-feed/useRecommendFeedState";
import { useResponsiveDevice } from "@/shared/lib/device";
import { formatDateTime } from "@/shared/lib/time";
import FavoriteFolderPanel from "@/widgets/favorite/FavoriteFolderPanel.vue";
import ContentFeedTemplate from "@/widgets/layout/ContentFeedTemplate.vue";
import AppBottomNav from "@/widgets/navigation/AppBottomNav.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";

defineOptions({
  name: "QuoteRecommendPage"
});

const skeletonKeys = [1, 2, 3];
const router = useRouter();
const favoriteRef = ref<any>(null);
const { isMobile } = useResponsiveDevice();
const {
  records,
  loadingMore,
  hasMore,
  refreshedAt,
  sessionId,
  pageState,
  stateTitle,
  stateDescription,
  currentUserId,
  activeQuoteId,
  likeLoading,
  followLoading,
  favoriteFolders,
  selectedFolderId,
  folderLoading,
  showFavoritePanel,
  refreshFeed,
  retry,
  toggleLike,
  toggleFollow,
  handleFavorite,
  handleFavoriteSelection,
  handleFavoriteFolderCreate,
  goToFavorites,
  closeFavoritePanel
} = useRecommendFeedState();

const showInitialLoading = computed(() => pageState.value === "loading" && !records.value.length);
const showRefreshBusy = computed(() => pageState.value === "loading" && records.value.length > 0);
const showErrorState = computed(() => pageState.value === "error" && !records.value.length);
const showEmptyState = computed(() => pageState.value === "empty");

const openQuoteDetail = (quoteId: number | string) => {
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
.quote-recommend-page {
  min-height: 100vh;
  position: relative;
  background: var(--ds-feed-page-background);
}

.quote-recommend-page::before,
.quote-recommend-page::after {
  content: "";
  position: fixed;
  inset: auto;
  width: 28rem;
  height: 28rem;
  border-radius: 999px;
  pointer-events: none;
  filter: blur(64px);
  opacity: 0.46;
  z-index: -1;
}

.quote-recommend-page::before {
  top: 4rem;
  left: -12rem;
  background: rgba(23, 104, 255, 0.16);
}

.quote-recommend-page::after {
  top: 8rem;
  right: -14rem;
  background: rgba(47, 84, 235, 0.1);
}

.quote-recommend-page__summary-shell,
.quote-recommend-page__feed-column {
  width: min(100%, var(--ds-feed-main-width));
  margin: 0 auto;
}

.quote-recommend-page__summary-shell,
.quote-recommend-page__feed-column,
.quote-recommend-page__hero-copy,
.quote-recommend-page__metrics,
.quote-recommend-page__feed,
.quote-recommend-page__state-copy,
.quote-recommend-page__skeleton-list,
.quote-recommend-page__skeleton-body {
  display: grid;
  gap: 1.25rem;
}

.quote-recommend-page__hero,
.quote-recommend-page__info-card,
.quote-recommend-page__state-card,
.quote-recommend-page__skeleton-card {
  border-radius: var(--ds-radius-2xl);
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 10%, var(--ds-feed-border));
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(248, 251, 255, 0.94) 100%);
  box-shadow:
    0 24px 56px rgba(15, 23, 42, 0.08),
    0 6px 18px rgba(23, 104, 255, 0.06);
}

.quote-recommend-page__hero {
  position: relative;
  overflow: hidden;
  padding: clamp(1.5rem, 3vw, 2.25rem);
}

.quote-recommend-page__hero::after {
  content: "";
  position: absolute;
  inset: auto -4rem -6rem auto;
  width: 18rem;
  height: 18rem;
  border-radius: 999px;
  background: radial-gradient(circle, rgba(23, 104, 255, 0.2) 0%, rgba(23, 104, 255, 0) 70%);
  pointer-events: none;
}

.quote-recommend-page__hero-grid,
.quote-recommend-page__info-grid {
  display: grid;
  gap: 1rem;
}

.quote-recommend-page__hero-copy,
.quote-recommend-page__metrics,
.quote-recommend-page__info-card,
.quote-recommend-page__state-card,
.quote-recommend-page__skeleton-card {
  position: relative;
  z-index: 1;
}

.quote-recommend-page__eyebrow,
.quote-recommend-page__state-eyebrow {
  margin: 0;
  color: var(--ds-color-brand-primary);
  font-size: 0.72rem;
  font-weight: var(--ds-font-weight-semibold);
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.quote-recommend-page__hero-title,
.quote-recommend-page__state-title {
  margin: 0;
  color: var(--ds-color-text-primary);
  letter-spacing: -0.03em;
}

.quote-recommend-page__hero-title {
  font-size: clamp(2rem, 3vw, 2.85rem);
  line-height: 1.02;
  max-width: 12em;
}

.quote-recommend-page__hero-description,
.quote-recommend-page__info-copy,
.quote-recommend-page__state-description {
  margin: 0;
  color: var(--ds-color-text-secondary);
  line-height: 1.75;
}

.quote-recommend-page__hero-actions,
.quote-recommend-page__state-actions,
.quote-recommend-page__skeleton-head,
.quote-recommend-page__skeleton-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.quote-recommend-page__hero-tip {
  color: var(--ds-color-text-muted);
  font-size: 0.82rem;
}

.quote-recommend-page__info-card :deep(.ds-card__body) {
  display: grid;
  gap: 0.5rem;
}

.quote-recommend-page__info-title {
  margin: 0;
  font-size: 1rem;
  color: var(--ds-color-text-primary);
}

.quote-recommend-page__feed-column {
  padding-bottom: calc(4rem + env(safe-area-inset-bottom, 0px) + var(--ds-space-6));
}

.quote-recommend-page__skeleton-card {
  gap: 1rem;
}

.quote-recommend-page__state-card {
  gap: 1rem;
}

.quote-recommend-page__load-state {
  display: flex;
  justify-content: center;
  padding: 0.75rem 0 1rem;
}

.quote-recommend-page__load-state p {
  margin: 0;
  color: var(--ds-color-text-muted);
  font-size: 0.8rem;
}

:deep(.quote-recommend-page__metrics .ds-card) {
  border-radius: var(--ds-radius-xl);
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 12%, var(--ds-feed-border));
  background: rgba(255, 255, 255, 0.82);
  backdrop-filter: blur(10px);
  box-shadow: 0 16px 30px rgba(15, 23, 42, 0.05);
}

:deep(.quote-recommend-page__metrics .ds-card__body) {
  display: grid;
  gap: 0.5rem;
}

:deep(.quote-recommend-page__feed .quote-feed-card) {
  border-radius: var(--ds-radius-2xl);
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 8%, var(--ds-feed-border));
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(249, 252, 255, 0.92) 100%);
  box-shadow:
    0 18px 42px rgba(15, 23, 42, 0.07),
    0 4px 12px rgba(23, 104, 255, 0.04);
}

:deep(.quote-recommend-page__feed .quote-feed-card:hover) {
  transform: translateY(-1px);
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 16%, var(--ds-feed-border-strong));
  box-shadow:
    0 24px 48px rgba(15, 23, 42, 0.08),
    0 8px 18px rgba(23, 104, 255, 0.05);
}

:deep(.quote-recommend-page__feed .quote-feed-card__footer) {
  border-top-color: color-mix(in srgb, var(--ds-color-brand-primary) 6%, var(--ds-feed-border));
}

:deep(.quote-recommend-page__feed .quote-feed-card__topic) {
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 14%, var(--ds-feed-border));
  background: color-mix(in srgb, var(--ds-color-brand-primary) 6%, white);
}

@media (min-width: 768px) {
  .quote-recommend-page__hero-grid {
    grid-template-columns: minmax(0, 1.3fr) minmax(18rem, 0.9fr);
    align-items: start;
  }

  .quote-recommend-page__info-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 1023px) {
  .quote-recommend-page__summary-shell,
  .quote-recommend-page__feed-column {
    width: 100%;
  }
}

@media (max-width: 767px) {
  .quote-recommend-page::before,
  .quote-recommend-page::after {
    width: 18rem;
    height: 18rem;
    filter: blur(48px);
  }

  .quote-recommend-page__hero {
    padding: 1.25rem;
  }

  .quote-recommend-page__hero-title {
    font-size: 1.8rem;
  }

  .quote-recommend-page__hero-actions {
    align-items: stretch;
  }

  .quote-recommend-page__hero-actions :deep(.ds-button) {
    width: 100%;
  }
}
</style>
