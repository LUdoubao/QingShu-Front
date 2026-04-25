import { ref, watch, type Ref } from "vue";
import { useRouter } from "vue-router";
import {
  addFavorite,
  createFavoriteFolder,
  fetchFavoriteCounts,
  fetchFavoriteFolders,
  fetchFavoriteStatus,
  removeFavorite
} from "@/entities/favorite/api";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { showToast } from "@/shared/lib/toast";

export interface FavoriteTarget {
  id: number | string;
  isFavorited?: boolean;
  favoriteCount?: number;
}

export const useFavoriteFolders = (targetRef: Ref<FavoriteTarget | null>) => {
  const router = useRouter();
  const { user, authenticated } = useAuthSession();
  const favoriteFolders = ref<any[]>([]);
  const selectedItem = ref<FavoriteTarget | null>(null);
  const selectedFolderId = ref<number | string | null>(null);
  const defaultFolderId = ref<number | string | null>(null);
  const folderLoading = ref(false);
  const showFavoritePanel = ref(false);

  const ensureAuthenticated = () => {
    if (authenticated.value) return true;
    showToast("请先登录");
    router.push("/login");
    return false;
  };

  const syncFavoriteState = async () => {
    if (!targetRef.value?.id || !user.value?.id) return;

    try {
      const statusMap = await fetchFavoriteStatus([targetRef.value.id], user.value.id);
      const countMap = await fetchFavoriteCounts([targetRef.value.id]);
      targetRef.value.isFavorited = Boolean(statusMap[String(targetRef.value.id)] ?? statusMap[targetRef.value.id as any]);
      targetRef.value.favoriteCount = Number(countMap[String(targetRef.value.id)] ?? countMap[targetRef.value.id as any] ?? 0);
    } catch (error) {
      console.error("syncFavoriteState failed", error);
    }
  };

  const loadFolders = async () => {
    if (!ensureAuthenticated()) return [];
    folderLoading.value = true;
    try {
      const data = await fetchFavoriteFolders({
        userId: user.value?.id,
        type: 0
      });
      defaultFolderId.value = data.find((item) => Number(item.isDefault) === 1)?.id ?? null;
      favoriteFolders.value = data.filter((item) => Number(item.isDefault) !== 1);
      return favoriteFolders.value;
    } catch (error: any) {
      showToast(error?.message || "获取收藏夹失败");
      return [];
    } finally {
      folderLoading.value = false;
    }
  };

  const addToFolder = async (folderId: number | string, isDefault = false) => {
    if (!ensureAuthenticated() || !targetRef.value?.id) return false;

    const target = targetRef.value;
    const wasFavorited = Boolean(target.isFavorited);
    const oldCount = Number(target.favoriteCount || 0);

    if (isDefault) {
      target.isFavorited = true;
      target.favoriteCount = oldCount + 1;
      showFavoritePanel.value = true;
    }

    try {
      await addFavorite({
        userId: Number(user.value?.id),
        type: 0,
        folderId,
        quoteId: target.id
      });
      selectedItem.value = target;
      selectedFolderId.value = folderId;
      return true;
    } catch (error: any) {
      target.isFavorited = wasFavorited;
      target.favoriteCount = oldCount;
      showToast(error?.message || "收藏失败");
      return false;
    }
  };

  const cancelFavorite = async () => {
    if (!ensureAuthenticated() || !targetRef.value?.id) return false;

    const target = targetRef.value;
    const wasFavorited = Boolean(target.isFavorited);
    const oldCount = Number(target.favoriteCount || 0);
    target.isFavorited = false;
    target.favoriteCount = Math.max(0, oldCount - 1);

    try {
      await removeFavorite({
        userId: Number(user.value?.id),
        type: 0,
        quoteId: target.id
      });
      return true;
    } catch (error: any) {
      target.isFavorited = wasFavorited;
      target.favoriteCount = oldCount;
      showToast(error?.message || "取消收藏失败");
      return false;
    }
  };

  const handleFavoriteClick = async () => {
    if (!ensureAuthenticated() || !targetRef.value) return false;
    if (targetRef.value.isFavorited) {
      return cancelFavorite();
    }

    await loadFolders();
    if (!defaultFolderId.value) {
      showFavoritePanel.value = true;
      selectedItem.value = targetRef.value;
      selectedFolderId.value = null;
      return false;
    }

    return addToFolder(defaultFolderId.value, true);
  };

  const handleCreateFolder = async (folderName: string, favoritePanelRef?: { value?: { onFolderCreated?: (folderId: number | string, folderName: string) => void } }) => {
    if (!ensureAuthenticated() || !folderName.trim()) return false;

    try {
      const folder = await createFavoriteFolder({
        userId: Number(user.value?.id),
        folderName
      });
      await loadFolders();
      await addToFolder(folder.id, false);
      favoritePanelRef?.value?.onFolderCreated?.(folder.id, folderName);
      return true;
    } catch (error: any) {
      showToast(error?.message || "创建收藏夹失败");
      return false;
    }
  };

  const goToFavorites = (folderId: number | string) => {
    router.push({
      path: `/folder/manage/${folderId}`,
      query: { folderId }
    });
  };

  const closeFavoritePanel = () => {
    showFavoritePanel.value = false;
    selectedFolderId.value = null;
  };

  const resetShowFavoritePanel = () => {
    showFavoritePanel.value = false;
    selectedFolderId.value = null;
  };

  watch(
    () => targetRef.value?.id,
    async (id) => {
      if (id && user.value?.id) {
        await syncFavoriteState();
      }
    },
    { immediate: false }
  );

  return {
    favoriteFolders,
    selectedItem,
    selectedFolderId,
    defaultFolderId,
    folderLoading,
    showFavoritePanel,
    syncFavoriteState,
    loadFolders,
    addToFolder,
    cancelFavorite,
    handleFavoriteClick,
    handleCreateFolder,
    goToFavorites,
    closeFavoritePanel,
    resetShowFavoritePanel
  };
};
