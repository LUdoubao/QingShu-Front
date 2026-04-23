import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { fetchUserReportStatus } from "@/entities/report/api";
import type { UserReportStatusModel } from "@/entities/report/model";

type PageState = "loading" | "empty" | "error" | "forbidden" | "disabled" | "ready";

export const useUserReportDetailState = () => {
  const route = useRoute();
  const loading = ref(false);
  const error = ref("");
  const detail = ref<UserReportStatusModel | null>(null);

  const reportId = computed(() => route.params.id as string | undefined);
  const pageState = computed<PageState>(() => {
    if (loading.value) return "loading";
    if (error.value) return "error";
    if (!detail.value) return "empty";
    return "ready";
  });

  const stateTitle = computed(() => (error.value ? error.value : "未找到举报详情"));
  const stateDescription = computed(() => (error.value ? "请稍后重试。" : "当前举报记录不存在或已失效。"));

  const loadDetail = async () => {
    if (!reportId.value) {
      error.value = "缺少举报 ID";
      return;
    }

    loading.value = true;
    error.value = "";

    try {
      detail.value = await fetchUserReportStatus(reportId.value);
    } catch (requestError: any) {
      detail.value = null;
      error.value = requestError?.message || "举报详情加载失败";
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
