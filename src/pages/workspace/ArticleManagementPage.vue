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
      <WorkspaceStatusSearchToolbar
        :status-items="statusItems"
        :active-status="activeStatus"
        :keyword="keyword"
        placeholder="请输入内容关键字"
        @changeStatus="changeStatus"
        @update:keyword="keyword = $event"
        @search="submitSearch"
        @clear="clearSearch"
      />
    </template>

    <WorkspacePageHeader
      eyebrow="Workspace Articles"
      title="文章管理"
      description="统一管理已发布、审核中、未通过、草稿和已下架内容，并保留单条内容分析入口。"
    />

    <WorkspaceManagedQuoteList
      :records="records"
      :loading="loading"
      :pending-action-id="actionBusyId"
      :pending-action-type="actionBusyType"
      :show-empty-action="activeStatus !== 'all' || Boolean(keyword.trim())"
      empty-title="当前筛选下没有文章"
      empty-description="试试切换状态或搜索关键字，查看其他内容。"
      @edit="goToEdit"
      @detail="goToDetail"
      @analytics="openAnalytics"
      @delete="requestDelete"
      @offline="requestOffline"
      @online="requestOnline"
      @clearFilters="resetFilters"
    />

    <template v-if="pages > 1" #footer>
      <WorkspacePagination :current="current" :pages="pages" :total="total" @change="changePage" />
    </template>

    <template #stateAction>
      <DsButton label="重新加载" @click="reload" />
    </template>
  </WorkspaceListTemplate>

  <WorkspaceConfirmModal
    :open="confirmOpen"
    :title="confirmTitle"
    :description="confirmDescription"
    :confirm-label="confirmLabel"
    :confirm-variant="confirmVariant"
    :busy="Boolean(actionBusyId)"
    @close="closeConfirm"
    @confirm="executeConfirm"
  />

  <WorkspaceQuoteAnalyticsModal
    :open="analyticsOpen"
    :quote-id="analyticsQuoteId"
    :quote-title="analyticsQuoteTitle"
    @close="closeAnalytics"
  />
</template>

<script setup lang="ts">
import { DsButton } from "@/design-system";
import { useArticleManagementState } from "@/features/workspace-list/useArticleManagementState";
import WorkspaceListTemplate from "@/widgets/layout/WorkspaceListTemplate.vue";
import WorkspaceSidebar from "@/widgets/layout/WorkspaceSidebar.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import WorkspaceConfirmModal from "@/widgets/workspace/WorkspaceConfirmModal.vue";
import WorkspaceManagedQuoteList from "@/widgets/workspace/WorkspaceManagedQuoteList.vue";
import WorkspacePageHeader from "@/widgets/workspace/WorkspacePageHeader.vue";
import WorkspacePagination from "@/widgets/workspace/WorkspacePagination.vue";
import WorkspaceQuoteAnalyticsModal from "@/widgets/workspace/WorkspaceQuoteAnalyticsModal.vue";
import WorkspaceStatusSearchToolbar from "@/widgets/workspace/WorkspaceStatusSearchToolbar.vue";

defineOptions({
  name: "ArticleManagementPage"
});

const {
  records,
  total,
  current,
  pages,
  keyword,
  activeStatus,
  statusItems,
  pageState,
  stateTitle,
  stateDescription,
  confirmOpen,
  confirmTitle,
  confirmDescription,
  confirmLabel,
  confirmVariant,
  actionBusyId,
  actionBusyType,
  analyticsOpen,
  analyticsQuoteId,
  analyticsQuoteTitle,
  loading,
  reload,
  submitSearch,
  clearSearch,
  resetFilters,
  changeStatus,
  changePage,
  goToEdit,
  goToDetail,
  openAnalytics,
  closeAnalytics,
  requestDelete,
  requestOffline,
  requestOnline,
  closeConfirm,
  executeConfirm
} = useArticleManagementState();
</script>
