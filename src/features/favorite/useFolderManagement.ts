import { computed, ref, watch } from "vue";
import {
  batchDeleteFavoriteItems,
  deleteFavoriteFolder,
  fetchFavoriteFolderDetail,
  fetchFavoriteItems,
  renameFavoriteFolder
} from "@/entities/favorite/api";
import type { FavoriteItemModel } from "@/entities/favorite/model";
import { showToast } from "@/shared/lib/toast";

export const useFolderManagement = (folderIdSource: any) => {
  const folderId = computed(() => folderIdSource?.value ?? folderIdSource);

  const folderName = ref("");
  const total = ref(0);
  const createdTime = ref("");
  const userAvatarUrl = ref("/images/default-avatar.jpg");
  const userName = ref("");
  const items = ref<FavoriteItemModel[]>([]);
  const loading = ref(false);
  const loadingMore = ref(false);
  const pageNo = ref(1);
  const pageSize = ref(20);
  const hasMore = ref(true);
  const selectedIds = ref<Array<number | string>>([]);
  const isBatchManage = ref(false);
  const newFolderName = ref("");

  const selectedAll = computed(() => {
    return items.value.length > 0 && items.value.length === selectedIds.value.length;
  });

  const fetchFolderDetail = async () => {
    if (!folderId.value) return null;

    try {
      const detail = await fetchFavoriteFolderDetail(folderId.value);
      folderName.value = detail.name;
      total.value = detail.total;
      createdTime.value = detail.createdTime;
      userAvatarUrl.value = detail.userAvatarUrl;
      userName.value = detail.userName;
      newFolderName.value = detail.name;
      return detail;
    } catch (error) {
      console.error("fetchFolderDetail failed", error);
      showToast("加载收藏夹失败");
      return null;
    }
  };

  const fetchItems = async (reset = true) => {
    if (!folderId.value) return [];
    if (!reset && !hasMore.value) return items.value;

    const requestedPage = reset ? 1 : pageNo.value;
    if (reset) {
      loading.value = true;
      pageNo.value = 1;
      hasMore.value = true;
    } else {
      loadingMore.value = true;
    }

    try {
      const page = await fetchFavoriteItems({
        folderId: folderId.value,
        page: requestedPage,
        size: pageSize.value
      });
      items.value = reset ? page.records : [...items.value, ...page.records];
      total.value = page.total;
      hasMore.value = requestedPage * page.size < page.total;
      pageNo.value = requestedPage + 1;
      return items.value;
    } catch (error) {
      console.error("fetchItems failed", error);
      showToast("加载收藏内容失败");
      return items.value;
    } finally {
      loading.value = false;
      loadingMore.value = false;
    }
  };

  const loadMore = async () => {
    if (loading.value || loadingMore.value || !hasMore.value) return [];
    return fetchItems(false);
  };

  const toggleSelectItem = (quoteId: number | string) => {
    if (selectedIds.value.includes(quoteId)) {
      selectedIds.value = selectedIds.value.filter((item) => String(item) !== String(quoteId));
      return;
    }
    selectedIds.value = [...selectedIds.value, quoteId];
  };

  const toggleSelectAll = () => {
    if (selectedAll.value) {
      selectedIds.value = [];
      return;
    }
    selectedIds.value = items.value.map((item) => item.quoteId ?? item.quote?.id).filter(Boolean) as Array<number | string>;
  };

  const batchDelete = async () => {
    if (!folderId.value || !selectedIds.value.length) return false;

    try {
      await batchDeleteFavoriteItems({
        folderId: folderId.value,
        quoteIds: selectedIds.value
      });
      items.value = items.value.filter(
        (item) => !selectedIds.value.includes((item.quoteId ?? item.quote?.id) as number | string)
      );
      total.value = Math.max(0, total.value - selectedIds.value.length);
      selectedIds.value = [];
      showToast("已移除选中内容");
      return true;
    } catch (error) {
      console.error("batchDelete failed", error);
      showToast("批量移除失败");
      return false;
    }
  };

  const submitRename = async () => {
    if (!folderId.value || !newFolderName.value.trim()) return false;

    try {
      await renameFavoriteFolder(folderId.value, newFolderName.value.trim());
      folderName.value = newFolderName.value.trim();
      showToast("收藏夹名称已更新");
      return true;
    } catch (error) {
      console.error("submitRename failed", error);
      showToast("重命名失败");
      return false;
    }
  };

  const submitDeleteFolder = async () => {
    if (!folderId.value) return false;

    try {
      await deleteFavoriteFolder(folderId.value);
      showToast("收藏夹已删除");
      return true;
    } catch (error) {
      console.error("submitDeleteFolder failed", error);
      showToast("删除收藏夹失败");
      return false;
    }
  };

  const resetSelection = () => {
    selectedIds.value = [];
    isBatchManage.value = false;
  };

  watch(
    () => folderId.value,
    async (value) => {
      if (!value) return;
      resetSelection();
      await fetchFolderDetail();
      await fetchItems(true);
    },
    { immediate: true }
  );

  return {
    folderId,
    folderName,
    total,
    createdTime,
    userAvatarUrl,
    userName,
    items,
    loading,
    loadingMore,
    hasMore,
    selectedIds,
    selectedAll,
    isBatchManage,
    newFolderName,
    fetchFolderDetail,
    fetchItems,
    loadMore,
    toggleSelectItem,
    toggleSelectAll,
    batchDelete,
    submitRename,
    submitDeleteFolder,
    resetSelection
  };
};
