import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { useSearchHistory } from "@/features/search-history/useSearchHistory";
import { useSearchSuggest } from "@/features/search-suggest/useSearchSuggest";

export const useGlobalSearchPanel = () => {
  const router = useRouter();
  const keyword = ref("");
  const panelOpen = ref(false);
  const showClearHistoryConfirm = ref(false);
  const currentType = ref("quote");

  const { searchHistory, historyLoading, loadHistory, removeAll } = useSearchHistory();
  const { suggestions, suggestionLoading, requestSuggestions } = useSearchSuggest();

  const hasSuggestions = computed(() => suggestions.value.length > 0);
  const searching = computed(() => Boolean(keyword.value.trim()));

  const openSearchPanel = async () => {
    panelOpen.value = true;
    if (!searchHistory.value.length) {
      await loadHistory();
    }
  };

  const closeSearchPanel = () => {
    panelOpen.value = false;
  };

  const handleInput = () => {
    if (keyword.value.trim()) {
      requestSuggestions(keyword.value.trim());
    }
  };

  const clearKeyword = () => {
    keyword.value = "";
    requestSuggestions("");
  };

  const performSearch = async (inputKeyword = keyword.value.trim()) => {
    if (!inputKeyword) return;
    keyword.value = inputKeyword;
    panelOpen.value = false;
    await router.push({
      path: "/search",
      query: {
        keyword: inputKeyword,
        type: currentType.value
      }
    });
  };

  const searchWithKeyword = async (nextKeyword: string) => {
    keyword.value = nextKeyword;
    await performSearch(nextKeyword);
  };

  const clearSearchHistory = async () => {
    await removeAll();
    showClearHistoryConfirm.value = false;
  };

  const getTagClass = (type: string) => {
    switch (type) {
      case "quote":
        return "text-white bg-green-500";
      case "tag":
        return "text-white bg-purple-500";
      case "category":
        return "text-white bg-yellow-500";
      default:
        return "text-white bg-gray-500";
    }
  };

  return {
    keyword,
    panelOpen,
    showClearHistoryConfirm,
    currentType,
    searchHistory,
    suggestions,
    historyLoading,
    suggestionLoading,
    hasSuggestions,
    searching,
    openSearchPanel,
    closeSearchPanel,
    handleInput,
    clearKeyword,
    performSearch,
    searchWithKeyword,
    clearSearchHistory,
    getTagClass,
    loadHistory
  };
};
