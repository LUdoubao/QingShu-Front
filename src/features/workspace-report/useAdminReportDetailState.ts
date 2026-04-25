import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { handleAdminReportReview, fetchAdminReportDetail } from "@/entities/report/api";
import type { ReportRecordModel } from "@/entities/report/model";
import { isApiRequestError } from "@/shared/api";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { showToast } from "@/shared/lib/toast";

type PageState = "loading" | "empty" | "error" | "forbidden" | "disabled" | "ready";

export const useAdminReportDetailState = () => {
  const route = useRoute();
  const { user } = useAuthSession();

  const loading = ref(false);
  const detail = ref<ReportRecordModel | null>(null);
  const pageState = ref<PageState>("loading");
  const stateTitle = ref("");
  const stateDescription = ref("");
  const reviewModalOpen = ref(false);
  const reviewResult = ref<number | null>(null);
  const reviewOpinion = ref("");
  const submitting = ref(false);

  const reportId = computed(() => route.params.id as string | undefined);

  const setPageState = (nextState: PageState, title = "", description = "") => {
    pageState.value = nextState;
    stateTitle.value = title;
    stateDescription.value = description;
  };

  const applyRequestError = (requestError: unknown) => {
    if (isApiRequestError(requestError)) {
      if (requestError.errorCode === "USER_REPORT_NOT_FOUND" || requestError.errorCode === "USER_032") {
        setPageState("empty", "未找到举报详情", "当前举报记录不存在或已失效。");
        return;
      }

      if (requestError.errorCode === "USER_REPORT_NOT_AUTHORIZED" || requestError.errorCode === "USER_033") {
        setPageState("forbidden", "无权查看该举报", "当前账号无权查看这条举报详情。");
        return;
      }

      setPageState("error", requestError.message || "举报详情加载失败", "请稍后重试。");
      return;
    }

    setPageState("error", "举报详情加载失败", "请稍后重试。");
  };

  const canReview = computed(() => detail.value?.status === 0);

  const loadDetail = async () => {
    if (!reportId.value) {
      detail.value = null;
      setPageState("error", "缺少举报 ID", "请返回列表后重试。");
      return;
    }

    loading.value = true;
    setPageState("loading");

    try {
      detail.value = await fetchAdminReportDetail(reportId.value);
      setPageState("ready");
    } catch (requestError) {
      detail.value = null;
      applyRequestError(requestError);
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
