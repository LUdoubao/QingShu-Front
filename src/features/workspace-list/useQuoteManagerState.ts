import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import {
  deleteQuotes,
  fetchManagedQuotePage,
  fetchQuoteCategoryOptions,
  fetchQuoteTagOptions
} from "@/entities/quote/api";
import type { QuoteCategoryOptionModel, QuoteTagModel, WorkspaceManagedQuoteModel } from "@/entities/quote/model";
import { showToast } from "@/shared/lib/toast";

type PageState = "loading" | "empty" | "error" | "forbidden" | "disabled" | "ready";

export const useQuoteManagerState = () => {
  const router = useRouter();
  const loading = ref(false);
  const error = ref("");
  const records = ref<WorkspaceManagedQuoteModel[]>([]);
  const total = ref(0);
  const current = ref(1);
  const size = ref(10);
  const pages = ref(1);
  const categories = ref<QuoteCategoryOptionModel[]>([]);
  const tags = ref<QuoteTagModel[]>([]);
  const categoryKeyword = ref("");
  const tagKeyword = ref("");
  const selectedCategoryId = ref<number | string | null>(null);
  const selectedTagIds = ref<Array<number | string>>([]);
  const categoryLoading = ref(false);
  const tagLoading = ref(false);
  const filterDrawerOpen = ref(false);
  const confirmOpen = ref(false);
  const confirmTargetId = ref<number | string | null>(null);
  const actionBusyId = ref<number | string | null>(null);
  const actionBusyType = ref("");
  let categoryTimer: ReturnType<typeof setTimeout> | null = null;
  let tagTimer: ReturnType<typeof setTimeout> | null = null;

  const pageState = computed<PageState>(() => {
    if (loading.value && !records.value.length) return "loading";
    if (error.value && !records.value.length) return "error";
    return "ready";
  });

  const stateTitle = computed(() => (error.value ? error.value : "暂无管理内容"));
  const stateDescription = computed(() =>
    error.value ? "请稍后重试。" : "当前筛选条件下没有可管理的引文内容。"
  );

  const selectedFilterSummary = computed(() => {
    const parts = [];
    const category = categories.value.find((item) => String(item.id) === String(selectedCategoryId.value));

    if (category) {
      parts.push(`分类：${category.name}`);
    }

    if (selectedTagIds.value.length) {
      parts.push(`标签 ${selectedTagIds.value.length} 个`);
    }

    return parts.join(" · ");
  });

  const loadRecords = async () => {
    loading.value = true;
    error.value = "";

    try {
      const payload = await fetchManagedQuotePage({
        page: current.value,
        size: size.value,
        categoryId: selectedCategoryId.value,
        tagIds: selectedTagIds.value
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
      error.value = requestError?.message || "引文管理列表加载失败";
    } finally {
      loading.value = false;
    }
  };

  const loadCategories = async (keyword = "") => {
    categoryLoading.value = true;

    try {
      categories.value = await fetchQuoteCategoryOptions(keyword);
    } catch (categoryError) {
      console.error("fetchQuoteCategoryOptions failed", categoryError);
    } finally {
      categoryLoading.value = false;
    }
  };

  const loadTags = async (keyword = "") => {
    tagLoading.value = true;

    try {
      tags.value = await fetchQuoteTagOptions(keyword);
    } catch (tagError) {
      console.error("fetchQuoteTagOptions failed", tagError);
    } finally {
      tagLoading.value = false;
    }
  };

  const reload = async () => {
    await Promise.all([loadRecords(), loadCategories(categoryKeyword.value), loadTags(tagKeyword.value)]);
  };

  const changePage = async (page: number) => {
    if (page < 1 || page > pages.value) return;
    current.value = page;
    await loadRecords();
  };

  const toggleCategory = async (categoryId: number | string) => {
    selectedCategoryId.value = String(selectedCategoryId.value) === String(categoryId) ? null : categoryId;
    current.value = 1;
    await loadRecords();
  };

  const toggleTag = async (tagId: number | string) => {
    if (selectedTagIds.value.some((item) => String(item) === String(tagId))) {
      selectedTagIds.value = selectedTagIds.value.filter((item) => String(item) !== String(tagId));
    } else {
      selectedTagIds.value = [...selectedTagIds.value, tagId];
    }

    current.value = 1;
    await loadRecords();
  };

  const clearCategory = async () => {
    selectedCategoryId.value = null;
    current.value = 1;
    await loadRecords();
  };

  const clearTags = async () => {
    selectedTagIds.value = [];
    current.value = 1;
    await loadRecords();
  };

  const clearAll = async () => {
    selectedCategoryId.value = null;
    selectedTagIds.value = [];
    categoryKeyword.value = "";
    tagKeyword.value = "";
    filterDrawerOpen.value = false;
    await Promise.all([loadCategories(), loadTags()]);
    current.value = 1;
    await loadRecords();
  };

  const goToEdit = (quoteId: number | string) => {
    router.push(`/quotes/edit/${quoteId}`);
  };

  const requestDelete = (quoteId: number | string) => {
    confirmTargetId.value = quoteId;
    confirmOpen.value = true;
  };

  const closeConfirm = () => {
    confirmOpen.value = false;
    confirmTargetId.value = null;
  };

  const executeDelete = async () => {
    if (confirmTargetId.value == null) return;

    actionBusyId.value = confirmTargetId.value;
    actionBusyType.value = "delete";

    try {
      await deleteQuotes([confirmTargetId.value]);
      showToast("删除成功");
      closeConfirm();
      await loadRecords();
    } catch (requestError: any) {
      showToast(requestError?.message || "删除失败，请稍后重试");
    } finally {
      actionBusyId.value = null;
      actionBusyType.value = "";
    }
  };

  watch(categoryKeyword, (value) => {
    if (categoryTimer) clearTimeout(categoryTimer);
    categoryTimer = setTimeout(() => {
      void loadCategories(value.trim());
    }, 300);
  });

  watch(tagKeyword, (value) => {
    if (tagTimer) clearTimeout(tagTimer);
    tagTimer = setTimeout(() => {
      void loadTags(value.trim());
    }, 300);
  });

  onMounted(() => {
    void reload();
  });

  onBeforeUnmount(() => {
    if (categoryTimer) clearTimeout(categoryTimer);
    if (tagTimer) clearTimeout(tagTimer);
  });

  return {
    records,
    total,
    current,
    pages,
    categories,
    tags,
    categoryKeyword,
    tagKeyword,
    selectedCategoryId,
    selectedTagIds,
    selectedFilterSummary,
    categoryLoading,
    tagLoading,
    filterDrawerOpen,
    confirmOpen,
    actionBusyId,
    actionBusyType,
    loading,
    pageState,
    stateTitle,
    stateDescription,
    reload,
    changePage,
    toggleCategory,
    toggleTag,
    clearCategory,
    clearTags,
    clearAll,
    goToEdit,
    requestDelete,
    closeConfirm,
    executeDelete
  };
};
