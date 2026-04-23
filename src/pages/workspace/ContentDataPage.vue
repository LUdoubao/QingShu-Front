<template>
  <WorkspaceOverviewTemplate
    :page-state="pageState"
    :state-title="stateTitle"
    :state-description="stateDescription"
  >
    <template #sidebar>
      <WorkspaceSidebar />
    </template>

    <template #header>
      <AppTopNav />
    </template>

    <section class="workspace-content-data-page">
      <WorkspacePageHeader
        eyebrow="Workspace Analytics"
        title="内容数据"
        description="在同一张工作台里观察总览指标和近 7 / 14 / 30 天趋势，判断内容表现是否持续稳定。"
      >
        <template #action>
          <DsButton label="返回创作者中心" variant="secondary" @click="goToCreatorCenter" />
        </template>
      </WorkspacePageHeader>

      <WorkspaceMetricCards :items="metricCards" />

      <WorkspaceTrendChartPanel
        :points="trendPoints"
        :metric-options="metricOptions"
        :selected-metrics="selectedMetrics"
        :active-range="activeRange"
        :loading="trendLoading"
        :error="trendError"
        @update:range="setActiveRange"
        @toggleMetric="toggleMetric"
        @retry="reloadTrend"
      />

      <DsCard title="数据说明" description="工作台默认展示累计概览和最近阶段趋势，帮助你快速判断内容节奏是否健康。">
        <div class="workspace-content-data-page__notes">
          <p>浏览量表示内容被用户看到的次数，点赞、评论和收藏表示互动量。</p>
          <p>趋势面板只会因为趋势接口失败而展示面板级错误，不会影响整页的总览数据浏览。</p>
          <p>平台统计存在短暂延迟，若刚刚发布内容或完成互动操作，建议稍后再刷新查看。</p>
        </div>
      </DsCard>
    </section>

    <template #stateAction>
      <DsButton label="重新加载" @click="reloadPage" />
    </template>
  </WorkspaceOverviewTemplate>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";
import { DsButton, DsCard } from "@/design-system";
import { useContentDataState } from "@/features/workspace-overview/useContentDataState";
import WorkspaceOverviewTemplate from "@/widgets/layout/WorkspaceOverviewTemplate.vue";
import WorkspaceSidebar from "@/widgets/layout/WorkspaceSidebar.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import WorkspaceMetricCards from "@/widgets/workspace/WorkspaceMetricCards.vue";
import WorkspacePageHeader from "@/widgets/workspace/WorkspacePageHeader.vue";
import WorkspaceTrendChartPanel from "@/widgets/workspace/WorkspaceTrendChartPanel.vue";

defineOptions({
  name: "ContentDataPage"
});

const router = useRouter();
const {
  trendPoints,
  metricCards,
  metricOptions,
  selectedMetrics,
  activeRange,
  trendLoading,
  trendError,
  pageState,
  stateTitle,
  stateDescription,
  reloadPage,
  reloadTrend,
  setActiveRange,
  toggleMetric
} = useContentDataState();

const goToCreatorCenter = () => {
  router.push("/creator/center");
};
</script>

<style scoped>
.workspace-content-data-page {
  display: grid;
  gap: var(--ds-space-6);
  max-width: 72rem;
  margin: 0 auto;
}

.workspace-content-data-page__notes {
  display: grid;
  gap: var(--ds-space-3);
  color: var(--ds-color-text-secondary);
  line-height: var(--ds-line-height-lg);
}

.workspace-content-data-page__notes p {
  margin: 0;
}
</style>
