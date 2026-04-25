<template>
  <div class="quote-list-page">
    <AppTopNav v-if="!isMobile" class="sticky top-0 z-30" />

    <header v-else class="quote-list-page__mobile-header">
      <div class="quote-list-page__mobile-header-row">
        <div>
          <p class="quote-list-page__eyebrow">QINGSHU FEED</p>
          <h1 class="quote-list-page__mobile-title">全部引文</h1>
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
        <div class="quote-list-page__summary-shell" :class="{ 'quote-list-page__summary-shell--mobile': isMobile }">
          <DsCard class="quote-list-page__intro" variant="content">
            <div class="quote-list-page__intro-head">
              <div>
                <p class="quote-list-page__eyebrow">QINGSHU CONTENT</p>
                <h2 class="quote-list-page__title">按话题和标签浏览今天的内容流</h2>
                <p class="quote-list-page__description">
                  使用标签缩小结果范围，在统一的阅读节奏里继续浏览、收藏和打开详情。
                </p>
              </div>
              <DsButton
                v-if="isMobile"
                :label="selectedTags.length ? `标签筛选 ${selectedTags.length}` : '标签筛选'"
                variant="secondary"
                size="sm"
                @click="openFilter"
              />
            </div>

            <div class="quote-list-page__summary-row">
              <DsTag tone="neutral" size="sm">共 {{ total }} 条内容</DsTag>
              <DsTag v-if="selectedTags.length" tone="brand" size="sm">{{ selectedTags.length }} 个生效标签</DsTag>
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

      <section v-if="pageState === 'ready'" class="quote-list-page__feed" :class="{ 'quote-list-page__feed--mobile': isMobile }">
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
          <p v-if="loadingMore">正在加载更多内容...</p>
          <p v-else-if="hasMore">继续向下浏览可加载更多内容</p>
          <p v-else>已经看到最后一条了</p>
        </div>
      </section>

      <template #stateAction>
        <DsButton :label="stateActionLabel" @click="handleStateAction" />
      </template>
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
import { DsButton, DsCard, DsModal, DsTag } from "@/design-system";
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
  z-index: var(--ds-z-nav);
  border-bottom: 1px solid color-mix(in srgb, var(--ds-color-border-default) 88%, white);
  background: color-mix(in srgb, var(--ds-color-bg-surface) 94%, white);
  backdrop-filter: blur(12px);
}

.quote-list-page__mobile-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
  min-height: 4rem;
  padding: 0 var(--ds-layout-gutter-mobile);
}

.quote-list-page__eyebrow {
  margin: 0;
  font-size: var(--ds-font-size-xs);
  letter-spacing: var(--ds-letter-spacing-eyebrow);
  text-transform: uppercase;
  color: var(--ds-color-text-muted);
}

.quote-list-page__mobile-title,
.quote-list-page__title {
  margin: 0;
  color: var(--ds-color-text-primary);
}

.quote-list-page__mobile-title {
  font-size: var(--ds-font-size-md);
}

.quote-list-page__title {
  margin-top: var(--ds-space-2);
  font-size: clamp(1.75rem, 2vw, 2.25rem);
  line-height: 1.15;
}

.quote-list-page__description {
  margin: var(--ds-space-3) 0 0;
  color: var(--ds-color-text-secondary);
  line-height: var(--ds-line-height-lg);
}

.quote-list-page__summary-shell--mobile,
.quote-list-page__feed--mobile {
  padding-top: 4.75rem;
}

.quote-list-page__intro,
.quote-list-page__intro-head,
.quote-list-page__feed {
  display: grid;
  gap: var(--ds-space-4);
}

.quote-list-page__summary-row,
.quote-list-page__selected-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-2);
}

.quote-list-page__selected-chip {
  min-height: 2rem;
  padding: 0 var(--ds-space-3);
  border: 1px solid color-mix(in srgb, var(--ds-color-brand-primary) 20%, white);
  border-radius: var(--ds-radius-pill);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 8%, white);
  color: var(--ds-color-brand-primary);
  cursor: pointer;
}

.quote-list-page__clear {
  border: none;
  background: transparent;
  color: var(--ds-color-brand-primary);
  font-size: var(--ds-font-size-sm);
  cursor: pointer;
}

.quote-list-page__load-state {
  display: flex;
  justify-content: center;
  padding-block: var(--ds-space-4);
}

.quote-list-page__load-state p {
  margin: 0;
  color: var(--ds-color-text-muted);
}

@media (min-width: 768px) {
  .quote-list-page__intro-head {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: start;
  }
}
</style>
