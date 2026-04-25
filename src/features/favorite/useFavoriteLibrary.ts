import { computed, ref, unref, watch } from "vue";
import { useRouter } from "vue-router";
import {
  fetchFavoriteFolders,
  fetchFavoriteItems,
  removeFavorite,
  renameFavoriteFolder
} from "@/entities/favorite/api";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { recordBehavior, ActionType, Scene } from "@/shared/lib/behavior-tracker";
import { showToast } from "@/shared/lib/toast";

export const useFavoriteLibrary = (targetUserIdSource: any, options: { initialFolderId?: any; scene?: string } = {}) => {
  const router = useRouter();
  const { user } = useAuthSession();
  const scene = options.scene || Scene.PERSONAL;

  const favorites = ref<any[]>([]);
  const favoriteFolders = ref<any[]>([]);
  const loading = ref(false);
  const loadingMore = ref(false);
  const pageNo = ref(1);
  const pageSize = ref(20);
  const total = ref(0);
  const folderId = ref(options.initialFolderId || null);
  const folderName = ref("");
  const hasMore = ref(true);

  const totalPages = computed(() => Math.ceil(total.value / pageSize.value || 1));
  const targetUserId = computed(() => unref(targetUserIdSource));

  const getDefaultFolderId = () => {
    if (!favoriteFolders.value.length) return null;
    const defaultFolder = favoriteFolders.value.find((folder) => Number(folder.isDefault) === 1 || folder.isDefault === true);
    if (defaultFolder) return defaultFolder.id;
    return [...favoriteFolders.value].sort((a, b) => (Number(b.orderNum) || 0) - (Number(a.orderNum) || 0))[0]?.id || null;
  };

  const fetchFolders = async () => {
    if (!targetUserId.value) {
      favoriteFolders.value = [];
      return [];
    }

    try {
      const folders = await fetchFavoriteFolders({
        userId: targetUserId.value,
        type: 0
      });

      favoriteFolders.value = folders.map((folder) => ({
        ...folder,
        editing: false,
        editName: folder.name
      }));

      return favoriteFolders.value;
    } catch (error) {
      console.error("fetchFolders failed", error);
      return [];
    }
  };

  const fetchItems = async (isLoadMore = false) => {
    if (!folderId.value) {
      folderId.value = getDefaultFolderId();
    }

    if (!folderId.value) {
      favorites.value = [];
      loading.value = false;
      loadingMore.value = false;
      return;
    }

    if (!isLoadMore) {
      loading.value = true;
    }

    try {
      const data = await fetchFavoriteItems({
        folderId: folderId.value,
        page: pageNo.value,
        size: pageSize.value,
        userId: targetUserId.value
      });

      total.value = data.total;
      const folder = favoriteFolders.value.find((item) => String(item.id) === String(folderId.value));
      if (folder) {
        folderName.value = folder.name;
      }

      favorites.value = isLoadMore ? [...favorites.value, ...data.records] : data.records;
      hasMore.value = pageNo.value < totalPages.value;
    } catch (error) {
      console.error("fetchItems failed", error);
      showToast("加载收藏内容失败");
    } finally {
      loading.value = false;
      loadingMore.value = false;
    }
  };

  const selectFolder = async (folder: any) => {
    folderId.value = folder.id;
    folderName.value = folder.name;
    pageNo.value = 1;
    hasMore.value = true;
    favorites.value = [];
    await fetchItems();
  };

  const loadMore = async () => {
    if (loading.value || loadingMore.value || !hasMore.value) return;
    if (pageNo.value >= totalPages.value) {
      hasMore.value = false;
      return;
    }

    pageNo.value += 1;
    loadingMore.value = true;
    try {
      await fetchItems(true);
    } catch (error) {
      pageNo.value -= 1;
    }
  };

  const renameFolder = async (folder: any) => {
    const newName = folder.editName?.trim();
    if (!newName) {
      showToast("收藏夹名称不能为空");
      return false;
    }

    if (newName.length > 50) {
      showToast("收藏夹名称不能超过50个字符");
      return false;
    }

    if (newName === folder.name) {
      folder.editing = false;
      return true;
    }

    try {
      await renameFavoriteFolder(folder.id, newName);
      folder.name = newName;
      folder.editing = false;
      if (String(folderId.value) === String(folder.id)) {
        folderName.value = newName;
      }
      showToast("重命名成功");
      return true;
    } catch (error) {
      console.error("renameFolder failed", error);
      showToast("重命名失败");
      return false;
    }
  };

  const removeFavoriteItem = async (favorite: any) => {
    if (!user.value?.id) return false;

    try {
      await removeFavorite({
        quoteId: favorite.quoteId ?? favorite.quote?.id,
        userId: user.value.id
      });
      favorites.value = favorites.value.filter((item) => item.id !== favorite.id);
      total.value = Math.max(0, total.value - 1);

      recordBehavior({
        contentId: favorite.quoteId ?? favorite.quote?.id,
        scene,
        actionType: ActionType.FAVORITE,
        actionValue: -1
      });

      showToast("已取消收藏");
      return true;
    } catch (error) {
      console.error("removeFavoriteItem failed", error);
      showToast("取消收藏失败");
      return false;
    }
  };

  const openFolderManage = (selectedFolderId: number | string) => {
    router.push({
      path: `/folder/manage/${selectedFolderId}`
    });
  };

  const startEdit = (folder: any) => {
    favoriteFolders.value.forEach((item) => {
      item.editing = false;
    });
    folder.editing = true;
    folder.editName = folder.name;
  };

  const cancelEdit = (folder: any) => {
    folder.editing = false;
    folder.editName = folder.name;
  };

  watch(
    () => targetUserId.value,
    async (userId) => {
      if (!userId) return;
      pageNo.value = 1;
      hasMore.value = true;
      favorites.value = [];
      await fetchFolders();
      if (!folderId.value) {
        folderId.value = getDefaultFolderId();
      }
      await fetchItems();
    },
    { immediate: true }
  );

  watch(folderId, () => {
    pageNo.value = 1;
    hasMore.value = true;
    favorites.value = [];
  });

  return {
    favorites,
    favoriteFolders,
    loading,
    loadingMore,
    pageNo,
    pageSize,
    total,
    folderId,
    folderName,
    hasMore,
    totalPages,
    fetchFolders,
    fetchItems,
    selectFolder,
    loadMore,
    renameFolder,
    removeFavoriteItem,
    openFolderManage,
    startEdit,
    cancelEdit
  };
};
