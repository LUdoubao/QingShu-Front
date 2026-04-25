import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { followTopic, unfollowTopic, fetchTopicListPage } from "@/entities/topic/api";
import type { TopicListItemModel } from "@/entities/topic/model";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { scrollToTop } from "@/shared/lib/scroll";
import { showToast } from "@/shared/lib/toast";

const PAGE_SIZE = 6;

export const useTopicListState = () => {
  const router = useRouter();
  const { authenticated } = useAuthSession();
  const keyword = ref("");
  const activeRecommend = ref<-1 | 1>(-1);
  const topics = ref<TopicListItemModel[]>([]);
  const total = ref(0);
  const currentPage = ref(0);
  const loading = ref(true);
  const loadingMore = ref(false);
  const error = ref("");
  const followLoading = ref<Record<string, boolean>>({});

  const hasMore = computed(() => topics.value.length < total.value);
  const pageState = computed(() => {
    if (loading.value && !topics.value.length) return "loading";
    if (error.value && !topics.value.length) return "error";
    return "ready";
  });
  const showEmpty = computed(() => !loading.value && !error.value && !topics.value.length);
  const stateTitle = computed(() => error.value || "话题列表加载失败");
  const stateDescription = computed(() => (error.value ? "请稍后重试" : ""));

  const ensureAuthenticated = () => {
    if (authenticated.value) return true;
    showToast("请先登录");
    router.push("/login");
    return false;
  };

  const fetchTopics = async (reset = false) => {
    if (loading.value && !reset) return;
    if (loadingMore.value || (!reset && !hasMore.value)) return;

    const nextPage = reset ? 1 : currentPage.value + 1;

    if (reset) {
      loading.value = true;
      error.value = "";
    } else {
      loadingMore.value = true;
    }

    try {
      const payload = await fetchTopicListPage({
        keyword: keyword.value.trim(),
        isRecommend: activeRecommend.value === -1 ? undefined : activeRecommend.value,
        page: nextPage,
        size: PAGE_SIZE
      });

      topics.value = reset ? payload.records : [...topics.value, ...payload.records];
      total.value = payload.total;
      currentPage.value = payload.current;
    } catch (requestError: any) {
      if (reset) {
        topics.value = [];
        total.value = 0;
        currentPage.value = 0;
        error.value = requestError?.message || "加载话题列表失败";
      } else {
        showToast(requestError?.message || "加载更多话题失败");
      }
    } finally {
      loading.value = false;
      loadingMore.value = false;
    }
  };

  const searchTopics = async () => {
    scrollToTop();
    await fetchTopics(true);
  };

  const switchRecommend = async (value: -1 | 1) => {
    if (activeRecommend.value === value) return;
    activeRecommend.value = value;
    await searchTopics();
  };

  const clearKeyword = async () => {
    if (!keyword.value.trim()) return;
    keyword.value = "";
    await searchTopics();
  };

  const toggleTopicFollow = async (topic: TopicListItemModel) => {
    if (!ensureAuthenticated()) return false;

    const key = String(topic.id);
    if (followLoading.value[key]) return false;

    followLoading.value = {
      ...followLoading.value,
      [key]: true
    };

    const wasFollowed = Boolean(topic.followed);

    try {
      if (wasFollowed) {
        await unfollowTopic(topic.id);
      } else {
        await followTopic(topic.id);
      }

      topic.followed = !wasFollowed;
      topic.followCount = wasFollowed ? Math.max(0, topic.followCount - 1) : topic.followCount + 1;
      showToast(topic.followed ? "关注成功" : "取消关注成功");
      return true;
    } catch (requestError: any) {
      showToast(requestError?.message || "操作失败，请稍后重试");
      return false;
    } finally {
      followLoading.value = {
        ...followLoading.value,
        [key]: false
      };
    }
  };

  return {
    keyword,
    activeRecommend,
    topics,
    total,
    loadingMore,
    followLoading,
    hasMore,
    pageState,
    showEmpty,
    stateTitle,
    stateDescription,
    fetchTopics,
    searchTopics,
    switchRecommend,
    clearKeyword,
    toggleTopicFollow
  };
};
