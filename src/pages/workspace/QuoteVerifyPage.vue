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

    <WorkspacePageHeader
      eyebrow="Workspace Verify"
      title="内容审核"
      description="集中查看待审核引文，基于当前真实数据完成通过或拒绝操作。"
    />

    <WorkspaceMetricCards :items="summaryCards" />

    <DsCard title="审核说明" description="这里只展示真实可得数据，不再补充旧页面里的硬编码统计。">
      <div class="quote-verify-page__guide">
        <p>审核时优先核对内容是否符合社区规范，并确认作者与来源信息是否准确。</p>
        <p>标签应与内容主题一致；通过或拒绝后，列表会即时移除该条记录或重新拉取当前页。</p>
      </div>
    </DsCard>

    <WorkspaceVerifyQuoteList
      :records="records"
      :loading="loading"
      :processing-id="processingId"
      :processing-action="processingAction"
      @approve="approve"
      @reject="reject"
    />

    <template v-if="pages > 1" #footer>
      <WorkspacePagination :current="current" :pages="pages" :total="total" @change="changePage" />
    </template>

    <template #stateAction>
      <DsButton label="重新加载" @click="reload" />
    </template>
  </WorkspaceListTemplate>
</template>

<script setup lang="ts">
import { DsButton, DsCard } from "@/design-system";
import { useQuoteVerifyState } from "@/features/workspace-list/useQuoteVerifyState";
import WorkspaceListTemplate from "@/widgets/layout/WorkspaceListTemplate.vue";
import WorkspaceSidebar from "@/widgets/layout/WorkspaceSidebar.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import WorkspaceMetricCards from "@/widgets/workspace/WorkspaceMetricCards.vue";
import WorkspacePageHeader from "@/widgets/workspace/WorkspacePageHeader.vue";
import WorkspacePagination from "@/widgets/workspace/WorkspacePagination.vue";
import WorkspaceVerifyQuoteList from "@/widgets/workspace/WorkspaceVerifyQuoteList.vue";

defineOptions({
  name: "QuoteVerifyPage"
});

const {
  records,
  total,
  current,
  pages,
  loading,
  processingId,
  processingAction,
  summaryCards,
  pageState,
  stateTitle,
  stateDescription,
  reload,
  changePage,
  approve,
  reject
} = useQuoteVerifyState();
</script>

<style scoped>
.quote-verify-page__guide {
  display: grid;
  gap: var(--ds-space-3);
  color: var(--ds-color-text-secondary);
  line-height: var(--ds-line-height-lg);
}

.quote-verify-page__guide p {
  margin: 0;
}
</style>
