import { ref } from "vue";
import { fetchFollowFeed } from "@/entities/feed/api";
import { getFollowing, checkProfilePermission } from "@/entities/relation/api";
import { fetchQuoteDetailModel } from "@/entities/quote/api";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { showToast } from "@/shared/lib/toast";

export const useFollowFeedState = () => {
  const { user } = useAuthSession();
  const dynamicList = ref<any[]>([]);
  const currentIndex = ref(0);
  const currentQuote = ref<any>(null);
  const loading = ref(false);
  const loadingQuoteDetail = ref(false);
  const page = ref(1);
  const size = ref(5);
  const sortType = ref(0);
  const hasMore = ref(true);
  const selectedTargetUserId = ref<number | string | null>(null);
  const activeFollowingUserId = ref<number | string | null>(null);
  const followingList = ref<any[]>([]);
  const followingLoading = ref(false);
  const followingPage = ref(1);
  const followingSize = ref(20);
  const hasMoreFollowing = ref(true);

  const fetchDynamicList = async (reset = false) => {
    if (loading.value) return;

    if (reset) {
      page.value = 1;
      dynamicList.value = [];
      hasMore.value = true;
      currentIndex.value = 0;
    }

    if (!hasMore.value) return;

    loading.value = true;
    try {
      const data = await fetchFollowFeed({
        page: page.value,
        size: size.value,
        sortType: sortType.value,
        targetUserId: selectedTargetUserId.value
      });

      dynamicList.value = reset ? data.list : [...dynamicList.value, ...data.list];
      hasMore.value = dynamicList.value.length < data.total;
      page.value += 1;

      if (dynamicList.value.length) {
        const active = dynamicList.value[currentIndex.value] || dynamicList.value[0];
        await fetchQuoteDetail(active.targetId);
      } else {
        currentQuote.value = null;
      }
    } catch (error: any) {
      showToast(error?.message || "加载动态失败");
    } finally {
      loading.value = false;
    }
  };

  const fetchQuoteDetail = async (quoteId: number | string) => {
    if (!quoteId) return null;
    loadingQuoteDetail.value = true;
    try {
      currentQuote.value = await fetchQuoteDetailModel(quoteId);
      return currentQuote.value;
    } catch (error: any) {
      showToast(error?.message || "加载引文详情失败");
      currentQuote.value = null;
      return null;
    } finally {
      loadingQuoteDetail.value = false;
    }
  };

  const switchDynamic = async (index: number) => {
    if (index < 0 || index >= dynamicList.value.length) return;
    currentIndex.value = index;
    await fetchQuoteDetail(dynamicList.value[index].targetId);
  };

  const fetchFollowingList = async (reset = false) => {
    if (!user.value?.id || followingLoading.value) {
      if (!user.value?.id) followingList.value = [];
      return;
    }

    if (reset) {
      followingPage.value = 1;
      followingList.value = [];
      hasMoreFollowing.value = true;
    }

    if (!hasMoreFollowing.value) return;

    followingLoading.value = true;
    try {
      const data = await getFollowing({
        userId: user.value.id,
        page: followingPage.value,
        size: followingSize.value
      });
      const records = Array.isArray(data?.list) ? data.list : Array.isArray(data?.records) ? data.records : [];
      followingList.value = reset ? records : [...followingList.value, ...records];
      hasMoreFollowing.value = followingList.value.length < Number(data?.total || 0);
      followingPage.value += 1;
    } catch (error: any) {
      showToast(error?.message || "加载关注列表失败");
    } finally {
      followingLoading.value = false;
    }
  };

  const selectFollowingUser = async (userId: number | string) => {
    selectedTargetUserId.value = userId;
    activeFollowingUserId.value = userId;
    await fetchDynamicList(true);
  };

  const clearFollowingFilter = async () => {
    selectedTargetUserId.value = null;
    activeFollowingUserId.value = null;
    await fetchDynamicList(true);
  };

  const loadNext = async () => {
    if (currentIndex.value < dynamicList.value.length - 1) {
      await switchDynamic(currentIndex.value + 1);
      return;
    }

    if (hasMore.value) {
      await fetchDynamicList(false);
      if (currentIndex.value < dynamicList.value.length - 1) {
        await switchDynamic(currentIndex.value + 1);
      }
    }
  };

  const loadPrevious = async () => {
    if (currentIndex.value > 0) {
      await switchDynamic(currentIndex.value - 1);
    }
  };

  const checkUserProfilePermission = async (targetUserId: number | string) => {
    try {
      return await checkProfilePermission(targetUserId);
    } catch (error) {
      return false;
    }
  };

  return {
    dynamicList,
    currentIndex,
    currentQuote,
    loading,
    loadingQuoteDetail,
    hasMore,
    selectedTargetUserId,
    activeFollowingUserId,
    followingList,
    followingLoading,
    fetchDynamicList,
    fetchQuoteDetail,
    switchDynamic,
    fetchFollowingList,
    selectFollowingUser,
    clearFollowingFilter,
    loadNext,
    loadPrevious,
    checkUserProfilePermission
  };
};
