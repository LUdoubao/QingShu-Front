<template>
  <div class="quote-recommend-page">
    <AppTopNav v-if="!isMobile" class="sticky top-0 z-30" />

    <header v-else class="quote-recommend-page__mobile-header">
      <div class="quote-recommend-page__mobile-header-row">
        <div>
          <p class="quote-recommend-page__eyebrow">RECOMMENDATION</p>
          <h1 class="quote-recommend-page__mobile-title">为你推荐</h1>
        </div>
        <DsButton label="刷新" variant="secondary" size="sm" @click="refreshFeed" />
      </div>
    </header>

    <ContentFeedTemplate
      :wide="true"
      :page-state="pageState"
      :state-title="stateTitle"
      :state-description="stateDescription"
    >
      <template #hero>
        <div class="quote-recommend-page__hero-shell" :class="{ 'quote-recommend-page__hero-shell--mobile': isMobile }">
          <DsCard class="quote-recommend-page__hero" variant="content">
            <div class="quote-recommend-page__hero-head">
              <div>
                <p class="quote-recommend-page__eyebrow">QINGSHU RECOMMEND FEED</p>
                <h2 class="quote-recommend-page__hero-title">当前会话下为你挑选的内容</h2>
                <p class="quote-recommend-page__hero-description">
                  推荐流保持和主内容流一致的阅读组件，同时保留独立的刷新节奏和会话上下文。
                </p>
              </div>
              <DsButton label="刷新推荐" variant="secondary" size="sm" @click="refreshFeed" />
            </div>

            <div class="quote-recommend-page__hero-meta">
              <DsTag tone="brand" size="sm">已加载 {{ records.length }} 条推荐</DsTag>
              <DsTag v-if="refreshedAt" tone="neutral" size="sm">刷新于 {{ formatDateTime(refreshedAt) }}</DsTag>
            </div>
          </DsCard>
        </div>
      </template>

      <template #sidebar>
        <DsCard variant="content">
          <template #header>
            <h3 class="quote-recommend-page__aside-title">推荐说明</h3>
          </template>
          <p class="quote-recommend-page__aside-copy">
            推荐页沿用主内容流的阅读组件，只保留用户需要感知的推荐结果，不暴露原始排序信号。
          </p>
        </DsCard>

        <DsCard variant="content">
          <template #header>
            <h3 class="quote-recommend-page__aside-title">当前会话</h3>
          </template>
          <p class="quote-recommend-page__aside-copy">
            {{ sessionId ? `会话 ID：${sessionId}` : "首次请求后会自动创建新的推荐会话。" }}
          </p>
        </DsCard>
      </template>

      <section v-if="pageState === 'ready'" class="quote-recommend-page__feed" :class="{ 'quote-recommend-page__feed--mobile': isMobile }">
        <QuoteCard
          v-for="quote in records"
          :key="quote.id"
          :quote="quote"
          :current-user-id="currentUserId"
          :follow-loading="Boolean(followLoading[String(quote.createdId)])"
          :favorite-loading="Boolean(folderLoading && String(activeQuoteId) === String(quote.id))"
          @openDetail="openQuoteDetail(quote.id)"
          @openTopic="openTopic"
          @like="toggleLike(quote)"
          @favorite="handleFavorite(quote)"
          @follow="toggleFollow(quote)"
        />

        <div class="quote-recommend-page__load-state">
          <p v-if="loadingMore">正在加载更多推荐...</p>
          <p v-else-if="hasMore">继续向下浏览可获取更多推荐</p>
          <p v-else>推荐内容已经全部看完</p>
        </div>
      </section>

      <template #stateAction>
        <DsButton label="重新加载" @click="retry" />
      </template>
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
import { ref } from "vue";
import { useRouter } from "vue-router";
import { DsButton, DsCard, DsTag } from "@/design-system";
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
  background: var(--ds-color-bg-app);
}

.quote-recommend-page__mobile-header {
  position: fixed;
  inset-inline: 0;
  top: 0;
  z-index: var(--ds-z-nav);
  border-bottom: 1px solid color-mix(in srgb, var(--ds-color-border-default) 88%, white);
  background: color-mix(in srgb, var(--ds-color-bg-surface) 94%, white);
  backdrop-filter: blur(12px);
}

.quote-recommend-page__mobile-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
  min-height: 4rem;
  padding: 0 var(--ds-layout-gutter-mobile);
}

.quote-recommend-page__eyebrow {
  margin: 0;
  font-size: var(--ds-font-size-xs);
  letter-spacing: var(--ds-letter-spacing-eyebrow);
  text-transform: uppercase;
  color: var(--ds-color-text-muted);
}

.quote-recommend-page__mobile-title,
.quote-recommend-page__hero-title,
.quote-recommend-page__aside-title {
  margin: 0;
  color: var(--ds-color-text-primary);
}

.quote-recommend-page__hero-shell--mobile,
.quote-recommend-page__feed--mobile {
  padding-top: 4.75rem;
}

.quote-recommend-page__hero {
  background:
    radial-gradient(circle at top left, color-mix(in srgb, var(--ds-color-brand-secondary) 18%, transparent), transparent 30%),
    linear-gradient(
      135deg,
      color-mix(in srgb, var(--ds-color-bg-surface) 94%, white) 0%,
      color-mix(in srgb, var(--ds-color-brand-primary) 10%, white) 100%
    );
}

.quote-recommend-page__hero-head,
.quote-recommend-page__hero-meta,
.quote-recommend-page__feed {
  display: grid;
  gap: var(--ds-space-4);
}

.quote-recommend-page__hero-title {
  margin-top: var(--ds-space-2);
  font-size: clamp(2rem, 2.4vw, 2.6rem);
  line-height: 1.1;
}

.quote-recommend-page__hero-description,
.quote-recommend-page__aside-copy {
  margin: var(--ds-space-3) 0 0;
  color: var(--ds-color-text-secondary);
  line-height: var(--ds-line-height-lg);
}

.quote-recommend-page__load-state {
  display: flex;
  justify-content: center;
  padding-block: var(--ds-space-4);
}

.quote-recommend-page__load-state p {
  margin: 0;
  color: var(--ds-color-text-muted);
}

@media (min-width: 768px) {
  .quote-recommend-page__hero-head {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: start;
  }
}
</style>
