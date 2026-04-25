<template>
  <div class="topic-list-page">
    <AppTopNav v-if="!isMobile" class="sticky top-0 z-30" />

    <header v-else class="topic-list-page__mobile-header">
      <div class="topic-list-page__mobile-header-row">
        <div>
          <p class="topic-list-page__eyebrow">CONTENT TOPIC</p>
          <h1 class="topic-list-page__mobile-title">话题广场</h1>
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
      <template #sidebar>
        <TopicFilterPanel
          :keyword="keyword"
          :active-recommend="activeRecommend"
          @update:keyword="keyword = $event"
          @search="searchTopics"
          @clearKeyword="clearKeyword"
          @switchRecommend="switchRecommend"
        />
      </template>

      <template #summary>
        <div class="topic-list-page__summary-shell" :class="{ 'topic-list-page__summary-shell--mobile': isMobile }">
          <DsCard class="topic-list-page__intro" variant="content">
            <div class="topic-list-page__intro-head">
              <div>
                <p class="topic-list-page__eyebrow">QINGSHU TOPIC</p>
                <h2 class="topic-list-page__title">发现值得持续追踪的话题</h2>
                <p class="topic-list-page__description">
                  通过关键词与官方推荐筛选，快速找到适合继续阅读和发布内容的话题空间。
                </p>
              </div>
              <DsButton v-if="isMobile" label="打开筛选" variant="secondary" size="sm" @click="showFilterDialog = true" />
            </div>

            <div class="topic-list-page__summary-row">
              <DsTag tone="neutral" size="sm">共 {{ total }} 个话题</DsTag>
              <DsTag tone="brand" size="sm">{{ activeRecommend === 1 ? "仅看官方推荐" : "浏览全部话题" }}</DsTag>
              <DsTag v-if="keyword.trim()" tone="neutral" size="sm">关键词：{{ keyword.trim() }}</DsTag>
            </div>
          </DsCard>
        </div>
      </template>

      <DsEmptyState
        v-if="showEmpty"
        class="topic-list-page__empty"
        title="当前筛选下暂无话题"
        description="可以尝试更换关键词，或切回全部话题继续浏览。"
      >
        <template #action>
          <DsButton label="清空筛选" variant="secondary" @click="handleEmptyAction" />
        </template>
      </DsEmptyState>

      <section v-else class="topic-list-page__grid" :class="{ 'topic-list-page__grid--mobile': isMobile }">
        <TopicCard
          v-for="topic in topics"
          :key="topic.id"
          :topic="topic"
          :loading="Boolean(followLoading[String(topic.id)])"
          @open="openTopicDetail(topic.id)"
          @toggleFollow="toggleTopicFollow(topic)"
        />
      </section>

      <div v-if="!showEmpty" class="topic-list-page__load-state">
        <DsButton
          v-if="hasMore"
          :label="loadingMore ? '加载中...' : '加载更多'"
          variant="secondary"
          :busy="loadingMore"
          @click="fetchTopics(false)"
        />
        <p v-else-if="topics.length">已经到底了</p>
      </div>

      <template #stateAction>
        <DsButton label="重新加载" @click="fetchTopics(true)" />
      </template>
    </ContentFeedTemplate>

    <AppBottomNav v-if="isMobile" class="fixed bottom-0 left-0 right-0 z-40" />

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
import { DsButton, DsCard, DsEmptyState, DsModal, DsTag } from "@/design-system";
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
  z-index: var(--ds-z-nav);
  border-bottom: 1px solid color-mix(in srgb, var(--ds-color-border-default) 88%, white);
  background: color-mix(in srgb, var(--ds-color-bg-surface) 94%, white);
  backdrop-filter: blur(12px);
}

.topic-list-page__mobile-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
  min-height: 4rem;
  padding: 0 var(--ds-layout-gutter-mobile);
}

.topic-list-page__eyebrow {
  margin: 0;
  font-size: var(--ds-font-size-xs);
  letter-spacing: var(--ds-letter-spacing-eyebrow);
  text-transform: uppercase;
  color: var(--ds-color-text-muted);
}

.topic-list-page__mobile-title,
.topic-list-page__title {
  margin: 0;
  color: var(--ds-color-text-primary);
}

.topic-list-page__title {
  margin-top: var(--ds-space-2);
  font-size: clamp(1.75rem, 2vw, 2.25rem);
  line-height: 1.15;
}

.topic-list-page__description {
  margin: var(--ds-space-3) 0 0;
  color: var(--ds-color-text-secondary);
  line-height: var(--ds-line-height-lg);
}

.topic-list-page__summary-shell--mobile,
.topic-list-page__grid--mobile,
.topic-list-page__empty {
  padding-top: 4.75rem;
}

.topic-list-page__intro,
.topic-list-page__intro-head {
  display: grid;
  gap: var(--ds-space-4);
}

.topic-list-page__summary-row {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-2);
}

.topic-list-page__grid {
  display: grid;
  gap: var(--ds-space-4);
}

.topic-list-page__load-state {
  display: flex;
  justify-content: center;
  padding-block: var(--ds-space-6);
}

.topic-list-page__load-state p {
  margin: 0;
  color: var(--ds-color-text-muted);
}

@media (min-width: 768px) {
  .topic-list-page__intro-head {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: start;
  }

  .topic-list-page__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1280px) {
  .topic-list-page__grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
