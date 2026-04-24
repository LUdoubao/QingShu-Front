import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { fetchUserReportStatus } from "@/entities/report/api";
import type { UserReportStatusModel } from "@/entities/report/model";
import { isApiRequestError } from "@/shared/api";

type PageState = "loading" | "empty" | "error" | "forbidden" | "disabled" | "ready";

export const useUserReportDetailState = () => {
  const route = useRoute();
  const loading = ref(false);
  const detail = ref<UserReportStatusModel | null>(null);
  const pageState = ref<PageState>("loading");
  const stateTitle = ref("");
  const stateDescription = ref("");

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

  const loadDetail = async () => {
    if (!reportId.value) {
      detail.value = null;
      setPageState("error", "缺少举报 ID", "请返回列表后重试。");
      return;
    }

    loading.value = true;
    setPageState("loading");

    try {
      detail.value = await fetchUserReportStatus(reportId.value);
      setPageState("ready");
    } catch (requestError) {
      detail.value = null;
      applyRequestError(requestError);
    } finally {
      loading.value = false;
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
    loadDetail
  };
};
