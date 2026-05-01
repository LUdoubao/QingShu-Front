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
      <DsCard class="quote-manager-page__toolbar">
        <div>
          <strong>当前筛选</strong>
          <p>{{ selectedFilterSummary || "未应用筛选条件，当前展示全部引文内容。" }}</p>
        </div>
        <DsButton label="打开筛选面板" variant="secondary" size="sm" class="quote-manager-page__drawer-trigger" @click="filterDrawerOpen = true" />
      </DsCard>
    </template>

    <WorkspacePageHeader
      eyebrow="内容运营"
      title="引文管理"
      description="按分类和标签筛选引文内容，集中处理编辑、删除和状态维护等管理操作。"
    />

    <section class="quote-manager-page__layout">
      <aside class="quote-manager-page__sidebar">
        <div class="quote-manager-page__sidebar-sticky">
          <WorkspaceQuoteFilterSidebar
            :categories="categories"
            :tags="tags"
            :category-keyword="categoryKeyword"
            :tag-keyword="tagKeyword"
            :selected-category-id="selectedCategoryId"
            :selected-tag-ids="selectedTagIds"
            :category-loading="categoryLoading"
            :tag-loading="tagLoading"
            @update:categoryKeyword="categoryKeyword = $event"
            @update:tagKeyword="tagKeyword = $event"
            @toggleCategory="toggleCategory"
            @toggleTag="toggleTag"
            @clearCategory="clearCategory"
            @clearTags="clearTags"
            @clearAll="clearAll"
          />
        </div>
      </aside>

      <div class="quote-manager-page__content">
        <WorkspaceManagedQuoteList
          mode="manager"
          :records="records"
          :loading="loading"
          :pending-action-id="actionBusyId"
          :pending-action-type="actionBusyType"
          :show-empty-action="Boolean(selectedCategoryId) || selectedTagIds.length > 0"
          empty-title="没有匹配的引文内容"
          empty-description="当前分类与标签组合下没有结果，试试清空筛选后重新查看。"
          @edit="goToEdit"
          @delete="requestDelete"
          @clearFilters="clearAll"
        />
      </div>
    </section>

    <template v-if="pages > 1" #footer>
      <WorkspacePagination :current="current" :pages="pages" :total="total" @change="changePage" />
    </template>

    <template #stateAction>
      <DsButton label="重新加载" @click="reload" />
    </template>
  </WorkspaceListTemplate>

  <WorkspaceFilterDrawer :open="filterDrawerOpen" title="筛选条件" @close="filterDrawerOpen = false">
    <WorkspaceQuoteFilterSidebar
      :categories="categories"
      :tags="tags"
      :category-keyword="categoryKeyword"
      :tag-keyword="tagKeyword"
      :selected-category-id="selectedCategoryId"
      :selected-tag-ids="selectedTagIds"
      :category-loading="categoryLoading"
      :tag-loading="tagLoading"
      @update:categoryKeyword="categoryKeyword = $event"
      @update:tagKeyword="tagKeyword = $event"
      @toggleCategory="toggleCategory"
      @toggleTag="toggleTag"
      @clearCategory="clearCategory"
      @clearTags="clearTags"
      @clearAll="clearAll"
    />
  </WorkspaceFilterDrawer>

  <WorkspaceConfirmModal
    :open="confirmOpen"
    title="删除引文"
    description="删除后不可恢复，该条引文会从管理列表中移除。"
    confirm-label="确认删除"
    confirm-variant="danger"
    :busy="Boolean(actionBusyId)"
    @close="closeConfirm"
    @confirm="executeDelete"
  />
</template>

<script setup lang="ts">
import { DsButton, DsCard } from "@/design-system";
import { useQuoteManagerState } from "@/features/workspace-list/useQuoteManagerState";
import WorkspaceListTemplate from "@/widgets/layout/WorkspaceListTemplate.vue";
import WorkspaceSidebar from "@/widgets/layout/WorkspaceSidebar.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import WorkspaceConfirmModal from "@/widgets/workspace/WorkspaceConfirmModal.vue";
import WorkspaceFilterDrawer from "@/widgets/workspace/WorkspaceFilterDrawer.vue";
import WorkspaceManagedQuoteList from "@/widgets/workspace/WorkspaceManagedQuoteList.vue";
import WorkspacePageHeader from "@/widgets/workspace/WorkspacePageHeader.vue";
import WorkspacePagination from "@/widgets/workspace/WorkspacePagination.vue";
import WorkspaceQuoteFilterSidebar from "@/widgets/workspace/WorkspaceQuoteFilterSidebar.vue";

defineOptions({
  name: "QuoteManagerPage"
});

const {
  records,
  total,
  current,
  pages,
  categories,
  tags,
  categoryKeyword,
  tagKeyword,
  selectedCategoryId,
  selectedTagIds,
  selectedFilterSummary,
  categoryLoading,
  tagLoading,
  filterDrawerOpen,
  confirmOpen,
  actionBusyId,
  actionBusyType,
  loading,
  pageState,
  stateTitle,
  stateDescription,
  reload,
  changePage,
  toggleCategory,
  toggleTag,
  clearCategory,
  clearTags,
  clearAll,
  goToEdit,
  requestDelete,
  closeConfirm,
  executeDelete
} = useQuoteManagerState();
</script>

<style scoped>
.quote-manager-page__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-4);
}

.quote-manager-page__toolbar strong,
.quote-manager-page__toolbar p {
  display: block;
}

.quote-manager-page__toolbar strong {
  color: var(--ds-color-text-primary);
}

.quote-manager-page__toolbar p {
  margin: var(--ds-space-1) 0 0;
  color: var(--ds-color-text-secondary);
}

.quote-manager-page__drawer-trigger {
  display: inline-flex;
}

.quote-manager-page__layout {
  display: grid;
  gap: var(--ds-space-6);
}

.quote-manager-page__sidebar {
  display: none;
}

@media (min-width: 1024px) {
  .quote-manager-page__layout {
    grid-template-columns: 18rem minmax(0, 1fr);
  }

  .quote-manager-page__sidebar {
    display: block;
  }

  .quote-manager-page__sidebar-sticky {
    position: sticky;
    top: var(--ds-top-nav-offset);
  }

  .quote-manager-page__drawer-trigger {
    display: none;
  }
}
</style>
