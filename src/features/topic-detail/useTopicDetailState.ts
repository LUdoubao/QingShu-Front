import { computed, nextTick, onActivated, onBeforeUnmount, onDeactivated, onMounted, ref, watch, type Ref } from "vue";
import { useRouter } from "vue-router";
import { ActionType, Scene, recordBehavior, recordFavorite, recordLike } from "@/shared/lib/behavior-tracker";
import type { QuoteFeedItemModel } from "@/entities/quote/model";
import { useFeedItemInteractions } from "@/features/quote-feed/useFeedItemInteractions";
import { followTopic, unfollowTopic, fetchTopicDetailModel, fetchTopicQuoteFeedPage } from "@/entities/topic/api";
import type { TopicDetailModel } from "@/entities/topic/model";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { mergeById } from "@/shared/lib/data";
import { bindScrollListener, isScrolledToBottom, scrollToTop } from "@/shared/lib/scroll";
import { showToast } from "@/shared/lib/toast";

const PAGE_SIZE = 10;

export const useTopicDetailState = (topicId: Ref<string | number | undefined>) => {
  const router = useRouter();
  const { authenticated } = useAuthSession();
  const topic = ref<TopicDetailModel | null>(null);
  const topicLoading = ref(true);
  const topicError = ref("");
  const quoteRecords = ref<QuoteFeedItemModel[]>([]);
  const quoteLoading = ref(false);
  const quoteLoadingMore = ref(false);
  const quoteError = ref("");
  const totalQuotes = ref(0);
  const currentPage = ref(0);
  const topicFollowLoading = ref(false);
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
    closeFavoritePanel
  } = useFeedItemInteractions(quoteRecords);

  const hasMoreQuotes = computed(() => quoteRecords.value.length < totalQuotes.value);
  const pageState = computed(() => {
    if (topicLoading.value) return "loading";
    if (topicError.value) return "error";
    if (!topic.value) return "empty";
    return "ready";
  });
  const quoteState = computed(() => {
    if (quoteLoading.value && !quoteRecords.value.length) return "loading";
    if (quoteError.value && !quoteRecords.value.length) return "error";
    if (!quoteLoading.value && !quoteRecords.value.length) return "empty";
    return "ready";
  });
  const stateTitle = computed(() => topicError.value || "话题不存在");
  const stateDescription = computed(() => (topicError.value ? "请稍后重试" : "该话题可能已被删除或暂不可见"));

  const ensureAuthenticated = () => {
    if (authenticated.value) return true;
    showToast("请先登录");
    router.push("/login");
    return false;
  };

  const attachScrollListener = () => {
    if (unbindScroll) return;
    unbindScroll = bindScrollListener(() => {
      if (pageState.value !== "ready" || quoteState.value === "error" || quoteLoadingMore.value || !hasMoreQuotes.value) return;
      if (isScrolledToBottom(280)) {
        void fetchTopicQuotes(false);
      }
    }, 120);
  };

  const detachScrollListener = () => {
    unbindScroll?.();
    unbindScroll = null;
  };

  const fetchTopicDetail = async () => {
    if (!topicId.value) {
      topic.value = null;
      topicLoading.value = false;
      topicError.value = "缺少话题 ID";
      return;
    }

    topicLoading.value = true;
    topicError.value = "";

    try {
      topic.value = await fetchTopicDetailModel(topicId.value);
    } catch (requestError: any) {
      topic.value = null;
      topicError.value = requestError?.message || "加载话题详情失败";
    } finally {
      topicLoading.value = false;
    }
  };

  const fetchTopicQuotes = async (reset = false) => {
    if (!topic.value?.id) return;
    if (quoteLoading.value && reset) return;
    if (quoteLoadingMore.value || (!reset && !hasMoreQuotes.value)) return;

    const nextPage = reset ? 1 : currentPage.value + 1;

    if (reset) {
      quoteLoading.value = true;
      quoteError.value = "";
      quoteRecords.value = [];
      totalQuotes.value = 0;
      currentPage.value = 0;
    } else {
      quoteLoadingMore.value = true;
    }

    try {
      const payload = await fetchTopicQuoteFeedPage({
        topicId: topic.value.id,
        page: nextPage,
        size: PAGE_SIZE
      });

      quoteRecords.value = reset ? payload.records : mergeById(quoteRecords.value, payload.records, (item) => String(item.id));
      totalQuotes.value = payload.total;
      currentPage.value = payload.current;
      await syncItemsState(reset ? quoteRecords.value : payload.records);

      await nextTick();
      if (hasMoreQuotes.value && !quoteLoadingMore.value) {
        if (isScrolledToBottom(320)) {
          void fetchTopicQuotes(false);
        }
      }
    } catch (requestError: any) {
      if (reset) {
        quoteRecords.value = [];
        totalQuotes.value = 0;
        currentPage.value = 0;
        quoteError.value = requestError?.message || "加载话题内容失败";
      } else {
        showToast(requestError?.message || "加载更多内容失败");
      }
    } finally {
      quoteLoading.value = false;
      quoteLoadingMore.value = false;
    }
  };

  const refresh = async () => {
    scrollToTop();
    await fetchTopicDetail();
    if (topic.value?.id) {
      await fetchTopicQuotes(true);
      return;
    }

    quoteRecords.value = [];
    totalQuotes.value = 0;
    currentPage.value = 0;
    quoteError.value = "";
  };

  const toggleTopicFollow = async () => {
    if (!topic.value || topicFollowLoading.value) return false;
    if (!ensureAuthenticated()) return false;

    topicFollowLoading.value = true;
    const wasFollowed = Boolean(topic.value.followed);

    try {
      if (wasFollowed) {
        await unfollowTopic(topic.value.id);
      } else {
        await followTopic(topic.value.id);
      }

      topic.value.followed = !wasFollowed;
      topic.value.followCount = wasFollowed ? Math.max(0, topic.value.followCount - 1) : topic.value.followCount + 1;
      showToast(topic.value.followed ? "关注成功" : "取消关注成功");
      return true;
    } catch (requestError: any) {
      showToast(requestError?.message || "操作失败，请稍后重试");
      return false;
    } finally {
      topicFollowLoading.value = false;
    }
  };

  const handleQuoteLike = async (item: QuoteFeedItemModel) => {
    const wasLiked = Boolean(item.isLiked);
    const success = await toggleLike(item);
    if (success && !wasLiked) {
      await recordLike(item.id as any, Scene.TOPIC, {
        authorId: item.createdId,
        fromTopic: true,
        topicId: topic.value?.id
      });
    }
    return success;
  };

  const handleQuoteFavorite = async (item: QuoteFeedItemModel) => {
    const wasFavorited = Boolean(item.isFavorited);
    const success = await handleFavorite(item);

    if (!success) return false;

    if (wasFavorited) {
      await recordBehavior({
        contentId: item.id as any,
        scene: Scene.TOPIC,
        actionType: ActionType.FAVORITE,
        actionValue: -1
      });
    } else {
      await recordFavorite(item.id as any, Scene.TOPIC);
    }

    return true;
  };

  const handleQuoteFavoriteSelection = async (folderId: number | string) => {
    const target = quoteRecords.value.find((item) => String(item.id) === String(activeQuoteId.value));
    const success = await handleFavoriteSelection(folderId);

    if (success && target) {
      await recordFavorite(target.id as any, Scene.TOPIC);
    }

    return success;
  };

  const handleQuoteFavoriteFolderCreate = async (
    folderName: string,
    favoritePanelRef?: { value?: { onFolderCreated?: (folderId: number | string, folderName: string) => void } }
  ) => {
    const target = quoteRecords.value.find((item) => String(item.id) === String(activeQuoteId.value));
    const success = await handleFavoriteFolderCreate(folderName, favoritePanelRef);

    if (success && target) {
      await recordFavorite(target.id as any, Scene.TOPIC);
    }

    return success;
  };

  watch(
    currentUserId,
    async () => {
      if (quoteRecords.value.length) {
        await syncItemsState(quoteRecords.value);
      }
    }
  );

  watch(
    topicId,
    async () => {
      await refresh();
    }
  );

  onMounted(async () => {
    attachScrollListener();
    await refresh();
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
    topic,
    pageState,
    quoteState,
    stateTitle,
    stateDescription,
    quoteRecords,
    quoteError,
    totalQuotes,
    hasMoreQuotes,
    quoteLoadingMore,
    topicFollowLoading,
    currentUserId,
    activeQuoteId,
    likeLoading,
    followLoading,
    favoriteFolders,
    selectedFolderId,
    folderLoading,
    showFavoritePanel,
    refresh,
    fetchTopicQuotes,
    toggleTopicFollow,
    toggleFollow,
    handleQuoteLike,
    handleQuoteFavorite,
    handleQuoteFavoriteSelection,
    handleQuoteFavoriteFolderCreate,
    goToFavorites,
    closeFavoritePanel
  };
};
