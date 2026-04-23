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

    <section class="workspace-creator-center-page">
      <WorkspacePageHeader
        eyebrow="Workspace Overview"
        title="创作者中心"
        description="集中查看创作概览和近期发布表现，先判断整体状态，再决定是否继续深入内容数据。"
      >
        <template #action>
          <DsButton label="查看内容数据" @click="goToContentData" />
        </template>
      </WorkspacePageHeader>

      <WorkspaceMetricCards :items="metricCards" />

      <WorkspaceRecentQuoteList :records="recentQuotes" />
    </section>

    <template #stateAction>
      <DsButton label="重新加载" @click="reload" />
    </template>
  </WorkspaceOverviewTemplate>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";
import { DsButton } from "@/design-system";
import { useCreatorCenterState } from "@/features/workspace-overview/useCreatorCenterState";
import WorkspaceOverviewTemplate from "@/widgets/layout/WorkspaceOverviewTemplate.vue";
import WorkspaceSidebar from "@/widgets/layout/WorkspaceSidebar.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import WorkspaceMetricCards from "@/widgets/workspace/WorkspaceMetricCards.vue";
import WorkspacePageHeader from "@/widgets/workspace/WorkspacePageHeader.vue";
import WorkspaceRecentQuoteList from "@/widgets/workspace/WorkspaceRecentQuoteList.vue";

defineOptions({
  name: "CreatorCenterPage"
});

const router = useRouter();
const { recentQuotes, metricCards, pageState, stateTitle, stateDescription, reload } = useCreatorCenterState();

const goToContentData = () => {
  router.push("/content/data");
};
</script>

<style scoped>
.workspace-creator-center-page {
  display: grid;
  gap: var(--ds-space-6);
  max-width: 72rem;
  margin: 0 auto;
}
</style>
