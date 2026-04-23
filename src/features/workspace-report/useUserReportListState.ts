import { nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { onBeforeRouteLeave, useRouter } from "vue-router";
import { fetchUserReportPage } from "@/entities/report/api";
import type { ReportPageModel, ReportRecordModel } from "@/entities/report/model";

type PageState = "loading" | "empty" | "error" | "forbidden" | "disabled" | "ready";

const CACHE_KEY = "workspace:user-report-list";

export const useUserReportListState = () => {
  const router = useRouter();
  const loading = ref(false);
  const loadingMore = ref(false);
  const error = ref("");
  const records = ref<ReportRecordModel[]>([]);
  const status = ref<string>("");
  const pageNum = ref(1);
  const pageSize = ref(10);
  const hasMore = ref(true);
  const total = ref(0);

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
        status: status.value,
        pageNum: pageNum.value,
        pageSize: pageSize.value,
        hasMore: hasMore.value,
        total: total.value,
        records: records.value,
        scrollTop: window.scrollY
      })
    );
  };

  const restoreFromCache = async () => {
    const cache = readCache();
    if (!cache) return false;

    status.value = cache.status ?? "";
    pageNum.value = cache.pageNum ?? 1;
    pageSize.value = cache.pageSize ?? 10;
    hasMore.value = Boolean(cache.hasMore);
    total.value = Number(cache.total || 0);
    records.value = Array.isArray(cache.records) ? cache.records : [];
    pageState.value = "ready";

    await nextTick();
    setTimeout(() => {
      window.scrollTo({ top: Number(cache.scrollTop || 0), behavior: "auto" });
    }, 0);
    return true;
  };

  const applyPayload = (payload: ReportPageModel, append = false) => {
    total.value = payload.total;
    hasMore.value = payload.hasMore;
    records.value = append ? [...records.value, ...payload.records] : payload.records;

    if (!records.value.length && !loading.value && !loadingMore.value && !error.value) {
      pageState.value = "ready";
      return;
    }

    pageState.value = error.value ? "error" : "ready";
  };

  const loadReports = async (append = false) => {
    if (append) {
      loadingMore.value = true;
    } else {
      loading.value = true;
      error.value = "";
      if (!records.value.length) {
        pageState.value = "loading";
      }
    }

    try {
      const payload = await fetchUserReportPage({
        pageNum: pageNum.value,
        pageSize: pageSize.value,
        status: status.value || null
      });

      applyPayload(payload, append);
    } catch (requestError: any) {
      error.value = requestError?.message || "举报记录加载失败";
      if (!records.value.length) {
        pageState.value = "error";
      }
    } finally {
      loading.value = false;
      loadingMore.value = false;
    }
  };

  const changeStatus = async (value: string) => {
    if (status.value === value) return;
    status.value = value;
    pageNum.value = 1;
    hasMore.value = true;
    records.value = [];
    await loadReports(false);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const loadMore = async () => {
    if (loading.value || loadingMore.value || !hasMore.value) return;
    pageNum.value += 1;
    await loadReports(true);
  };

  const handleScroll = () => {
    if (loading.value || loadingMore.value || !hasMore.value) return;
    const scrollBottom = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
    if (scrollBottom < 120) {
      void loadMore();
    }
  };

  const openDetail = (reportId: number | string) => {
    saveCache();
    router.push(`/user/reports/${reportId}`);
  };

  onMounted(async () => {
    const restored = await restoreFromCache();
    if (!restored) {
      await loadReports();
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
  });

  onBeforeUnmount(() => {
    window.removeEventListener("scroll", handleScroll);
  });

  onBeforeRouteLeave((to, _from, next) => {
    if (to.name === "UserReportDetail") {
      saveCache();
    } else {
      clearCache();
    }
    next();
  });

  return {
    records,
    status,
    total,
    loading,
    loadingMore,
    hasMore,
    pageState,
    stateTitle: ref("暂无举报记录"),
    stateDescription: ref("当前筛选下没有可展示的举报记录。"),
    reload: () => loadReports(false),
    changeStatus,
    openDetail
  };
};
