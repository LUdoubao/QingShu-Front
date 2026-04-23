<template>
  <WorkspaceListTemplate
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

    <template #toolbar>
      <DsCard class="user-report-list-page__toolbar">
        <div class="user-report-list-page__filters">
          <button
            v-for="item in filterOptions"
            :key="item.value"
            class="user-report-list-page__filter"
            :class="{ 'user-report-list-page__filter--active': status === item.value }"
            type="button"
            @click="changeStatus(item.value)"
          >
            {{ item.label }}
          </button>
        </div>
      </DsCard>
    </template>

    <WorkspacePageHeader
      eyebrow="Workspace Reports"
      title="我的举报记录"
      description="查看自己提交的举报状态与处理结果，列表按返回行为保留滚动位置和已加载内容。"
    />

    <WorkspaceReportList
      :records="records"
      :loading="loading"
      :show-loading-more="loadingMore"
      :show-end-text="!hasMore && records.length > 0"
      empty-title="暂无举报记录"
      empty-description="当前状态下没有可展示的举报记录。"
      @openDetail="openDetail"
    />

    <template #stateAction>
      <DsButton label="重新加载" @click="reload" />
    </template>
  </WorkspaceListTemplate>
</template>

<script setup lang="ts">
import { DsButton, DsCard } from "@/design-system";
import { useUserReportListState } from "@/features/workspace-report/useUserReportListState";
import WorkspaceListTemplate from "@/widgets/layout/WorkspaceListTemplate.vue";
import WorkspaceSidebar from "@/widgets/layout/WorkspaceSidebar.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import WorkspacePageHeader from "@/widgets/workspace/WorkspacePageHeader.vue";
import WorkspaceReportList from "@/widgets/workspace/WorkspaceReportList.vue";

defineOptions({
  name: "UserReportListPage"
});

const filterOptions = [
  { label: "全部", value: "" },
  { label: "待审核", value: "0" },
  { label: "处理中", value: "1" },
  { label: "审核通过", value: "2" },
  { label: "审核不通过", value: "3" },
  { label: "待复核", value: "4" }
];

const { records, status, loading, loadingMore, hasMore, pageState, stateTitle, stateDescription, reload, changeStatus, openDetail } =
  useUserReportListState();
</script>

<style scoped>
.user-report-list-page__filters {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-2);
}

.user-report-list-page__filter {
  min-height: 2.25rem;
  padding: 0 var(--ds-space-3);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-pill);
  background: var(--ds-color-bg-surface);
  color: var(--ds-color-text-secondary);
  cursor: pointer;
}

.user-report-list-page__filter--active {
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 32%, white);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 10%, white);
  color: var(--ds-color-brand-primary);
}
</style>
