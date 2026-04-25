import { ref } from "vue";
import { useRouter } from "vue-router";
import { followUser, unfollowUser } from "@/entities/relation/api";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { showToast } from "@/shared/lib/toast";

export const useUserFollow = () => {
  const router = useRouter();
  const { user, authenticated } = useAuthSession();
  const followLoading = ref<Record<string | number, boolean>>({});

  const ensureLogin = () => {
    if (authenticated.value) return true;

    showToast("请先登录");
    router.push("/login");
    return false;
  };

  const toggleFollow = async (target: any) => {
    if (!ensureLogin()) return false;

    const targetUserId = Number(target?.createdId ?? target?.targetUserId ?? target?.userId);
    if (!targetUserId || String(user.value?.id) === String(targetUserId)) return false;

    followLoading.value = {
      ...followLoading.value,
      [targetUserId]: true
    };

    try {
      if (target.follow) {
        await unfollowUser(targetUserId);
        target.follow = false;
      } else {
        await followUser(targetUserId);
        target.follow = true;
      }

      return true;
    } catch (error: any) {
      showToast(error?.message || "关注操作失败");
      return false;
    } finally {
      followLoading.value = {
        ...followLoading.value,
        [targetUserId]: false
      };
    }
  };

  return {
    followLoading,
    toggleFollow,
    ensureLogin
  };
};
