import { computed, ref, unref, watch } from "vue";
import { getFollowRelationStatus, getRelationCounts, followUser, unfollowUser } from "@/entities/relation/api";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { showToast } from "@/shared/lib/toast";

export const useProfileRelation = (targetUserIdSource: any) => {
  const { user, authenticated } = useAuthSession();
  const followingCount = ref(0);
  const followerCount = ref(0);
  const isFollowing = ref(false);
  const followLoading = ref(false);

  const targetUserId = computed(() => unref(targetUserIdSource));
  const isCurrentUser = computed(() => String(user.value?.id) === String(targetUserId.value));

  const fetchRelationState = async () => {
    if (!targetUserId.value) return;
    try {
      const counts = await getRelationCounts(targetUserId.value);
      followingCount.value = counts?.followingCount || 0;
      followerCount.value = counts?.followerCount || 0;
    } catch (error) {
      console.error("fetchRelationCounts failed", error);
    }

    if (!authenticated.value || isCurrentUser.value) {
      isFollowing.value = false;
      return;
    }

    try {
      isFollowing.value = Boolean(await getFollowRelationStatus(targetUserId.value));
    } catch (error) {
      console.error("fetchFollowRelationStatus failed", error);
    }
  };

  const toggleFollow = async () => {
    if (!authenticated.value) {
      showToast("请先登录");
      return false;
    }
    if (!targetUserId.value || isCurrentUser.value || followLoading.value) return false;

    followLoading.value = true;
    const wasFollowing = isFollowing.value;
    isFollowing.value = !wasFollowing;
    followerCount.value = wasFollowing ? Math.max(0, followerCount.value - 1) : followerCount.value + 1;
    try {
      if (wasFollowing) {
        await unfollowUser(targetUserId.value);
      } else {
        await followUser(targetUserId.value);
      }
      return true;
    } catch (error) {
      isFollowing.value = wasFollowing;
      followerCount.value = wasFollowing ? followerCount.value + 1 : Math.max(0, followerCount.value - 1);
      showToast("关注操作失败");
      return false;
    } finally {
      followLoading.value = false;
    }
  };

  watch(
    () => targetUserId.value,
    async (userId) => {
      if (!userId) return;
      await fetchRelationState();
    },
    { immediate: true }
  );

  return {
    followingCount,
    followerCount,
    isFollowing,
    followLoading,
    isCurrentUser,
    fetchRelationState,
    toggleFollow
  };
};
