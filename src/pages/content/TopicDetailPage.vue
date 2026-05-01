<template>
  <div class="topic-detail-page">
    <AppTopNav />

    <ContentDetailTemplate
      :wide="true"
      :page-state="pageState"
      :state-title="stateTitle"
      :state-description="stateDescription"
    >
      <main class="topic-detail-page__main" :class="{ 'topic-detail-page__main--mobile': isMobile }">
        <div class="topic-detail-page__container">
          <section v-if="topic" class="topic-detail-page__hero">
            <div class="topic-detail-page__cover">
              <img :src="topic.coverUrl || fallbackCover" :alt="topic.name" @error="handleCoverError" />
              <div class="topic-detail-page__cover-overlay"></div>
              <span v-if="topic.isRecommend === 1" class="topic-detail-page__badge">官方推荐</span>
            </div>

            <div class="topic-detail-page__hero-body">
              <div class="topic-detail-page__hero-copy">
                <p class="topic-detail-page__eyebrow">话题专题</p>
                <h1 class="topic-detail-page__title">{{ topic.name }}</h1>
                <p class="topic-detail-page__description">
                  {{ topic.description || "暂无话题描述" }}
                </p>
              </div>

              <div class="topic-detail-page__stats">
                <article class="topic-detail-page__stat">
                  <strong>{{ formatCount(topic.quoteCount) }}</strong>
                  <span>篇文案</span>
                </article>
                <article class="topic-detail-page__stat">
                  <strong>{{ formatCount(topic.followCount) }}</strong>
                  <span>人关注</span>
                </article>
                <article class="topic-detail-page__stat">
                  <strong>{{ formatCount(topic.viewCount) }}</strong>
                  <span>次浏览</span>
                </article>
              </div>

              <div class="topic-detail-page__actions">
                <DsButton
                  :label="topicFollowLoading ? '处理中...' : topic.followed ? '已关注' : '+ 关注话题'"
                  :variant="topic.followed ? 'secondary' : 'primary'"
                  :busy="topicFollowLoading"
                  @click="toggleTopicFollow"
                />
                <DsButton label="发布文案" variant="ghost" @click="goToPublish" />
              </div>
            </div>
          </section>

          <section class="topic-detail-page__content-section">
            <div class="topic-detail-page__section-head">
              <div>
                <p class="topic-detail-page__section-eyebrow">话题内容流</p>
                <h2 class="topic-detail-page__section-title">话题内容</h2>
                <p class="topic-detail-page__section-description">浏览该话题下的公开引文内容。</p>
              </div>
              <DsButton label="返回话题列表" variant="secondary" size="sm" @click="goBack" />
            </div>

            <DsCard v-if="quoteState === 'loading'">
              <div class="topic-detail-page__loading">
                <DsSkeleton height="12rem" width="100%" />
                <DsSkeleton height="12rem" width="100%" />
              </div>
            </DsCard>

            <DsStatusBlock
              v-else-if="quoteState === 'error'"
              title="话题内容加载失败"
              :description="quoteError || '请稍后重试'"
              tone="danger"
            >
              <template #action>
                <DsButton label="重新加载" size="sm" @click="fetchTopicQuotes(true)" />
              </template>
            </DsStatusBlock>

            <DsEmptyState
              v-else-if="quoteState === 'empty'"
              title="该话题下还没有文案"
              description="你可以先发布第一条相关文案，让这个话题变得更丰富。"
            >
              <template #action>
                <DsButton label="发布文案" @click="goToPublish" />
              </template>
            </DsEmptyState>

            <template v-else>
              <QuoteCard
                v-for="item in quoteRecords"
                :key="item.id"
                :quote="item"
                :current-user-id="currentUserId"
                :follow-loading="Boolean(followLoading[String(item.createdId)])"
                :like-loading="Boolean(likeLoading[String(item.id)])"
                :favorite-loading="Boolean(folderLoading && String(activeQuoteId) === String(item.id))"
                detail-label="查看引文"
                @openDetail="openQuoteDetail(item.id)"
                @openTopic="openTopic"
                @like="handleQuoteLike(item)"
                @favorite="handleQuoteFavorite(item)"
                @follow="toggleFollow(item)"
              />

              <div class="topic-detail-page__load-state">
                <p v-if="quoteLoadingMore" class="topic-detail-page__load-hint">正在加载更多内容...</p>
                <p v-else-if="hasMoreQuotes" class="topic-detail-page__load-hint">继续下滑加载更多</p>
                <p v-else class="topic-detail-page__load-hint">已经到底了</p>
              </div>
            </template>
          </section>
        </div>
      </main>

      <template #stateAction>
        <DsButton label="重新加载" variant="secondary" @click="refresh" />
      </template>
    </ContentDetailTemplate>

    <AppBottomNav v-if="isMobile" class="fixed bottom-0 left-0 right-0 z-40" />

    <FavoriteFolderPanel
      ref="favoriteRef"
      :open="showFavoritePanel"
      :folders="favoriteFolders"
      :selected-folder-id="selectedFolderId"
      @close="closeFavoritePanel"
      @selectFolder="handleQuoteFavoriteSelection"
      @createFolder="handleFavoriteFolderCreateFromPanel"
      @goToFavorites="goToFavorites"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { DsButton, DsCard, DsEmptyState, DsSkeleton, DsStatusBlock } from "@/design-system";
