import { computed, ref, type Ref } from "vue";
import { useRouter } from "vue-router";
import { fetchLikeStatus, toggleEntityLike } from "@/entities/like/api";
import { followUser, unfollowUser } from "@/entities/relation/api";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { showToast } from "@/shared/lib/toast";

export interface InteractiveQuote {
  id: number | string;
  createdId?: number | string;
  content?: string;
  isLiked?: boolean;
  likeCount?: number;
  follow?: boolean;
  justLiked?: boolean;
}

export const useQuoteInteraction = (quoteRef: Ref<InteractiveQuote | null>) => {
  const router = useRouter();
  const { user, authenticated } = useAuthSession();
  const likeLoading = ref(false);
  const followLoading = ref<Record<string | number, boolean>>({});

  const currentUserId = computed(() => user.value?.id);

  const ensureAuthenticated = () => {
    if (authenticated.value) return true;
    showToast("请先登录");
    router.push("/login");
    return false;
  };

  const syncLikeStatus = async () => {
    if (!quoteRef.value?.id || !currentUserId.value) return;

    try {
      const results = await fetchLikeStatus({
        userId: currentUserId.value,
        entities: [{ entityType: 0, entityId: String(quoteRef.value.id) }]
      });
      const status = results.find((item) => item.entityId === String(quoteRef.value?.id));
      if (status && quoteRef.value) {
        quoteRef.value.isLiked = status.liked;
        quoteRef.value.likeCount = status.count;
      }
    } catch (error) {
      console.error("syncLikeStatus failed", error);
    }
  };

  const toggleLike = async () => {
    if (!ensureAuthenticated() || !quoteRef.value || likeLoading.value) return false;

    const quote = quoteRef.value;
    const wasLiked = Boolean(quote.isLiked);
    likeLoading.value = true;

    if (!wasLiked) {
      quote.justLiked = true;
    }
    quote.isLiked = !wasLiked;
    quote.likeCount = wasLiked ? Math.max(0, (quote.likeCount || 0) - 1) : (quote.likeCount || 0) + 1;

    try {
      await toggleEntityLike({
        userId: quote.createdId,
        operatorUserId: currentUserId.value,
        entityType: 0,
        entityId: String(quote.id),
        content: quote.content || ""
      });
      return true;
    } catch (error: any) {
      quote.isLiked = wasLiked;
      quote.likeCount = wasLiked ? (quote.likeCount || 0) + 1 : Math.max(0, (quote.likeCount || 0) - 1);
      showToast(error?.message || "操作失败");
      return false;
    } finally {
      likeLoading.value = false;
    }
  };

  const toggleFollow = async (target = quoteRef.value) => {
    if (!ensureAuthenticated() || !target?.createdId) return false;
    const targetUserId = Number(target.createdId);
    if (!targetUserId || String(currentUserId.value) === String(targetUserId)) return false;

    followLoading.value = {
      ...followLoading.value,
      [targetUserId]: true
    };

    const wasFollowing = Boolean(target.follow);
    target.follow = !wasFollowing;

    try {
      if (wasFollowing) {
        await unfollowUser(targetUserId);
      } else {
        await followUser(targetUserId);
      }
      return true;
    } catch (error: any) {
      target.follow = wasFollowing;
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
    currentUserId,
    likeLoading,
    followLoading,
    ensureAuthenticated,
    syncLikeStatus,
    toggleLike,
    toggleFollow
  };
};
