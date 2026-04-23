import { computed, onActivated, onBeforeUnmount, onDeactivated, onMounted, ref, watch } from "vue";
import { fetchQuoteFeedPage, fetchQuoteTagOptions } from "@/entities/quote/api";
import type { QuoteFeedItemModel, QuoteTagModel } from "@/entities/quote/model";
import { useFeedItemInteractions } from "@/features/quote-feed/useFeedItemInteractions";
import { debounce, mergeById } from "@/shared/lib/data";
import { bindScrollListener, isScrolledToBottom, scrollToTop } from "@/shared/lib/scroll";

const PAGE_SIZE = 10;

export const useQuoteFeedState = () => {
  const records = ref<QuoteFeedItemModel[]>([]);
  const total = ref(0);
  const currentPage = ref(0);
  const loading = ref(true);
  const loadingMore = ref(false);
  const error = ref("");
  const filterOpen = ref(false);
  const tagSearch = ref("");
  const tagsLoading = ref(false);
  const availableTags = ref<QuoteTagModel[]>([]);
  const selectedTags = ref<QuoteTagModel[]>([]);
  const activeRequestId = ref(0);
  let unbindScroll: (() => void) | null = null;

  const {
    currentUserId,
    activeQuoteId,
    likeLoading,
    followLoading,
    favoriteFolders,
    selectedFolderId,
    folderLoading,
    showFavoritePanel,
    syncItemsState,
    toggleLike,
    toggleFollow,
    handleFavorite,
    handleFavoriteSelection,
    handleFavoriteFolderCreate,
    goToFavorites,
    closeFavoritePanel,
    resetShowFavoritePanel
  } = useFeedItemInteractions(records);

  const selectedTagIds = computed(() => selectedTags.value.map((tag) => tag.id));
  const hasMore = computed(() => records.value.length < total.value);
  const pageState = computed(() => {
    if (loading.value) return "loading";
    if (error.value) return "error";
    if (!records.value.length) return "empty";
    return "ready";
  });
  const stateTitle = computed(() => {
    if (error.value) return error.value;
    if (selectedTags.value.length) return "No results match the selected tags";
    return "No quotes available yet";
  });
  const stateDescription = computed(() => {
    if (error.value) return "Please try again later";
    if (selectedTags.value.length) return "Try fewer tags or clear the current filter";
    return "New content is still being prepared";
  });

  const mergeTagOptions = (nextTags: QuoteTagModel[]) => {
    const tagMap = new Map<string, QuoteTagModel>();
    [...selectedTags.value, ...nextTags].forEach((tag) => {
      tagMap.set(String(tag.id), tag);
    });
    availableTags.value = Array.from(tagMap.values());
  };

  const loadTagOptions = async (keyword = "") => {
    tagsLoading.value = true;
    try {
      mergeTagOptions(await fetchQuoteTagOptions(keyword));
    } catch (requestError) {
      mergeTagOptions(selectedTags.value);
    } finally {
      tagsLoading.value = false;
    }
  };

  const searchTags = debounce((keyword: string) => {
    void loadTagOptions(keyword);
  }, 240);

  const fetchFeed = async (reset = false) => {
    if (!reset && (loading.value || loadingMore.value || !hasMore.value)) return;

    const requestId = ++activeRequestId.value;
    const nextPage = reset ? 1 : currentPage.value + 1;

    if (reset) {
      loading.value = true;
      error.value = "";
    } else {
      loadingMore.value = true;
    }

    try {
      const payload = await fetchQuoteFeedPage({
        page: nextPage,
        size: PAGE_SIZE,
        tagIds: selectedTagIds.value
      });

      if (requestId !== activeRequestId.value) return;

      records.value = reset
        ? payload.records
        : mergeById(records.value, payload.records, (item) => String(item.id));
      total.value = payload.total;
      currentPage.value = payload.current;
      await syncItemsState(reset ? records.value : payload.records);
    } catch (requestError: any) {
      if (requestId !== activeRequestId.value) return;
      error.value = requestError?.message || "Failed to load quotes";
      if (reset) {
        records.value = [];
        total.value = 0;
        currentPage.value = 0;
      }
    } finally {
      if (requestId !== activeRequestId.value) return;
      loading.value = false;
      loadingMore.value = false;
    }
  };

  const refreshFeed = async () => {
    scrollToTop();
    await fetchFeed(true);
  };

  const retry = async () => {
    await fetchFeed(true);
  };

  const toggleTag = async (tag: QuoteTagModel) => {
    const exists = selectedTags.value.some((item) => String(item.id) === String(tag.id));
    selectedTags.value = exists
      ? selectedTags.value.filter((item) => String(item.id) !== String(tag.id))
      : [...selectedTags.value, tag];
    await refreshFeed();
  };

  const removeTag = async (tagId: number | string) => {
    selectedTags.value = selectedTags.value.filter((item) => String(item.id) !== String(tagId));
    await refreshFeed();
  };

  const clearTags = async () => {
    if (!selectedTags.value.length) return;
    selectedTags.value = [];
    await refreshFeed();
  };

  const openFilter = () => {
    filterOpen.value = true;
  };

  const closeFilter = () => {
    filterOpen.value = false;
  };

  const maybeLoadMore = () => {
    if (pageState.value !== "ready" || loadingMore.value || !hasMore.value) return;
    if (isScrolledToBottom(280)) {
      void fetchFeed(false);
    }
  };

  const attachScrollListener = () => {
    if (unbindScroll) return;
    unbindScroll = bindScrollListener(maybeLoadMore, 120);
  };

  const detachScrollListener = () => {
    unbindScroll?.();
    unbindScroll = null;
  };

  watch(tagSearch, (keyword) => {
    searchTags(keyword.trim());
  });

  watch(
    currentUserId,
    async () => {
      if (records.value.length) {
        await syncItemsState(records.value);
      }
    }
  );

  onMounted(async () => {
    attachScrollListener();
    if (!availableTags.value.length) {
      await loadTagOptions("");
    }
    if (!records.value.length) {
      await fetchFeed(true);
    }
  });

  onActivated(() => {
    attachScrollListener();
  });

  onDeactivated(() => {
    detachScrollListener();
  });

  onBeforeUnmount(() => {
    detachScrollListener();
  });

  return {
    records,
    total,
    loadingMore,
    hasMore,
    pageState,
    stateTitle,
    stateDescription,
    filterOpen,
    tagSearch,
    tagsLoading,
    availableTags,
    selectedTags,
    currentUserId,
    activeQuoteId,
    likeLoading,
    followLoading,
    favoriteFolders,
    selectedFolderId,
    folderLoading,
    showFavoritePanel,
    retry,
    fetchFeed,
    refreshFeed,
    openFilter,
    closeFilter,
    toggleTag,
    removeTag,
    clearTags,
    toggleLike,
    toggleFollow,
    handleFavorite,
    handleFavoriteSelection,
    handleFavoriteFolderCreate,
    goToFavorites,
    closeFavoritePanel,
    resetShowFavoritePanel
  };
};
