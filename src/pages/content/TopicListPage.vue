<template>
  <div class="topic-list-page">
    <AppTopNav v-if="!isMobile" class="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur" />

    <header v-else class="topic-list-page__mobile-header">
      <div class="flex items-center justify-between gap-3 px-4">
        <div>
          <p class="text-[11px] uppercase tracking-[0.28em] text-slate-400">Content Topic</p>
          <h1 class="text-base font-semibold text-slate-900">话题广场</h1>
        </div>
        <DsButton label="筛选" variant="secondary" size="sm" @click="showFilterDialog = true" />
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
              <TopicFilterPanel
                :keyword="keyword"
                :active-recommend="activeRecommend"
                @update:keyword="keyword = $event"
                @search="searchTopics"
                @clearKeyword="clearKeyword"
                @switchRecommend="switchRecommend"
              />
            </div>
          </aside>

          <section class="min-w-0">
            <DsCard class="topic-list-page__intro">
              <div class="topic-list-page__intro-head">
                <div>
                  <p class="text-xs uppercase tracking-[0.3em] text-slate-400">QingShu Topic</p>
                  <h2 class="mt-2 text-2xl font-semibold text-slate-900">发现值得持续追踪的话题</h2>
                  <p class="mt-2 text-sm leading-6 text-slate-500">
                    通过关键词与官方推荐筛选，快速找到适合继续阅读和发布内容的话题空间。
                  </p>
                </div>
                <DsButton v-if="isMobile" label="打开筛选" variant="secondary" size="sm" @click="showFilterDialog = true" />
              </div>

              <div class="topic-list-page__summary">
                <span class="topic-list-page__pill">共 {{ total }} 个话题</span>
                <span class="topic-list-page__pill">
                  {{ activeRecommend === 1 ? "仅看官方推荐" : "浏览全部话题" }}
                </span>
                <span v-if="keyword.trim()" class="topic-list-page__pill">关键词：{{ keyword.trim() }}</span>
              </div>
            </DsCard>

            <DsEmptyState
              v-if="showEmpty"
              class="mt-6"
              title="当前筛选下暂无话题"
              description="可以尝试更换关键词，或切回全部话题继续浏览。"
            >
              <template #action>
                <DsButton label="清空筛选" variant="secondary" @click="handleEmptyAction" />
              </template>
            </DsEmptyState>

            <div v-else class="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <TopicCard
                v-for="topic in topics"
                :key="topic.id"
                :topic="topic"
                :loading="Boolean(followLoading[String(topic.id)])"
                @open="openTopicDetail(topic.id)"
                @toggleFollow="toggleTopicFollow(topic)"
              />
            </div>

            <div v-if="!showEmpty" class="topic-list-page__load-state">
              <DsButton
                v-if="hasMore"
                :label="loadingMore ? '加载中...' : '加载更多'"
                variant="secondary"
                :busy="loadingMore"
                @click="fetchTopics(false)"
              />
              <p v-else-if="topics.length" class="text-sm text-slate-400">已经到底了</p>
            </div>
          </section>
        </div>
      </main>

      <template #stateAction>
        <DsButton label="重新加载" @click="fetchTopics(true)" />
      </template>
    </ContentFeedTemplate>

    <AppBottomNav v-if="isMobile" class="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white" />

    <DsModal :open="showFilterDialog" title="话题筛选" @close="showFilterDialog = false">
      <TopicFilterPanel
        closable
        :keyword="keyword"
        :active-recommend="activeRecommend"
        @close="showFilterDialog = false"
        @update:keyword="keyword = $event"
        @search="handleMobileSearch"
        @clearKeyword="clearKeyword"
        @switchRecommend="handleMobileRecommend"
      />
    </DsModal>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { DsButton, DsCard, DsEmptyState, DsModal } from "@/design-system";
import TopicCard from "@/entities/topic/ui/TopicCard.vue";
import TopicFilterPanel from "@/features/topic-list/ui/TopicFilterPanel.vue";
import { useTopicListState } from "@/features/topic-list/useTopicListState";
import { useResponsiveDevice } from "@/shared/lib/device";
import ContentFeedTemplate from "@/widgets/layout/ContentFeedTemplate.vue";
import AppBottomNav from "@/widgets/navigation/AppBottomNav.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";

defineOptions({
  name: "TopicListPage"
});

const router = useRouter();
const showFilterDialog = ref(false);
const { isMobile } = useResponsiveDevice();
const {
  keyword,
  activeRecommend,
  topics,
  total,
  loadingMore,
  followLoading,
  hasMore,
  pageState,
  showEmpty,
  stateTitle,
  stateDescription,
  fetchTopics,
  searchTopics,
  switchRecommend,
  clearKeyword,
  toggleTopicFollow
} = useTopicListState();

const openTopicDetail = (topicId: number | string) => {
  router.push(`/topic/detail/${topicId}`);
};

const handleMobileSearch = async () => {
  showFilterDialog.value = false;
  await searchTopics();
};

const handleMobileRecommend = async (value: -1 | 1) => {
  showFilterDialog.value = false;
  await switchRecommend(value);
};

const handleEmptyAction = async () => {
  keyword.value = "";
  activeRecommend.value = -1;
  await fetchTopics(true);
};

onMounted(() => {
  fetchTopics(true);
});
</script>

<style scoped>
.topic-list-page {
  min-height: 100vh;
  background: var(--ds-color-bg-app);
}

.topic-list-page__mobile-header {
  position: fixed;
  inset-inline: 0;
  top: 0;
  z-index: 40;
  padding-block: var(--ds-space-3);
  border-bottom: 1px solid var(--ds-color-border-default);
  background: color-mix(in srgb, var(--ds-color-bg-surface) 94%, white);
  backdrop-filter: blur(12px);
}

.topic-list-page__intro,
.topic-list-page__intro-head {
  display: grid;
  gap: var(--ds-space-4);
}

.topic-list-page__intro-head {
  align-items: start;
  grid-template-columns: minmax(0, 1fr);
}

.topic-list-page__summary {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-2);
}

.topic-list-page__pill {
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  padding: 0 var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  background: var(--ds-color-bg-muted);
  color: var(--ds-color-text-secondary);
  font-size: var(--ds-font-size-sm);
}

.topic-list-page__load-state {
  display: flex;
  justify-content: center;
  padding-block: var(--ds-space-6);
}

@media (min-width: 768px) {
  .topic-list-page__intro-head {
    grid-template-columns: minmax(0, 1fr) auto;
  }
}
</style>
