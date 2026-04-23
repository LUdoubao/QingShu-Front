import { computed, ref } from "vue";
import { fetchSearchResults } from "@/entities/search/api";
import { mergeById } from "@/shared/lib/data";

export const useSearchResults = () => {
  const keyword = ref("");
  const currentType = ref("quote");
  const currentPage = ref(1);
  const pageSize = ref(10);
  const searchResults = ref({
    total: 0,
    records: [] as any[],
    current: 1,
    size: 10,
    pages: 0
  });
  const loadingResults = ref(false);
  const loadingMore = ref(false);
  const searchError = ref("");
  let requestToken = 0;

  const hasMore = computed(() => (searchResults.value.current || 0) < (searchResults.value.pages || 0));

  const search = async (params: { keyword: string; type?: string; page?: number }) => {
    requestToken += 1;
    const token = requestToken;
    const page = params.page ?? 1;
    const type = params.type ?? currentType.value;
    const isFirstPage = page === 1;

    keyword.value = params.keyword;
    currentType.value = type;

    if (isFirstPage) {
      loadingResults.value = true;
      searchError.value = "";
    } else {
      loadingMore.value = true;
    }

    try {
      const result = await fetchSearchResults({
        keyword: params.keyword,
        page,
        size: pageSize.value,
        type
      });

      if (token !== requestToken) return;

      currentPage.value = result.current || page;
      searchResults.value = isFirstPage
        ? result
        : {
            ...result,
            records: mergeById(searchResults.value.records || [], result.records || [], (item) => item.id)
          };
    } catch (error: any) {
      if (token !== requestToken) return;
      searchError.value = error?.message || "搜索失败";
      throw error;
    } finally {
      if (token === requestToken) {
        loadingResults.value = false;
        loadingMore.value = false;
      }
    }
  };

  return {
    keyword,
    currentType,
    currentPage,
    pageSize,
    searchResults,
    loadingResults,
    loadingMore,
    searchError,
    hasMore,
    search
  };
};
