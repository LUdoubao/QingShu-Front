import { computed, onMounted, ref } from "vue";
import { fetchVerifyQuotePage, verifyQuote } from "@/entities/quote/api";
import type { VerifyQuoteRecordModel } from "@/entities/quote/model";
import { showToast } from "@/shared/lib/toast";

type PageState = "loading" | "empty" | "error" | "forbidden" | "disabled" | "ready";

export const useQuoteVerifyState = () => {
  const loading = ref(false);
  const error = ref("");
  const records = ref<VerifyQuoteRecordModel[]>([]);
  const total = ref(0);
  const current = ref(1);
  const size = ref(10);
  const pages = ref(1);
  const processingId = ref<number | string | null>(null);
  const processingAction = ref<"approve" | "reject" | "">("");

  const pageState = computed<PageState>(() => {
    if (loading.value && !records.value.length) return "loading";
    if (error.value && !records.value.length) return "error";
    return "ready";
  });

  const stateTitle = computed(() => (error.value ? error.value : "暂无待审核内容"));
  const stateDescription = computed(() =>
    error.value ? "请稍后重试。" : "当前没有需要处理的引文内容。"
  );

  const summaryCards = computed(() => [
    {
      label: "待审核总数",
      value: total.value,
      meta: "服务端返回的待审核内容总量"
    },
    {
      label: "当前页条数",
      value: records.value.length,
      meta: "当前页已加载的待审核内容"
    }
  ]);

  const loadPage = async () => {
    loading.value = true;
    error.value = "";

    try {
      const payload = await fetchVerifyQuotePage({
        page: current.value,
        size: size.value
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
      error.value = requestError?.message || "审核列表加载失败";
    } finally {
      loading.value = false;
    }
  };

  const changePage = async (page: number) => {
    if (page < 1 || page > pages.value) return;
    current.value = page;
    await loadPage();
  };

  const handleVerify = async (quoteId: number | string, action: "approve" | "reject") => {
    if (processingId.value != null) return;

    const currentRecord = records.value.find((item) => String(item.id) === String(quoteId));
    if (!currentRecord) return;

    processingId.value = quoteId;
    processingAction.value = action;

    try {
      await verifyQuote({
        id: quoteId,
        status: action === "approve" ? 1 : 0,
        tagIds: currentRecord.tags.map((tag) => tag.id),
        createdId: currentRecord.createdId,
        content: currentRecord.content
      });

      showToast(action === "approve" ? "审核通过" : "已拒绝该内容");
      records.value = records.value.filter((item) => String(item.id) !== String(quoteId));
      total.value = Math.max(0, total.value - 1);

      if (!records.value.length && total.value > 0) {
        if (current.value > 1) {
          current.value -= 1;
        }
        await loadPage();
      }
    } catch (requestError: any) {
      showToast(requestError?.message || "审核操作失败，请稍后重试");
    } finally {
      processingId.value = null;
      processingAction.value = "";
    }
  };

  onMounted(() => {
    void loadPage();
  });

  return {
    records,
    total,
    current,
    pages,
    loading,
    processingId,
    processingAction,
    summaryCards,
    pageState,
    stateTitle,
    stateDescription,
    reload: loadPage,
    changePage,
    approve: (quoteId: number | string) => handleVerify(quoteId, "approve"),
    reject: (quoteId: number | string) => handleVerify(quoteId, "reject")
  };
};