import QuoteCard from "@/entities/quote/ui/QuoteCard.vue";
import { useTopicDetailState } from "@/features/topic-detail/useTopicDetailState";
import { useResponsiveDevice } from "@/shared/lib/device";
import FavoriteFolderPanel from "@/widgets/favorite/FavoriteFolderPanel.vue";
import ContentDetailTemplate from "@/widgets/layout/ContentDetailTemplate.vue";
import AppBottomNav from "@/widgets/navigation/AppBottomNav.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";

defineOptions({
  name: "TopicDetailPage"
});

const router = useRouter();
const route = useRoute();
const favoriteRef = ref<any>(null);
const fallbackCover = "/images/default-avatar.jpg";
const { isMobile } = useResponsiveDevice();
const topicId = computed(() => route.params.id as string | undefined);
const {
  topic,
  pageState,
  quoteState,
  stateTitle,
  stateDescription,
  quoteRecords,
  quoteError,
  hasMoreQuotes,
  quoteLoadingMore,
  topicFollowLoading,
  currentUserId,
  activeQuoteId,
  likeLoading,
  followLoading,
  favoriteFolders,
  selectedFolderId,
  folderLoading,
  showFavoritePanel,
  refresh,
  fetchTopicQuotes,
  toggleTopicFollow,
  toggleFollow,
  handleQuoteLike,
  handleQuoteFavorite,
  handleQuoteFavoriteSelection,
  handleQuoteFavoriteFolderCreate,
  goToFavorites,
  closeFavoritePanel
} = useTopicDetailState(topicId);

const formatCount = (value: number) => {
  if (!value) return "0";
  if (value >= 10000) return `${(value / 10000).toFixed(1)}万`;
  return String(value);
};

const goBack = () => {
  router.back();
};

const handleCoverError = (event: Event) => {
  const target = event.target as HTMLImageElement;
  target.src = fallbackCover;
};

const goToPublish = () => {
  router.push({
    path: "/quotes/create",
    query: {
      topicId: topic.value?.id,
      topicName: topic.value?.name
    }
  });
};

const openQuoteDetail = (quoteId: number | string) => {
  const target = router.resolve({
    name: "QuoteDetail",
    params: { id: quoteId }
  });
  window.open(target.href, "_blank", "noopener");
};

const openTopic = (nextTopicId: number | string) => {
  if (String(nextTopicId) === String(topic.value?.id)) return;
  router.push(`/topic/detail/${nextTopicId}`);
};

const handleFavoriteFolderCreateFromPanel = async (folderName: string) => {
  await handleQuoteFavoriteFolderCreate(folderName, favoriteRef);
};
</script>

