<template>
  <div class="topic-detail-page">
    <AppTopNav v-if="!isMobile" class="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur" />

    <header v-else class="topic-detail-page__mobile-header">
      <div class="flex items-center justify-between gap-3 px-4">
        <button class="flex h-9 w-9 items-center justify-center rounded-full text-slate-700" type="button" @click="goBack">
          <i class="iconfont icon-fanhui1 text-xl"></i>
        </button>
        <div class="min-w-0 flex-1 text-center">
          <p class="truncate text-sm font-semibold text-slate-900">{{ topic?.name || "话题详情" }}</p>
        </div>
        <div class="w-9"></div>
      </div>
    </header>

    <ContentDetailTemplate
      :wide="true"
      :page-state="pageState"
      :state-title="stateTitle"
      :state-description="stateDescription"
    >
      <main class="px-4 pb-8 pt-20 md:pt-6" :class="{ 'pb-28': isMobile }">
        <div class="mx-auto max-w-6xl space-y-6">
          <section v-if="topic" class="topic-detail-page__hero">
            <div class="topic-detail-page__cover">
              <img :src="topic.coverUrl || fallbackCover" :alt="topic.name" @error="handleCoverError" />
              <span v-if="topic.isRecommend === 1" class="topic-detail-page__badge">官方推荐</span>
            </div>

            <div class="topic-detail-page__hero-body">
              <div>
                <p class="text-xs uppercase tracking-[0.28em] text-slate-400">Topic Detail</p>
                <h1 class="mt-2 text-3xl font-semibold text-slate-900">{{ topic.name }}</h1>
                <p class="mt-3 text-sm leading-7 text-slate-600">{{ topic.description || "暂无话题描述" }}</p>
              </div>

              <div class="topic-detail-page__stats">
                <span class="topic-detail-page__pill">{{ formatCount(topic.quoteCount) }} 篇文案</span>
                <span class="topic-detail-page__pill">{{ formatCount(topic.followCount) }} 人关注</span>
                <span class="topic-detail-page__pill">{{ formatCount(topic.viewCount) }} 次浏览</span>
              </div>

              <div class="topic-detail-page__actions">
                <DsButton
                  :label="topicFollowLoading ? '处理中...' : topic.followed ? '已关注' : '+ 关注话题'"
                  :variant="topic.followed ? 'secondary' : 'primary'"
                  :busy="topicFollowLoading"
                  @click="toggleTopicFollow"
                />
                <DsButton label="发布文案" variant="secondary" @click="goToPublish" />
              </div>
            </div>
          </section>

          <section class="space-y-4">
            <div class="flex items-center justify-between gap-4">
              <div>
                <h2 class="text-xl font-semibold text-slate-900">话题内容</h2>
                <p class="mt-1 text-sm text-slate-500">浏览该话题下的公开引文内容。</p>
              </div>
              <DsButton label="返回话题列表" variant="ghost" size="sm" @click="goBack" />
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
                :favorite-loading="Boolean(folderLoading && String(activeQuoteId) === String(item.id))"
                detail-label="查看引文"
                @openDetail="openQuoteDetail(item.id)"
                @openTopic="openTopic"
                @like="handleQuoteLike(item)"
                @favorite="handleQuoteFavorite(item)"
                @follow="toggleFollow(item)"
              />

              <div class="topic-detail-page__load-state">
                <p v-if="quoteLoadingMore" class="text-sm text-slate-500">正在加载更多内容...</p>
                <p v-else-if="hasMoreQuotes" class="text-sm text-slate-400">继续下滑加载更多</p>
                <p v-else class="text-sm text-slate-400">已经到底了</p>
              </div>
            </template>
          </section>
        </div>
      </main>

      <template #stateAction>
        <DsButton label="重新加载" @click="refresh" />
      </template>
    </ContentDetailTemplate>

    <AppBottomNav v-if="isMobile" class="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white" />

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
  background: var(--ds-color-bg-app);
}

.topic-detail-page__mobile-header {
  position: fixed;
  inset-inline: 0;
  top: 0;
  z-index: 40;
  padding-block: var(--ds-space-3);
  border-bottom: 1px solid var(--ds-color-border-default);
  background: color-mix(in srgb, var(--ds-color-bg-surface) 94%, white);
  backdrop-filter: blur(12px);
}

.topic-detail-page__hero {
  overflow: hidden;
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-2xl);
  background: var(--ds-color-bg-surface);
  box-shadow: var(--ds-shadow-sm);
}

.topic-detail-page__cover {
  position: relative;
  aspect-ratio: 16 / 6;
  background: var(--ds-color-bg-muted);
}

.topic-detail-page__cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.topic-detail-page__badge {
  position: absolute;
  left: var(--ds-space-4);
  top: var(--ds-space-4);
  padding: 0 var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  background: color-mix(in srgb, var(--ds-color-danger) 92%, white);
  color: var(--ds-color-text-inverse);
  font-size: var(--ds-font-size-xs);
  line-height: 2;
}

.topic-detail-page__hero-body {
  display: grid;
  gap: var(--ds-space-5);
  padding: var(--ds-space-6);
}

.topic-detail-page__stats {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-2);
}

.topic-detail-page__pill {
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  padding: 0 var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  background: var(--ds-color-bg-muted);
  color: var(--ds-color-text-secondary);
  font-size: var(--ds-font-size-sm);
}

.topic-detail-page__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-3);
}

.topic-detail-page__loading {
  display: grid;
  gap: var(--ds-space-4);
}

.topic-detail-page__load-state {
  display: flex;
  justify-content: center;
  padding-block: var(--ds-space-4);
}
</style>
