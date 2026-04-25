import { ref } from "vue";
import { fetchBlockedUserPage, unblockUser } from "@/entities/block/api";
import { showToast } from "@/shared/lib/toast";

export const useBlocklistState = (options: { pageSize?: number } = {}) => {
  const pageSize = options.pageSize ?? 10;

  const users = ref<any[]>([]);
  const loading = ref(false);
  const loadingMore = ref(false);
  const hasMore = ref(true);
  const page = ref(1);
  const operationLoading = ref<Record<string, boolean>>({});

  const loadBlockedUsers = async (reset = true) => {
    if (!reset && !hasMore.value) return users.value;

    const nextPage = reset ? 1 : page.value;
    if (reset) {
      loading.value = true;
      hasMore.value = true;
    } else {
      loadingMore.value = true;
    }

    try {
      const response = await fetchBlockedUserPage({
        page: nextPage,
        size: pageSize
      });
      users.value = reset ? response.records : [...users.value, ...response.records];
      hasMore.value = nextPage * response.size < response.total;
      page.value = nextPage + 1;
      return users.value;
    } catch (loadError) {
      console.error("loadBlockedUsers failed", loadError);
      showToast("Load blacklist failed");
      return users.value;
    } finally {
      loading.value = false;
      loadingMore.value = false;
    }
  };

  const loadMore = async () => {
    if (loading.value || loadingMore.value || !hasMore.value) return [];
    return loadBlockedUsers(false);
  };

  const removeBlockedUser = async (targetUserId: number | string) => {
    const key = String(targetUserId);
    operationLoading.value = {
      ...operationLoading.value,
      [key]: true
    };

    try {
      await unblockUser(targetUserId);
      users.value = users.value.filter((item) => String(item.id) !== key);
      showToast("User removed from blacklist");
      return true;
    } catch (removeError) {
      console.error("removeBlockedUser failed", removeError);
      showToast("Remove blacklist user failed");
      return false;
    } finally {
      operationLoading.value = {
        ...operationLoading.value,
        [key]: false
      };
    }
  };

  return {
    users,
    loading,
    loadingMore,
    hasMore,
    page,
    operationLoading,
    loadBlockedUsers,
    loadMore,
    removeBlockedUser
  };
};
