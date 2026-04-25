import { computed, ref, unref, watch } from "vue";
import { useRouter } from "vue-router";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import {
  fetchFollowerPage,
  fetchFollowingPage,
  followUser,
  getRelationCounts,
  unfollowUser
} from "@/entities/relation/api";
import type { RelationUserModel } from "@/entities/relation/model";
import { showToast } from "@/shared/lib/toast";

export type RelationTab = "followers" | "following";

interface UseUserRelationStateOptions {
  initialTab?: RelationTab;
  followerCount?: any;
  followingCount?: any;
}

export const useUserRelationState = (targetUserIdSource: any, options: UseUserRelationStateOptions = {}) => {
  const router = useRouter();
  const { user } = useAuthSession();

  const currentTab = ref<RelationTab>(options.initialTab || "followers");
  const followerCount = ref(Number(unref(options.followerCount) || 0));
  const followingCount = ref(Number(unref(options.followingCount) || 0));

  const followers = ref<RelationUserModel[]>([]);
  const following = ref<RelationUserModel[]>([]);
  const followersLoading = ref(false);
  const followingLoading = ref(false);
  const followersPage = ref(1);
  const followingPage = ref(1);
  const followersHasMore = ref(true);
  const followingHasMore = ref(true);
  const followersPermission = ref(true);
  const followingPermission = ref(true);
  const followLoadingKey = ref("");

  const targetUserId = computed(() => targetUserIdSource?.value ?? targetUserIdSource);
  const isCurrentUser = computed(() => String(user.value?.id) === String(targetUserId.value));

  const resetState = () => {
    followers.value = [];
    following.value = [];
    followersPage.value = 1;
    followingPage.value = 1;
    followersHasMore.value = true;
    followingHasMore.value = true;
    followersPermission.value = true;
    followingPermission.value = true;
    followLoadingKey.value = "";
  };

  const refreshCounts = async () => {
    if (!targetUserId.value) return;

    try {
      const counts = await getRelationCounts(targetUserId.value);
      followerCount.value = Number(counts?.followerCount || 0);
      followingCount.value = Number(counts?.followingCount || 0);
    } catch (error) {
      console.error("refreshRelationCounts failed", error);
    }
  };

  const loadFollowers = async (reset = true) => {
    if (!targetUserId.value) return followers.value;
    if (!reset && !followersHasMore.value) return followers.value;

    const requestedPage = reset ? 1 : followersPage.value;
    followersLoading.value = true;

    try {
      const page = await fetchFollowerPage({
        targetUserId: targetUserId.value,
        pageNo: requestedPage,
        pageSize: 20
      });

      followers.value = reset ? page.records : [...followers.value, ...page.records];
      followersHasMore.value = requestedPage * page.size < page.total;
      followersPage.value = requestedPage + 1;
      followersPermission.value = true;
      followerCount.value = page.total;
      return followers.value;
    } catch (error) {
      console.error("loadFollowers failed", error);
      followersPermission.value = false;
      if (reset) followers.value = [];
      return followers.value;
    } finally {
      followersLoading.value = false;
    }
  };

  const loadFollowing = async (reset = true) => {
    if (!targetUserId.value) return following.value;
    if (!reset && !followingHasMore.value) return following.value;

    const requestedPage = reset ? 1 : followingPage.value;
    followingLoading.value = true;

    try {
      const page = await fetchFollowingPage({
        userId: targetUserId.value,
        pageNo: requestedPage,
        pageSize: 20
      });

      following.value = reset ? page.records : [...following.value, ...page.records];
      followingHasMore.value = requestedPage * page.size < page.total;
      followingPage.value = requestedPage + 1;
      followingPermission.value = true;
      followingCount.value = page.total;
      return following.value;
    } catch (error) {
      console.error("loadFollowing failed", error);
      followingPermission.value = false;
      if (reset) following.value = [];
      return following.value;
    } finally {
      followingLoading.value = false;
    }
  };

  const loadCurrentTab = async (reset = true) => {
    if (currentTab.value === "followers") {
      return loadFollowers(reset);
    }

    return loadFollowing(reset);
  };

  const switchTab = async (tab: RelationTab) => {
    if (currentTab.value === tab) return;
    currentTab.value = tab;
    await loadCurrentTab(true);
  };

  const updateRelationItem = (userId: number | string, follow: boolean) => {
    followers.value = followers.value.map((item) =>
      String(item.id) === String(userId) ? { ...item, follow } : item
    );
    following.value = following.value.map((item) =>
      String(item.id) === String(userId) ? { ...item, follow } : item
    );
  };

  const toggleFollow = async (item: RelationUserModel, key: string) => {
    if (!item?.id || followLoadingKey.value) return false;

    const wasFollowing = Boolean(item.follow);
    followLoadingKey.value = key;

    try {
      if (wasFollowing) {
        await unfollowUser(item.id);
      } else {
        await followUser(item.id);
      }

      updateRelationItem(item.id, !wasFollowing);

      if (isCurrentUser.value) {
        followingCount.value = wasFollowing
          ? Math.max(0, followingCount.value - 1)
          : followingCount.value + 1;

        if (wasFollowing) {
          following.value = following.value.filter((entry) => String(entry.id) !== String(item.id));
        }
      }

      showToast(wasFollowing ? "已取消关注" : "关注成功");
      return true;
    } catch (error) {
      console.error("toggleFollow failed", error);
      showToast("关注操作失败");
      return false;
    } finally {
      followLoadingKey.value = "";
    }
  };

  const navigateToUserProfile = (userId: number | string) => {
    router.push(`/user/profile/${userId}`);
  };

  const navigateToPublish = () => router.push("/quotes/create");
  const navigateToDiscover = () => router.push("/quotes");

  watch(
    () => targetUserId.value,
    async (value) => {
      if (!value) return;
      resetState();
      await refreshCounts();
      await loadCurrentTab(true);
    },
    { immediate: true }
  );

  watch(
    () => unref(options.followerCount),
    (value) => {
      if (value == null) return;
      followerCount.value = Number(value || 0);
    }
  );

  watch(
    () => unref(options.followingCount),
    (value) => {
      if (value == null) return;
      followingCount.value = Number(value || 0);
    }
  );

  return {
    currentTab,
    followerCount,
    followingCount,
    followers,
    following,
    followersLoading,
    followingLoading,
    followersHasMore,
    followingHasMore,
    followersPermission,
    followingPermission,
    followLoadingKey,
    isCurrentUser,
    refreshCounts,
    loadFollowers,
    loadFollowing,
    loadCurrentTab,
    switchTab,
    toggleFollow,
    navigateToUserProfile,
    navigateToPublish,
    navigateToDiscover
  };
};