<style scoped>
.topic-detail-page {
  min-height: 100vh;
  background: var(--ds-feed-page-background);
}

.topic-detail-page__main--mobile {
  padding-top: 0;
  padding-bottom: 6.5rem;
}

.topic-detail-page__container {
  width: min(100%, 48rem);
  margin: 0 auto;
  display: grid;
  gap: clamp(1.25rem, 2vw, 1.75rem);
}

.topic-detail-page__hero {
  overflow: hidden;
  border: 1px solid var(--ds-feed-border);
  border-radius: var(--ds-radius-3xl);
  background: var(--ds-feed-surface-strong);
  box-shadow: var(--ds-feed-shadow);
}

.topic-detail-page__cover {
  position: relative;
  aspect-ratio: 16 / 5.5;
  background: var(--ds-color-bg-muted);
}

.topic-detail-page__cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.topic-detail-page__cover-overlay {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(
      180deg,
      rgba(15, 23, 42, 0.02) 0%,
      rgba(15, 23, 42, 0.28) 100%
    );
}

.topic-detail-page__badge {
  position: absolute;
  left: var(--ds-space-4);
  top: var(--ds-space-4);
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  padding: 0 var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 82%, white);
  color: var(--ds-color-text-inverse);
  font-size: 0.72rem;
  letter-spacing: 0.08em;
}

.topic-detail-page__hero-body {
  display: grid;
  gap: 1.25rem;
  padding: clamp(1.125rem, 2vw, 1.5rem);
}

.topic-detail-page__hero-copy {
  display: grid;
  gap: var(--ds-space-2);
}

.topic-detail-page__eyebrow,
.topic-detail-page__section-eyebrow {
  margin: 0;
  color: var(--ds-color-text-muted);
  font-size: 0.72rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.topic-detail-page__title {
  margin: 0;
  color: var(--ds-color-text-primary);
  font-family: var(--ds-font-family-body);
  font-size: clamp(1.9rem, 3vw, 2.5rem);
  font-weight: var(--ds-font-weight-bold);
  letter-spacing: -0.03em;
  line-height: 1.08;
}

.topic-detail-page__description,
.topic-detail-page__section-description,
.topic-detail-page__load-hint {
  margin: 0;
  color: var(--ds-color-text-secondary);
  font-size: 0.9rem;
  line-height: 1.75;
}

.topic-detail-page__stats {
  display: grid;
  gap: var(--ds-space-3);
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.topic-detail-page__stat {
  display: grid;
  gap: var(--ds-space-1);
  padding: var(--ds-space-4);
  border: 1px solid var(--ds-feed-border);
  border-radius: var(--ds-radius-xl);
  background: color-mix(in srgb, var(--ds-color-bg-muted) 72%, white);
}

.topic-detail-page__stat strong {
  color: var(--ds-color-text-primary);
  font-size: var(--ds-font-size-2xl);
  font-weight: var(--ds-font-weight-bold);
  line-height: var(--ds-line-height-sm);
}

.topic-detail-page__stat span {
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}

.topic-detail-page__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-3);
}

.topic-detail-page__content-section {
  display: grid;
  gap: 1rem;
}

.topic-detail-page__section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--ds-space-4);
}

.topic-detail-page__section-title {
  margin: var(--ds-space-1) 0 0;
  color: var(--ds-color-text-primary);
  font-size: clamp(1.35rem, 1.6vw, 1.8rem);
  font-weight: var(--ds-font-weight-semibold);
  letter-spacing: -0.02em;
}

.topic-detail-page__loading,
.topic-detail-page__load-state {
  display: grid;
  gap: var(--ds-space-4);
}

.topic-detail-page__load-state {
  justify-items: center;
  padding-block: var(--ds-space-2);
}

@media (max-width: 767px) {
  .topic-detail-page__stats {
    grid-template-columns: 1fr;
  }

  .topic-detail-page__section-head {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
