import { computed, onMounted, ref } from "vue";
import { fetchCreatorContentOverview, fetchCreatorQuotePage } from "@/entities/quote/api";
import type { CreatorQuoteRecordModel, QuoteWorkspaceOverviewModel } from "@/entities/quote/model";

type PageState = "loading" | "empty" | "error" | "forbidden" | "disabled" | "ready";

const formatNumber = (value: number) => new Intl.NumberFormat("zh-CN").format(value);

export const useCreatorCenterState = () => {
  const loading = ref(true);
  const error = ref("");
  const overview = ref<QuoteWorkspaceOverviewModel | null>(null);
  const recentQuotes = ref<CreatorQuoteRecordModel[]>([]);

  const pageState = computed<PageState>(() => {
    if (loading.value) return "loading";
    if (error.value) return "error";
    if (!overview.value) return "empty";
    return "ready";
  });

  const stateTitle = computed(() => (error.value ? error.value : "暂无创作数据"));
  const stateDescription = computed(() =>
    error.value ? "请稍后重试。" : "发布内容后，这里会展示创作概览和近期发布表现。"
  );

  const metricCards = computed(() => {
    if (!overview.value) return [];

    return [
      {
        label: "内容总数",
        value: formatNumber(overview.value.totalArticles),
        meta: "累计发布内容"
      },
      {
        label: "总浏览量",
        value: formatNumber(overview.value.views),
        meta: "最近同步到工作台"
      },
      {
        label: "总评论数",
        value: formatNumber(overview.value.comments),
        meta: "含公开评论互动"
      },
      {
        label: "总点赞数",
        value: formatNumber(overview.value.likes),
        meta: "跨内容累计点赞"
      }
    ];
  });

  const loadPage = async () => {
    loading.value = true;
    error.value = "";

    try {
      const [overviewData, recentPage] = await Promise.all([
        fetchCreatorContentOverview(),
        fetchCreatorQuotePage({
          page: 1,
          size: 5
        })
      ]);

      overview.value = overviewData;
      recentQuotes.value = recentPage.records;
    } catch (requestError: any) {
      overview.value = null;
      recentQuotes.value = [];
      error.value = requestError?.message || "创作者中心加载失败";
    } finally {
      loading.value = false;
    }
  };

  onMounted(() => {
    void loadPage();
  });

  return {
    recentQuotes,
    metricCards,
    pageState,
    stateTitle,
    stateDescription,
    reload: loadPage
  };
};
