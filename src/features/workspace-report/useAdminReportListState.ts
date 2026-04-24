import { computed, nextTick, onMounted, ref } from "vue";
import { onBeforeRouteLeave, useRouter } from "vue-router";
import { fetchAdminReportPage, fetchReportCategoryTree } from "@/entities/report/api";
import type { ReportCategoryTreeNodeModel, ReportPageModel, ReportRecordModel } from "@/entities/report/model";

type PageState = "loading" | "empty" | "error" | "forbidden" | "disabled" | "ready";

const CACHE_KEY = "workspace:admin-report-list";

const defaultDraftFilters = () => ({
  status: null as number | null,
  reportedType: null as number | null,
  riskLevel: null as number | null,
  firstCategoryId: null as string | number | null,
  secondCategoryId: null as string | number | null,
  thirdCategoryId: null as string | number | null,
  startDate: "",
  endDate: ""
});

const toDateTimeRange = (date: string, end = false) => {
  if (!date) return undefined;
  return `${date}${end ? "T23:59:59" : "T00:00:00"}`;
};

export const useAdminReportListState = () => {
  const router = useRouter();
  const loading = ref(false);
  const error = ref("");
  const categoriesError = ref("");
  const records = ref<ReportRecordModel[]>([]);
  const categories = ref<ReportCategoryTreeNodeModel[]>([]);
  const pageNum = ref(1);
  const pageSize = ref(10);
  const total = ref(0);
  const totalPages = ref(1);
  const draftFilters = ref(defaultDraftFilters());
  const appliedFilters = ref(defaultDraftFilters());
  const pageState = ref<PageState>("loading");

  const readCache = () => {
    try {
      const raw = sessionStorage.getItem(CACHE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const clearCache = () => {
    sessionStorage.removeItem(CACHE_KEY);
  };

  const saveCache = () => {
    sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({
        pageNum: pageNum.value,
        pageSize: pageSize.value,
        total: total.value,
        totalPages: totalPages.value,
        draftFilters: draftFilters.value,
        appliedFilters: appliedFilters.value,
        records: records.value,
        scrollTop: window.scrollY
      })
    );
  };

  const restoreFromCache = async () => {
    const cache = readCache();
    if (!cache) return false;

    pageNum.value = cache.pageNum ?? 1;
    pageSize.value = cache.pageSize ?? 10;
    total.value = Number(cache.total || 0);
    totalPages.value = Number(cache.totalPages || 1);
    draftFilters.value = { ...defaultDraftFilters(), ...(cache.draftFilters || {}) };
    appliedFilters.value = { ...defaultDraftFilters(), ...(cache.appliedFilters || {}) };
    records.value = Array.isArray(cache.records) ? cache.records : [];
    pageState.value = "ready";

    await nextTick();
    setTimeout(() => {
      window.scrollTo({ top: Number(cache.scrollTop || 0), behavior: "auto" });
    }, 0);
    return true;
  };

  const loadCategories = async () => {
    categoriesError.value = "";
    try {
      categories.value = await fetchReportCategoryTree();
    } catch (requestError: any) {
      console.error("load report categories failed", requestError);
      categories.value = [];
      categoriesError.value = requestError?.message || "举报分类加载失败";
    }
  };

  const loadReports = async () => {
    loading.value = true;
    error.value = "";
    if (!records.value.length) {
      pageState.value = "loading";
    }

    try {
      const payload = await fetchAdminReportPage({
        pageNum: pageNum.value,
        pageSize: pageSize.value,
        status: appliedFilters.value.status,
        reportedType: appliedFilters.value.reportedType,
        riskLevel: appliedFilters.value.riskLevel,
        firstCategoryId: appliedFilters.value.firstCategoryId,
        secondCategoryId: appliedFilters.value.secondCategoryId,
        thirdCategoryId: appliedFilters.value.thirdCategoryId,
        startTime: toDateTimeRange(appliedFilters.value.startDate),
        endTime: toDateTimeRange(appliedFilters.value.endDate, true)
      });

      total.value = payload.total;
      totalPages.value = payload.totalPages;
      records.value = payload.records;
      pageState.value = "ready";
    } catch (requestError: any) {
      records.value = [];
      total.value = 0;
      totalPages.value = 1;
      error.value = requestError?.message || "举报管理列表加载失败";
      pageState.value = "error";
    } finally {
      loading.value = false;
    }
  };

  const updateFilter = (key: string, value: any) => {
    const next = { ...draftFilters.value, [key]: value };

    if (key === "firstCategoryId") {
      next.secondCategoryId = null;
      next.thirdCategoryId = null;
    }

    if (key === "secondCategoryId") {
      next.thirdCategoryId = null;
    }

    draftFilters.value = next;
  };

  const applyFilters = async () => {
    appliedFilters.value = { ...draftFilters.value };
    pageNum.value = 1;
    await loadReports();
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const clearFilters = async () => {
    draftFilters.value = defaultDraftFilters();
    appliedFilters.value = defaultDraftFilters();
    pageNum.value = 1;
    await loadReports();
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const changePage = async (page: number) => {
    if (page < 1 || page > totalPages.value) return;
    pageNum.value = page;
    await loadReports();
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const openDetail = (reportId: number | string) => {
    saveCache();
    router.push(`/admin/reports/${reportId}`);
  };

  const appliedSummary = computed(() => {
    const parts: string[] = [];
    if (appliedFilters.value.status != null) parts.push(`状态 ${appliedFilters.value.status}`);
    if (appliedFilters.value.reportedType != null) parts.push(`对象 ${appliedFilters.value.reportedType}`);
    if (appliedFilters.value.riskLevel != null) parts.push(`风险 ${appliedFilters.value.riskLevel}`);
    if (appliedFilters.value.firstCategoryId != null) parts.push("已选分类");
    if (appliedFilters.value.startDate || appliedFilters.value.endDate) parts.push("已选时间");
    return parts.join(" · ");
  });

  onMounted(async () => {
    await loadCategories();
    const restored = await restoreFromCache();
    if (!restored) {
      await loadReports();
    }
  });

  onBeforeRouteLeave((to, _from, next) => {
    if (to.name === "AdminReportDetail") {
      saveCache();
    } else {
      clearCache();
    }
    next();
  });

  return {
    records,
    categories,
    categoriesError,
    loading,
    pageState,
    pageNum,
    total,
    totalPages,
    draftFilters,
    appliedSummary,
    stateTitle: ref("暂无举报管理记录"),
    stateDescription: ref("当前筛选下没有可展示的举报记录。"),
    reload: loadReports,
    updateFilter,
    applyFilters,
    clearFilters,
    changePage,
    openDetail
  };
};
