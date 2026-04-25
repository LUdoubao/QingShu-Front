import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import {
  deleteQuotes,
  fetchQuoteStatusSummary,
  fetchWorkspaceArticlePage,
  updateQuoteShelfStatus
} from "@/entities/quote/api";
import type { QuoteStatusFilterKey, QuoteStatusSummaryModel, WorkspaceManagedQuoteModel } from "@/entities/quote/model";
import { showToast } from "@/shared/lib/toast";

type PageState = "loading" | "empty" | "error" | "forbidden" | "disabled" | "ready";
type ConfirmAction = "delete" | "offline" | "online" | null;

const STATUS_VALUE_MAP: Record<QuoteStatusFilterKey, number | null> = {
  all: null,
  auditPass: 1,
  auditWait: 0,
  auditReject: 4,
  offShelf: 5,
  draft: 3,
  block: 2
};

const emptySummary = (): QuoteStatusSummaryModel => ({
  allCount: 0,
  auditPassCount: 0,
  auditWaitCount: 0,
  auditRejectCount: 0,
  offShelfCount: 0,
  blockCount: 0,
  draftCount: 0
});

export const useArticleManagementState = () => {
  const router = useRouter();
  const loading = ref(false);
  const error = ref("");
  const records = ref<WorkspaceManagedQuoteModel[]>([]);
  const total = ref(0);
  const current = ref(1);
  const size = ref(10);
  const pages = ref(1);
  const keyword = ref("");
  const activeStatus = ref<QuoteStatusFilterKey>("all");
  const statusSummary = ref<QuoteStatusSummaryModel>(emptySummary());
  const confirmOpen = ref(false);
  const confirmTitle = ref("");
  const confirmDescription = ref("");
  const confirmLabel = ref("确认");
  const confirmVariant = ref<"primary" | "secondary" | "ghost" | "danger">("primary");
  const confirmAction = ref<ConfirmAction>(null);
  const confirmTargetId = ref<number | string | null>(null);
  const actionBusyId = ref<number | string | null>(null);
  const actionBusyType = ref("");
  const analyticsOpen = ref(false);
  const analyticsQuoteId = ref<number | string | null>(null);
  const analyticsQuoteTitle = ref("");

  const pageState = computed<PageState>(() => {
    if (loading.value && !records.value.length) return "loading";
    if (error.value && !records.value.length) return "error";
    return "ready";
  });

  const stateTitle = computed(() => (error.value ? error.value : "暂无文章数据"));
  const stateDescription = computed(() =>
    error.value ? "请稍后重试。" : "发布内容后，这里会展示文章列表和操作入口。"
  );

  const statusItems = computed(() => [
    { key: "all", label: "全部", count: statusSummary.value.allCount },
    { key: "auditPass", label: "已发布", count: statusSummary.value.auditPassCount },
    { key: "auditWait", label: "审核中", count: statusSummary.value.auditWaitCount },
    { key: "auditReject", label: "未通过", count: statusSummary.value.auditRejectCount },
    { key: "offShelf", label: "已下架", count: statusSummary.value.offShelfCount },
    { key: "draft", label: "草稿", count: statusSummary.value.draftCount },
    { key: "block", label: "已屏蔽", count: statusSummary.value.blockCount }
  ]);

  const loadSummary = async () => {
    try {
      statusSummary.value = await fetchQuoteStatusSummary();
    } catch (summaryError) {
      console.error("fetchQuoteStatusSummary failed", summaryError);
    }
  };

  const loadRecords = async () => {
    loading.value = true;
    error.value = "";

    try {
      const payload = await fetchWorkspaceArticlePage({
        page: current.value,
        size: size.value,
        quoteKeyword: keyword.value.trim(),
        status: STATUS_VALUE_MAP[activeStatus.value]
      });

      records.value = payload.records;
      total.value = payload.total;
      current.value = payload.current;
      size.value = payload.size;
      pages.value = payload.pages;
    } catch (requestError: any) {
      records.value = [];
      total.value = 0;
      pages.value = 1;
      error.value = requestError?.message || "文章列表加载失败";
    } finally {
      loading.value = false;
    }
  };

  const reload = async () => {
    await Promise.all([loadSummary(), loadRecords()]);
  };

  const submitSearch = async () => {
    current.value = 1;
    await loadRecords();
  };

  const clearSearch = async () => {
    keyword.value = "";
    current.value = 1;
    await loadRecords();
  };

  const resetFilters = async () => {
    keyword.value = "";
    activeStatus.value = "all";
    current.value = 1;
    await loadRecords();
  };

  const changeStatus = async (value: string) => {
    activeStatus.value = value as QuoteStatusFilterKey;
    current.value = 1;
    await loadRecords();
  };

  const changePage = async (page: number) => {
    if (page < 1 || page > pages.value) return;
    current.value = page;
    await loadRecords();
  };

  const goToEdit = (quoteId: number | string) => {
    router.push(`/quotes/edit/${quoteId}`);
  };

  const goToDetail = (quoteId: number | string) => {
    router.push(`/quotes/${quoteId}`);
  };

  const openAnalytics = (quoteId: number | string) => {
    const record = records.value.find((item) => String(item.id) === String(quoteId));
    analyticsQuoteId.value = quoteId;
    analyticsQuoteTitle.value = record?.title || "";
    analyticsOpen.value = true;
  };

  const closeAnalytics = () => {
    analyticsOpen.value = false;
    analyticsQuoteId.value = null;
    analyticsQuoteTitle.value = "";
  };

  const openConfirm = (action: ConfirmAction, quoteId: number | string) => {
    confirmAction.value = action;
    confirmTargetId.value = quoteId;
    confirmOpen.value = true;

    if (action === "delete") {
      confirmTitle.value = "删除内容";
      confirmDescription.value = "删除后不可恢复，该内容会从工作台列表中移除。";
      confirmLabel.value = "确认删除";
      confirmVariant.value = "danger";
      return;
    }

    if (action === "offline") {
      confirmTitle.value = "下架内容";
      confirmDescription.value = "下架后用户将无法在前台继续看到这条内容。";
      confirmLabel.value = "确认下架";
      confirmVariant.value = "danger";
      return;
    }

    confirmTitle.value = "重新上架内容";
    confirmDescription.value = "重新上架后，内容会恢复前台可见状态。";
    confirmLabel.value = "确认上架";
    confirmVariant.value = "primary";
  };

  const closeConfirm = () => {
    confirmOpen.value = false;
    confirmAction.value = null;
    confirmTargetId.value = null;
  };

  const executeConfirm = async () => {
    if (!confirmAction.value || confirmTargetId.value == null) return;

    actionBusyId.value = confirmTargetId.value;
    actionBusyType.value = confirmAction.value;

    try {
      if (confirmAction.value === "delete") {
        await deleteQuotes([confirmTargetId.value]);
        showToast("删除成功");
      }

      if (confirmAction.value === "offline") {
        await updateQuoteShelfStatus(confirmTargetId.value, 5);
        showToast("下架成功");
      }

      if (confirmAction.value === "online") {
        await updateQuoteShelfStatus(confirmTargetId.value, 1);
        showToast("重新上架成功");
      }

      closeConfirm();
      await reload();
    } catch (requestError: any) {
      showToast(requestError?.message || "操作失败，请稍后重试");
    } finally {
      actionBusyId.value = null;
      actionBusyType.value = "";
    }
  };

  onMounted(() => {
    void reload();
  });

  return {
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
    requestDelete: (quoteId: number | string) => openConfirm("delete", quoteId),
    requestOffline: (quoteId: number | string) => openConfirm("offline", quoteId),
    requestOnline: (quoteId: number | string) => openConfirm("online", quoteId),
    closeConfirm,
    executeConfirm
  };
};
