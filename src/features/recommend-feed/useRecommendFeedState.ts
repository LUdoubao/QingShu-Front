import { computed, onActivated, onBeforeUnmount, onDeactivated, onMounted, ref, watch } from "vue";
import { fetchRecommendQuoteFeed } from "@/entities/quote/api";
import type { QuoteFeedItemModel } from "@/entities/quote/model";
import { useFeedItemInteractions } from "@/features/quote-feed/useFeedItemInteractions";
import { mergeById } from "@/shared/lib/data";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { bindScrollListener, isScrolledToBottom, scrollToTop } from "@/shared/lib/scroll";

const PAGE_SIZE = 20;

export const useRecommendFeedState = () => {
  const { user } = useAuthSession();
  const records = ref<QuoteFeedItemModel[]>([]);
  const loading = ref(true);
  const loadingMore = ref(false);
  const error = ref("");
  const nextCursor = ref<string | number | null>(null);
  const hasMore = ref(true);
  const refreshedAt = ref("");
  const sessionId = ref("");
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

  const pageState = computed(() => {
    if (loading.value) return "loading";
    if (error.value) return "error";
    if (!records.value.length) return "empty";
    return "ready";
  });
  const stateTitle = computed(() => (error.value ? error.value : "No recommendations yet"));
  const stateDescription = computed(() => (error.value ? "Please try again later" : "Fresh recommendations are still being prepared"));

  const fetchFeed = async (reset = false) => {
    if (!reset && (loading.value || loadingMore.value || !hasMore.value)) return;

    const requestId = ++activeRequestId.value;

    if (reset) {
      loading.value = true;
      error.value = "";
    } else {
      loadingMore.value = true;
    }

    try {
      const payload = await fetchRecommendQuoteFeed({
        userId: user.value?.id,
        userIdentity: user.value?.id ? `user_${user.value.id}` : undefined,
        scene: "home",
        cursor: reset ? null : nextCursor.value,
        size: PAGE_SIZE
      });

      if (requestId !== activeRequestId.value) return;

      records.value = reset
        ? payload.records
        : mergeById(records.value, payload.records, (item) => String(item.id));
      nextCursor.value = payload.nextCursor ?? null;
      hasMore.value = Boolean(payload.hasMore || payload.nextCursor);
      sessionId.value = payload.sessionId || "";
      refreshedAt.value = new Date().toISOString();
      await syncItemsState(reset ? records.value : payload.records);
    } catch (requestError: any) {
      if (requestId !== activeRequestId.value) return;
      error.value = requestError?.message || "Failed to load recommendations";
      if (reset) {
        records.value = [];
        nextCursor.value = null;
        hasMore.value = true;
        sessionId.value = "";
      }
    } finally {
      if (requestId !== activeRequestId.value) return;
      loading.value = false;
      loadingMore.value = false;
    }
  };

  const refreshFeed = async () => {
    scrollToTop();
    nextCursor.value = null;
    hasMore.value = true;
    await fetchFeed(true);
  };

  const retry = async () => {
    await fetchFeed(true);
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
    loadingMore,
    hasMore,
    refreshedAt,
    sessionId,
    pageState,
    stateTitle,
    stateDescription,
    currentUserId,
    activeQuoteId,
    likeLoading,
    followLoading,
    favoriteFolders,
    selectedFolderId,
    folderLoading,
    showFavoritePanel,
    fetchFeed,
    refreshFeed,
    retry,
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
