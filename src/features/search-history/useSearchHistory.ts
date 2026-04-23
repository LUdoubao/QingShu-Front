import { ref } from "vue";
import { clearSearchHistory, fetchSearchHistory } from "@/entities/search/api";

export const useSearchHistory = () => {
  const searchHistory = ref<any[]>([]);
  const historyLoading = ref(false);

  const loadHistory = async () => {
    historyLoading.value = true;
    try {
      searchHistory.value = await fetchSearchHistory();
      return searchHistory.value;
    } finally {
      historyLoading.value = false;
    }
  };

  const removeAll = async () => {
    await clearSearchHistory();
    searchHistory.value = [];
  };

  return {
    searchHistory,
    historyLoading,
    loadHistory,
    removeAll
  };
};
