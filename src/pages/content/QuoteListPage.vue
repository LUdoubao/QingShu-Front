<template>
  <div class="quote-list-page">
    <AppTopNav v-if="!isMobile" class="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur" />

    <header v-else class="quote-list-page__mobile-header">
        <div class="flex items-center justify-between gap-3 px-4">
          <div>
          <p class="text-[11px] uppercase tracking-[0.28em] text-slate-400">轻书内容流</p>
          <h1 class="text-base font-semibold text-slate-900">全部引文</h1>
        </div>
        <DsButton
          :label="selectedTags.length ? `筛选 ${selectedTags.length}` : '筛选'"
          variant="secondary"
          size="sm"
          @click="openFilter"
        />
      </div>
    </header>

    <ContentFeedTemplate
      :wide="true"
      :page-state="pageState"
      :state-title="stateTitle"
      :state-description="stateDescription"
    >
      <main class="px-4 pb-8 pt-20 md:pt-6" :class="{ 'pb-28': isMobile }">
        <div class="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside class="hidden lg:block">
            <div class="sticky top-[88px]">
              <QuoteFilterPanel
                :search-keyword="tagSearch"
                :tags="availableTags"
                :selected-tags="selectedTags"
                :loading="tagsLoading"
                @update:searchKeyword="tagSearch = $event"
                @toggleTag="toggleTag"
                @clearTags="clearTags"
              />
            </div>
          </aside>

          <section class="min-w-0">
            <DsCard class="quote-list-page__intro">
              <div class="quote-list-page__intro-head">
                <div>
                  <p class="text-xs uppercase tracking-[0.3em] text-slate-400">轻书内容库</p>
                  <h2 class="mt-2 text-2xl font-semibold text-slate-900">按话题和标签浏览今天的内容流</h2>
                  <p class="mt-2 text-sm leading-6 text-slate-500">
                    使用标签缩小结果范围，在统一的阅读节奏里继续浏览、收藏和打开详情。
                  </p>
                </div>
                <DsButton
                  v-if="isMobile"
                  :label="selectedTags.length ? `筛选 ${selectedTags.length}` : '标签筛选'"
                  variant="secondary"
                  size="sm"
                  @click="openFilter"
                />
              </div>

              <div class="quote-list-page__summary">
                <span class="quote-list-page__pill">共 {{ total }} 条内容</span>
                <span v-if="selectedTags.length" class="quote-list-page__pill">
                  {{ selectedTags.length }} 个生效标签
                </span>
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

              <div class="quote-list-page__load-state">
                <p v-if="loadingMore" class="text-sm text-slate-500">正在加载更多内容...</p>
                <p v-else-if="hasMore" class="text-sm text-slate-400">继续向下浏览可加载更多内容</p>
                <p v-else class="text-sm text-slate-400">已经看到最后一条了</p>
              </div>
            </div>
          </section>
        </div>
      </main>

      <template #stateAction>
        <DsButton :label="stateActionLabel" @click="handleStateAction" />
      </template>
    </ContentFeedTemplate>

    <AppBottomNav v-if="isMobile" class="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white" />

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
import { DsButton, DsCard, DsModal } from "@/design-system";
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

const stateActionLabel = computed(() => {
  if (pageState.value === "error") return "重新加载";
  if (selectedTags.value.length) return "清空筛选";
  return "刷新列表";
});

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

const handleStateAction = async () => {
  if (pageState.value === "error") {
    await retry();
    return;
  }

  if (selectedTags.value.length) {
    await clearTags();
    return;
  }

  await retry();
};
</script>

<style scoped>
.quote-list-page {
  min-height: 100vh;
  background: var(--ds-color-bg-app);
}

.quote-list-page__mobile-header {
  position: fixed;
  inset-inline: 0;
  top: 0;
  z-index: 40;
  padding-block: var(--ds-space-3);
  border-bottom: 1px solid var(--ds-color-border-default);
  background: color-mix(in srgb, var(--ds-color-bg-surface) 94%, white);
  backdrop-filter: blur(12px);
}

.quote-list-page__intro,
.quote-list-page__intro-head {
  display: grid;
  gap: var(--ds-space-4);
}

.quote-list-page__intro-head {
  align-items: start;
  grid-template-columns: minmax(0, 1fr);
}

.quote-list-page__summary,
.quote-list-page__selected-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-2);
}

.quote-list-page__pill,
.quote-list-page__selected-chip {
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  padding: 0 var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  background: var(--ds-color-bg-muted);
  color: var(--ds-color-text-secondary);
  font-size: var(--ds-font-size-sm);
}

.quote-list-page__selected-chip {
  border: 1px solid color-mix(in srgb, var(--ds-color-brand-primary) 20%, white);
  color: var(--ds-color-brand-primary);
  cursor: pointer;
}

.quote-list-page__clear {
  border: none;
  background: transparent;
  color: var(--ds-color-brand-primary);
  cursor: pointer;
  font-size: var(--ds-font-size-sm);
}

.quote-list-page__load-state {
  display: flex;
  justify-content: center;
  padding-block: var(--ds-space-4);
}

@media (min-width: 768px) {
  .quote-list-page__intro-head {
    grid-template-columns: minmax(0, 1fr) auto;
  }
}
</style>
