import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { handleAdminReportReview, fetchAdminReportDetail } from "@/entities/report/api";
import type { ReportRecordModel } from "@/entities/report/model";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { showToast } from "@/utils/toast";

type PageState = "loading" | "empty" | "error" | "forbidden" | "disabled" | "ready";

export const useAdminReportDetailState = () => {
  const route = useRoute();
  const { user } = useAuthSession();

  const loading = ref(false);
  const error = ref("");
  const detail = ref<ReportRecordModel | null>(null);
  const reviewModalOpen = ref(false);
  const reviewResult = ref<number | null>(null);
  const reviewOpinion = ref("");
  const submitting = ref(false);

  const reportId = computed(() => route.params.id as string | undefined);
  const pageState = computed<PageState>(() => {
    if (loading.value) return "loading";
    if (error.value) return "error";
    if (!detail.value) return "empty";
    return "ready";
  });

  const stateTitle = computed(() => (error.value ? error.value : "未找到举报详情"));
  const stateDescription = computed(() => (error.value ? "请稍后重试。" : "当前举报记录不存在或已失效。"));
  const canReview = computed(() => detail.value?.status === 0);

  const loadDetail = async () => {
    if (!reportId.value) {
      error.value = "缺少举报 ID";
      return;
    }

    loading.value = true;
    error.value = "";

    try {
      detail.value = await fetchAdminReportDetail(reportId.value);
    } catch (requestError: any) {
      detail.value = null;
      error.value = requestError?.message || "举报详情加载失败";
    } finally {
      loading.value = false;
    }
  };

  const openReviewModal = () => {
    reviewResult.value = null;
    reviewOpinion.value = "";
    reviewModalOpen.value = true;
  };

  const closeReviewModal = () => {
    reviewModalOpen.value = false;
    reviewResult.value = null;
    reviewOpinion.value = "";
  };

  const submitReview = async () => {
    if (!detail.value || !reportId.value || !reviewResult.value) return;
    if (!user.value?.id) {
      showToast("缺少当前用户信息");
      return;
    }

    submitting.value = true;

    try {
      await handleAdminReportReview({
        reportId: reportId.value,
        reportedId: detail.value.reportedId,
        reportedType: Number(detail.value.reportedType),
        reviewerId: user.value.id,
        reviewResult: reviewResult.value,
        reviewOpinion: reviewOpinion.value.trim()
      });

      showToast("处理成功");
      closeReviewModal();
      await loadDetail();
    } catch (requestError: any) {
      showToast(requestError?.message || "处理失败，请稍后重试");
    } finally {
      submitting.value = false;
    }
  };

  onMounted(() => {
    void loadDetail();
  });

  return {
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
  };
};
