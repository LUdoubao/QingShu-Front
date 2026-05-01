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
      <DsCard v-if="categoriesError" class="admin-report-list-page__warning">
        <p>{{ categoriesError }}，已回退为无分类筛选模式。</p>
      </DsCard>
      <WorkspaceReportFilterPanel
        :categories="categories"
        :draft-filters="draftFilters"
        @updateFilter="updateFilter"
        @apply="applyFilters"
        @clear="clearFilters"
      />
      <DsCard v-if="appliedSummary">
        <p class="admin-report-list-page__summary">{{ appliedSummary }}</p>
      </DsCard>
    </template>

    <WorkspacePageHeader
      eyebrow="风控处理"
      title="举报管理"
      description="管理员列表开放状态、对象类型、风险、分类和时间筛选，结果统一通过 Apply / Clear 驱动。"
    />

    <WorkspaceReportList
      :records="records"
      :loading="loading"
      :show-risk="true"
      empty-title="暂无举报管理记录"
      empty-description="当前筛选条件下没有可处理的举报记录。"
      @openDetail="openDetail"
    />

    <template v-if="totalPages > 1" #footer>
      <WorkspacePagination :current="pageNum" :pages="totalPages" :total="total" @change="changePage" />
    </template>

    <template #stateAction>
      <DsButton label="重新加载" @click="reload" />
    </template>
  </WorkspaceListTemplate>
</template>

<script setup lang="ts">
import { DsButton, DsCard } from "@/design-system";
import { useAdminReportListState } from "@/features/workspace-report/useAdminReportListState";
import WorkspaceListTemplate from "@/widgets/layout/WorkspaceListTemplate.vue";
import WorkspaceSidebar from "@/widgets/layout/WorkspaceSidebar.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import WorkspacePageHeader from "@/widgets/workspace/WorkspacePageHeader.vue";
import WorkspacePagination from "@/widgets/workspace/WorkspacePagination.vue";
import WorkspaceReportFilterPanel from "@/widgets/workspace/WorkspaceReportFilterPanel.vue";
import WorkspaceReportList from "@/widgets/workspace/WorkspaceReportList.vue";

defineOptions({
  name: "AdminReportListPage"
});

const {
  records,
  categories,
  categoriesError,
  loading,
  pageState,
  pageNum,
  total,
  totalPages,
  draftFilters,
  appliedSummary,
  stateTitle,
  stateDescription,
  reload,
  updateFilter,
  applyFilters,
  clearFilters,
  changePage,
  openDetail
} = useAdminReportListState();
</script>

<style scoped>
.admin-report-list-page__summary {
  margin: 0;
  color: var(--ds-color-text-secondary);
}

.admin-report-list-page__warning {
  border: 1px solid color-mix(in srgb, var(--ds-color-warning) 30%, white);
  background: color-mix(in srgb, var(--ds-color-warning) 10%, white);
}

.admin-report-list-page__warning p {
  margin: 0;
  color: var(--ds-color-text-secondary);
}
</style>
