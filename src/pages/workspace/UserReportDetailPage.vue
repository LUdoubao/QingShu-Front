<template>
  <WorkspaceDetailTemplate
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

    <template #summary>
      <WorkspacePageHeader
        eyebrow="Workspace Report Detail"
        title="举报详情"
        description="只展示用户可查询到的举报状态信息，不补充后端未返回的字段。"
      />
      <WorkspaceReportSummaryBlock
        v-if="detail"
        :status="detail.status"
        :status-desc="detail.statusDesc"
        :report-id="detail.reportId"
        :created-time="detail.createdTime"
      />
    </template>

    <template v-if="detail">
      <DsCard title="举报描述">
        <p class="user-report-detail-page__text">{{ detail.description || "暂无描述" }}</p>
      </DsCard>

      <DsCard title="处理结果">
        <div class="user-report-detail-page__rows">
          <div class="user-report-detail-page__row">
            <span>当前状态</span>
            <strong>{{ detail.statusDesc || "未知状态" }}</strong>
          </div>
          <div class="user-report-detail-page__row">
            <span>处理结果</span>
            <strong>{{ detail.handleResult || "暂无处理结果" }}</strong>
          </div>
          <div v-if="detail.handleTime" class="user-report-detail-page__row">
            <span>处理时间</span>
            <strong>{{ detail.handleTime }}</strong>
          </div>
        </div>
      </DsCard>

      <WorkspaceEvidenceGallery :urls="detail.evidenceUrls" title="举报证据" description="点击图片可放大预览。" />
    </template>

    <template #footer>
      <DsButton label="返回列表" variant="secondary" @click="router.back()" />
    </template>

    <template #stateAction>
      <DsButton label="重新加载" @click="loadDetail" />
    </template>
  </WorkspaceDetailTemplate>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";
import { DsButton, DsCard } from "@/design-system";
import { useUserReportDetailState } from "@/features/workspace-report/useUserReportDetailState";
import WorkspaceDetailTemplate from "@/widgets/layout/WorkspaceDetailTemplate.vue";
import WorkspaceSidebar from "@/widgets/layout/WorkspaceSidebar.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import WorkspaceEvidenceGallery from "@/widgets/workspace/WorkspaceEvidenceGallery.vue";
import WorkspacePageHeader from "@/widgets/workspace/WorkspacePageHeader.vue";
import WorkspaceReportSummaryBlock from "@/widgets/workspace/WorkspaceReportSummaryBlock.vue";

defineOptions({
  name: "UserReportDetailPage"
});

const router = useRouter();
const { detail, pageState, stateTitle, stateDescription, loadDetail } = useUserReportDetailState();
</script>

<style scoped>
.user-report-detail-page__text {
  margin: 0;
  color: var(--ds-color-text-secondary);
  line-height: var(--ds-line-height-lg);
}

.user-report-detail-page__rows {
  display: grid;
  gap: var(--ds-space-3);
}

.user-report-detail-page__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
}

.user-report-detail-page__row span {
  color: var(--ds-color-text-secondary);
}
</style>
