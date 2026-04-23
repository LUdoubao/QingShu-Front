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
        eyebrow="Workspace Admin Report Detail"
        title="举报处理"
        description="详情页统一展示举报信息、证据与处理结果，并仅保留通过 / 不通过两种审核动作。"
      />
      <WorkspaceReportSummaryBlock
        v-if="detail"
        :status="detail.status"
        :status-desc="detail.statusDesc"
        :report-id="detail.id"
        :target-type-name="detail.reportedTypeName"
        :target-id="detail.reportedId"
        :risk-level-name="detail.riskLevelName"
        :created-time="detail.createdTime"
      />
    </template>

    <template v-if="detail">
      <DsCard title="举报描述">
        <p class="admin-report-detail-page__text">{{ detail.description || "暂无描述" }}</p>
      </DsCard>

      <DsCard title="举报信息">
        <div class="admin-report-detail-page__rows">
          <div class="admin-report-detail-page__row">
            <span>被举报对象类型</span>
            <strong>{{ detail.reportedTypeName || "未知" }}</strong>
          </div>
          <div class="admin-report-detail-page__row">
            <span>被举报对象 ID</span>
            <strong>{{ detail.reportedId || "未知" }}</strong>
          </div>
          <div class="admin-report-detail-page__row">
            <span>举报分类</span>
            <strong>{{ [detail.firstCategoryName, detail.secondCategoryName, detail.thirdCategoryName].filter(Boolean).join(" / ") || "未分类" }}</strong>
          </div>
          <div class="admin-report-detail-page__row">
            <span>举报人 ID</span>
            <strong>{{ detail.userId || "未知" }}</strong>
          </div>
          <div v-if="detail.handleResult" class="admin-report-detail-page__row">
            <span>处理结果</span>
            <strong>{{ detail.handleResult }}</strong>
          </div>
          <div v-if="detail.handleTime" class="admin-report-detail-page__row">
            <span>处理时间</span>
            <strong>{{ detail.handleTime }}</strong>
          </div>
        </div>
      </DsCard>

      <WorkspaceEvidenceGallery :urls="detail.evidenceUrls" title="举报证据" description="点击图片可放大预览。" />
    </template>

    <template #footer>
      <div class="admin-report-detail-page__footer">
        <DsButton label="返回列表" variant="secondary" @click="router.back()" />
        <DsButton v-if="detail && detail.reportedType === 1" label="查看被举报内容" variant="ghost" @click="goToTargetDetail" />
        <DsButton v-if="detail && detail.reportedType === 2" label="查看被举报用户" variant="ghost" @click="goToTargetDetail" />
        <DsButton v-if="canReview" label="处理举报" @click="openReviewModal" />
      </div>
    </template>

    <template #stateAction>
      <DsButton label="重新加载" @click="loadDetail" />
    </template>
  </WorkspaceDetailTemplate>

  <WorkspaceReportReviewModal
    :open="reviewModalOpen"
    :review-result="reviewResult"
    :review-opinion="reviewOpinion"
    :busy="submitting"
    @close="closeReviewModal"
    @confirm="submitReview"
    @update:reviewResult="reviewResult = $event"
    @update:reviewOpinion="reviewOpinion = $event"
  />
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import { DsButton, DsCard } from "@/design-system";
import { useAdminReportDetailState } from "@/features/workspace-report/useAdminReportDetailState";
import WorkspaceDetailTemplate from "@/widgets/layout/WorkspaceDetailTemplate.vue";
import WorkspaceSidebar from "@/widgets/layout/WorkspaceSidebar.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import WorkspaceEvidenceGallery from "@/widgets/workspace/WorkspaceEvidenceGallery.vue";
import WorkspacePageHeader from "@/widgets/workspace/WorkspacePageHeader.vue";
import WorkspaceReportReviewModal from "@/widgets/workspace/WorkspaceReportReviewModal.vue";
import WorkspaceReportSummaryBlock from "@/widgets/workspace/WorkspaceReportSummaryBlock.vue";

defineOptions({
  name: "AdminReportDetailPage"
});

const router = useRouter();
const {
  detail,
  pageState,
  stateTitle,
  stateDescription,
  canReview,
  reviewModalOpen,
  reviewResult,
  reviewOpinion,
  submitting,
  loadDetail,
  openReviewModal,
  closeReviewModal,
  submitReview
} = useAdminReportDetailState();

const goToTargetDetail = () => {
  if (!detail.value) return;
  if (detail.value.reportedType === 1) {
    router.push(`/quotes/${detail.value.reportedId}`);
    return;
  }
  if (detail.value.reportedType === 2) {
    router.push(`/user/profile/${detail.value.reportedId}`);
  }
};
</script>

<style scoped>
.admin-report-detail-page__text {
  margin: 0;
  color: var(--ds-color-text-secondary);
  line-height: var(--ds-line-height-lg);
}

.admin-report-detail-page__rows {
  display: grid;
  gap: var(--ds-space-3);
}

.admin-report-detail-page__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
}

.admin-report-detail-page__row span {
  color: var(--ds-color-text-secondary);
}

.admin-report-detail-page__footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--ds-space-3);
}
</style>
