import { ref } from "vue";
import { fetchSearchSuggestions } from "@/entities/search/api";
import { debounce } from "@/shared/lib/data";

export const useSearchSuggest = () => {
  const suggestions = ref<any[]>([]);
  const suggestionLoading = ref(false);

  const requestSuggestions = debounce(async (keyword: string) => {
    if (!keyword.trim()) {
      suggestions.value = [];
      return;
    }

    suggestionLoading.value = true;
    try {
      suggestions.value = await fetchSearchSuggestions(keyword);
    } finally {
      suggestionLoading.value = false;
    }
  }, 250);

  return {
    suggestions,
    suggestionLoading,
    requestSuggestions
  };
};
