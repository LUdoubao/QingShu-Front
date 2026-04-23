<template>
  <div class="quote-recommend-page">
    <AppTopNav v-if="!isMobile" class="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur" />

    <header v-else class="quote-recommend-page__mobile-header">
      <div class="flex items-center justify-between gap-3 px-4">
        <div>
          <p class="text-[11px] uppercase tracking-[0.28em] text-slate-400">Recommend Feed</p>
          <h1 class="text-base font-semibold text-slate-900">Recommendations</h1>
        </div>
        <DsButton label="Refresh" variant="secondary" size="sm" @click="refreshFeed" />
      </div>
    </header>

    <ContentFeedTemplate
      :wide="true"
      :page-state="pageState"
      :state-title="stateTitle"
      :state-description="stateDescription"
    >
      <main class="px-4 pb-8 pt-20 md:pt-6" :class="{ 'pb-28': isMobile }">
        <div class="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section class="min-w-0">
            <DsCard class="quote-recommend-page__hero">
              <div class="quote-recommend-page__hero-head">
                <div>
                  <p class="text-xs uppercase tracking-[0.3em] text-white/70">QingShu Recommendation</p>
                  <h2 class="mt-2 text-3xl font-semibold text-white">Fresh quotes picked for the current session</h2>
                  <p class="mt-3 max-w-2xl text-sm leading-7 text-white/85">
                    The recommendation stream keeps the same content reading style while preserving its own refresh rhythm.
                  </p>
                </div>
                <DsButton label="Refresh recommendations" variant="secondary" size="sm" @click="refreshFeed" />
              </div>

              <div class="quote-recommend-page__hero-meta">
                <span class="quote-recommend-page__hero-pill">{{ records.length }} recommendations loaded</span>
                <span v-if="refreshedAt" class="quote-recommend-page__hero-pill">
                  Refreshed {{ formatDateTime(refreshedAt) }}
                </span>
              </div>
            </DsCard>

            <div v-if="pageState === 'ready'" class="mt-6 space-y-4">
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
                <p v-if="loadingMore" class="text-sm text-slate-500">Loading more recommendations...</p>
                <p v-else-if="hasMore" class="text-sm text-slate-400">Keep scrolling to load more</p>
                <p v-else class="text-sm text-slate-400">You have reached the end</p>
              </div>
            </div>
          </section>

          <aside class="hidden space-y-6 lg:block">
            <DsCard>
              <template #header>
                <h3 class="text-lg font-semibold text-slate-900">About this feed</h3>
              </template>
              <p class="text-sm leading-7 text-slate-500">
                The page keeps the same reading components as the main content feed and hides raw ranking signals from the UI.
              </p>
            </DsCard>

            <DsCard>
              <template #header>
                <h3 class="text-lg font-semibold text-slate-900">Current session</h3>
              </template>
              <p class="text-sm leading-7 text-slate-500">
                {{ sessionId ? `Session ${sessionId}` : "A recommendation session will be created on the first fetch." }}
              </p>
            </DsCard>
          </aside>
        </div>
      </main>

      <template #stateAction>
        <DsButton label="Reload" @click="retry" />
      </template>
    </ContentFeedTemplate>

    <AppBottomNav v-if="isMobile" class="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white" />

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
import { DsButton, DsCard } from "@/design-system";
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
  z-index: 40;
  padding-block: var(--ds-space-3);
  border-bottom: 1px solid var(--ds-color-border-default);
  background: color-mix(in srgb, var(--ds-color-bg-surface) 94%, white);
  backdrop-filter: blur(12px);
}

.quote-recommend-page__hero {
  border: none;
  background:
    radial-gradient(circle at top left, rgba(255, 255, 255, 0.18), transparent 32%),
    linear-gradient(135deg, #1f4f7b 0%, #40627f 52%, #b07b2d 100%);
  box-shadow: 0 24px 60px rgba(31, 79, 123, 0.22);
}

.quote-recommend-page__hero-head {
  display: grid;
  gap: var(--ds-space-4);
  grid-template-columns: minmax(0, 1fr);
}

.quote-recommend-page__hero-meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-2);
}

.quote-recommend-page__hero-pill {
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  padding: 0 var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  background: rgba(255, 255, 255, 0.14);
  color: white;
  font-size: var(--ds-font-size-sm);
}

.quote-recommend-page__load-state {
  display: flex;
  justify-content: center;
  padding-block: var(--ds-space-4);
}

@media (min-width: 768px) {
  .quote-recommend-page__hero-head {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: start;
  }
}
</style>
