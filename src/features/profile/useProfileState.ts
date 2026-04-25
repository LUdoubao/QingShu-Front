import { computed, ref, unref, watch } from "vue";
import { fetchUserWithSignature } from "@/entities/user/api";
import { fetchOriginalQuotes } from "@/entities/quote/api";
import { fetchLikedList } from "@/entities/like/api";
import { showToast } from "@/shared/lib/toast";

export const useProfileState = (targetUserIdSource: any) => {
  const loading = ref(true);
  const user = ref<any>({
    id: null,
    username: "",
    nickname: "",
    email: "",
    signature: "",
    avatarUrl: "",
    bgUrl: "",
    createdTime: "",
    role: "USER"
  });
  const works = ref<any[]>([]);
  const workCount = ref(0);
  const workLoading = ref(false);
  const workPermission = ref(true);
  const likedList = ref<any[]>([]);
  const likedLoading = ref(false);

  const targetUserId = computed(() => unref(targetUserIdSource));
  const displayName = computed(() => user.value.nickname || user.value.username || "用户");
  const avatarUrl = computed(() => user.value.avatarUrl || "/images/default-avatar.jpg");
  const bgUrl = computed(() => user.value.bgUrl || "/images/default-avatar.jpg");

  const fetchUserProfile = async () => {
    if (!targetUserId.value) return;
    loading.value = true;
    try {
      user.value = await fetchUserWithSignature(targetUserId.value);
    } catch (error) {
      console.error("fetchUserProfile failed", error);
      showToast("获取用户信息失败");
    } finally {
      loading.value = false;
    }
  };

  const fetchWorkList = async () => {
    if (!targetUserId.value) return;
    workLoading.value = true;
    try {
      const data = await fetchOriginalQuotes({
        userId: targetUserId.value,
        page: 1,
        size: 20,
        original: 1
      });
      workPermission.value = true;
      works.value = data.records;
      workCount.value = data.total;
    } catch (error) {
      workPermission.value = false;
      works.value = [];
      workCount.value = 0;
    } finally {
      workLoading.value = false;
    }
  };

  const fetchLikedItems = async () => {
    if (!targetUserId.value) return;
    likedLoading.value = true;
    try {
      const data = await fetchLikedList({
        userId: targetUserId.value,
        page: 1,
        size: 20
      });
      likedList.value = data.records || [];
    } catch (error) {
      console.error("fetchLikedItems failed", error);
    } finally {
      likedLoading.value = false;
    }
  };

  watch(
    () => targetUserId.value,
    async (userId) => {
      if (!userId) return;
      await fetchUserProfile();
      await Promise.all([fetchWorkList(), fetchLikedItems()]);
    },
    { immediate: true }
  );

  return {
    loading,
    user,
    works,
    workCount,
    workLoading,
    workPermission,
    likedList,
    likedLoading,
    displayName,
    avatarUrl,
    bgUrl,
    fetchUserProfile,
    fetchWorkList,
    fetchLikedItems
  };
};
