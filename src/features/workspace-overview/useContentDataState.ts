import { computed, onMounted, ref } from "vue";
import { fetchCreatorContentOverview, fetchCreatorContentTrend } from "@/entities/quote/api";
import type { QuoteTrendMetric, QuoteTrendPointModel, QuoteWorkspaceOverviewModel } from "@/entities/quote/model";
import { showToast } from "@/shared/lib/toast";

type PageState = "loading" | "empty" | "error" | "forbidden" | "disabled" | "ready";
type RangeOption = 7 | 14 | 30;

const formatNumber = (value: number) => new Intl.NumberFormat("zh-CN").format(value);

const metricOptions = [
  { key: "views" as const, label: "浏览量", color: "#6d28d9" },
  { key: "likes" as const, label: "点赞数", color: "#059669" },
  { key: "comments" as const, label: "评论数", color: "#d97706" },
  { key: "favorites" as const, label: "收藏数", color: "#dc2626" }
];

export const useContentDataState = () => {
  const loading = ref(true);
  const error = ref("");
  const trendLoading = ref(false);
  const trendError = ref("");
  const overview = ref<QuoteWorkspaceOverviewModel | null>(null);
  const trendPoints = ref<QuoteTrendPointModel[]>([]);
  const activeRange = ref<RangeOption>(7);
  const selectedMetrics = ref<QuoteTrendMetric[]>(metricOptions.map((item) => item.key));

  const pageState = computed<PageState>(() => {
    if (loading.value) return "loading";
    if (error.value) return "error";
    if (!overview.value) return "empty";
    return "ready";
  });

  const stateTitle = computed(() => (error.value ? error.value : "暂无内容数据"));
  const stateDescription = computed(() =>
    error.value ? "请稍后重试。" : "内容开始积累浏览和互动后，这里会展示趋势数据。"
  );

  const metricCards = computed(() => {
    if (!overview.value) return [];

    return [
      {
        label: "内容总数",
        value: formatNumber(overview.value.totalArticles),
        meta: "累计已发布内容"
      },
      {
        label: "浏览量",
        value: formatNumber(overview.value.views),
        meta: "累计内容曝光"
      },
      {
        label: "点赞数",
        value: formatNumber(overview.value.likes),
        meta: "累计点赞互动"
      },
      {
        label: "评论数",
        value: formatNumber(overview.value.comments),
        meta: "累计评论互动"
      }
    ];
  });

  const loadTrend = async () => {
    trendLoading.value = true;
    trendError.value = "";

    try {
      trendPoints.value = await fetchCreatorContentTrend({
        days: activeRange.value,
        metrics: selectedMetrics.value
      });
    } catch (requestError: any) {
      trendPoints.value = [];
      trendError.value = requestError?.message || "趋势数据加载失败";
    } finally {
      trendLoading.value = false;
    }
  };

  const loadPage = async () => {
    loading.value = true;
    error.value = "";

    try {
      overview.value = await fetchCreatorContentOverview();
    } catch (requestError: any) {
      overview.value = null;
      error.value = requestError?.message || "内容数据加载失败";
    } finally {
      loading.value = false;
    }

    if (!error.value) {
      await loadTrend();
    } else {
      trendPoints.value = [];
      trendError.value = "";
    }
  };

  const setActiveRange = async (value: number) => {
    if (![7, 14, 30].includes(value)) return;
    activeRange.value = value as RangeOption;
    await loadTrend();
  };

  const toggleMetric = (metric: QuoteTrendMetric) => {
    const hasMetric = selectedMetrics.value.includes(metric);

    if (hasMetric && selectedMetrics.value.length === 1) {
      showToast("至少保留一个指标");
      return;
    }

    if (hasMetric) {
      selectedMetrics.value = selectedMetrics.value.filter((item) => item !== metric);
      return;
    }

    selectedMetrics.value = metricOptions
      .map((item) => item.key)
      .filter((item) => item === metric || selectedMetrics.value.includes(item));
  };

  onMounted(() => {
    void loadPage();
  });

  return {
    trendPoints,
    metricCards,
    metricOptions,
    selectedMetrics,
    activeRange,
    trendLoading,
    trendError,
    pageState,
    stateTitle,
    stateDescription,
    reloadPage: loadPage,
    reloadTrend: loadTrend,
    setActiveRange,
    toggleMetric
  };
};
