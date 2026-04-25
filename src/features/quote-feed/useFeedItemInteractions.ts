import { computed, ref, type Ref } from "vue";
import { useRouter } from "vue-router";
import { fetchFavoriteCounts, fetchFavoriteStatus } from "@/entities/favorite/api";
import { fetchLikeStatus, toggleEntityLike } from "@/entities/like/api";
import type { QuoteFeedItemModel } from "@/entities/quote/model";
import { useFavoriteFolders } from "@/features/favorite/useFavoriteFolders";
import { useUserFollow } from "@/features/user-follow/useUserFollow";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { showToast } from "@/shared/lib/toast";

const getRecordKey = (id: number | string) => String(id);

export const useFeedItemInteractions = (items: Ref<QuoteFeedItemModel[]>) => {
  const router = useRouter();
  const { user, authenticated } = useAuthSession();
  const { followLoading, toggleFollow: toggleUserFollow } = useUserFollow();
  const activeQuote = ref<QuoteFeedItemModel | null>(null);
  const likeLoading = ref<Record<string, boolean>>({});
  const {
    favoriteFolders,
    selectedFolderId,
    folderLoading,
    showFavoritePanel,
    loadFolders,
    addToFolder,
    cancelFavorite,
    handleFavoriteClick,
    handleCreateFolder,
    goToFavorites,
    closeFavoritePanel,
    resetShowFavoritePanel
  } = useFavoriteFolders(activeQuote as Ref<QuoteFeedItemModel | null>);

  const currentUserId = computed(() => user.value?.id ?? null);
  const activeQuoteId = computed(() => activeQuote.value?.id ?? null);

  const ensureAuthenticated = () => {
    if (authenticated.value) return true;

    showToast("请先登录");
    router.push("/login");
    return false;
  };

  const getRecordsByIds = (records: QuoteFeedItemModel[]) => {
    const ids = records
      .map((item) => item.id)
      .filter((id): id is number | string => id !== null && id !== undefined);

    return Array.from(new Set(ids.map((id) => getRecordKey(id)))).map((key) =>
      records.find((item) => getRecordKey(item.id) === key)
    ).filter((item): item is QuoteFeedItemModel => Boolean(item));
  };

  const syncItemsState = async (records = items.value) => {
    const uniqueRecords = getRecordsByIds(records);
    if (!uniqueRecords.length) return;

    const ids = uniqueRecords.map((item) => item.id);

    try {
      const [countMap, statusMap, likeResults] = await Promise.all([
        fetchFavoriteCounts(ids),
        user.value?.id ? fetchFavoriteStatus(ids, user.value.id) : Promise.resolve<Record<string, boolean>>({}),
        user.value?.id
          ? fetchLikeStatus({
              userId: user.value.id,
              entities: ids.map((id) => ({ entityType: 0, entityId: String(id) }))
            })
          : Promise.resolve([])
      ]);

      const likeMap = new Map(likeResults.map((item) => [String(item.entityId), item]));

      uniqueRecords.forEach((record) => {
        const key = getRecordKey(record.id);
        record.favoriteCount = Number(countMap[key] ?? countMap[record.id as any] ?? record.favoriteCount ?? 0);
        record.isFavorited = user.value?.id ? Boolean(statusMap[key] ?? statusMap[record.id as any]) : false;
        record.isLiked = user.value?.id ? Boolean(likeMap.get(key)?.liked) : false;
        record.likeCount = user.value?.id ? Number(likeMap.get(key)?.count ?? record.likeCount ?? 0) : Number(record.likeCount ?? 0);
      });
    } catch (error) {
      console.error("syncItemsState failed", error);
    }
  };

  const toggleLike = async (item: QuoteFeedItemModel) => {
    if (!ensureAuthenticated()) return false;

    const key = getRecordKey(item.id);
    if (likeLoading.value[key]) return false;

    likeLoading.value = {
      ...likeLoading.value,
      [key]: true
    };

    const wasLiked = Boolean(item.isLiked);
    const previousCount = Number(item.likeCount || 0);
    item.justLiked = !wasLiked;
    item.isLiked = !wasLiked;
    item.likeCount = wasLiked ? Math.max(0, previousCount - 1) : previousCount + 1;

    try {
      await toggleEntityLike({
        userId: item.createdId,
        operatorUserId: user.value?.id,
        entityType: 0,
        entityId: String(item.id),
        content: item.content || ""
      });
      return true;
    } catch (error: any) {
      item.isLiked = wasLiked;
      item.likeCount = previousCount;
      showToast(error?.message || "点赞操作失败");
      return false;
    } finally {
      likeLoading.value = {
        ...likeLoading.value,
        [key]: false
      };
    }
  };

  const toggleFollow = async (item: QuoteFeedItemModel) => {
    if (!item.createdId) return false;

    const success = await toggleUserFollow(item);
    if (!success) return false;

    items.value.forEach((record) => {
      if (String(record.createdId) === String(item.createdId)) {
        record.follow = Boolean(item.follow);
      }
    });

    return true;
  };

  const handleFavorite = async (item: QuoteFeedItemModel) => {
    activeQuote.value = item;
    return handleFavoriteClick();
  };

  const handleFavoriteSelection = async (folderId: number | string) => {
    if (!activeQuote.value) return false;
    return addToFolder(folderId, false);
  };

  const handleFavoriteRemoval = async (item: QuoteFeedItemModel) => {
    activeQuote.value = item;
    return cancelFavorite();
  };

  const handleFavoriteFolderCreate = async (
    folderName: string,
    favoritePanelRef?: { value?: { onFolderCreated?: (folderId: number | string, folderName: string) => void } }
  ) => {
    if (!activeQuote.value) return false;
    return handleCreateFolder(folderName, favoritePanelRef);
  };

  return {
    currentUserId,
    activeQuoteId,
    likeLoading,
    followLoading,
    favoriteFolders,
    selectedFolderId,
    folderLoading,
    showFavoritePanel,
    ensureAuthenticated,
    loadFavoriteFolders: loadFolders,
    syncItemsState,
    toggleLike,
    toggleFollow,
    handleFavorite,
    handleFavoriteRemoval,
    handleFavoriteSelection,
    handleFavoriteFolderCreate,
    goToFavorites,
    closeFavoritePanel,
    resetShowFavoritePanel
  };
};
