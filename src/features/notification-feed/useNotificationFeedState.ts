import { ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useNotificationStore } from "@/store/notification";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import {
  fetchNotificationPage,
  fetchNotificationUnreadSummary,
  markNotificationsBatchRead
} from "@/entities/notification/api";
import { buildNotificationTargetPath } from "@/entities/notification/view";
import { showToast } from "@/shared/lib/toast";

export const useNotificationFeedState = (options: {
  notificationType: string;
  initialAction?: string;
  pageSize?: number;
  autoRead?: boolean;
}) => {
  const router = useRouter();
  const { user } = useAuthSession();
  const notificationStore = useNotificationStore();

  const pageSize = options.pageSize ?? 20;
  const action = ref(options.initialAction || "");
  const page = ref(1);
  const loading = ref(false);
  const loadingMore = ref(false);
  const hasMore = ref(true);
  const notifications = ref<any[]>([]);

  const refreshUnreadSummary = async () => {
    if (!user.value?.id) return;

    try {
      const summary = await fetchNotificationUnreadSummary(user.value.id);
      notificationStore.setUnreadCount(summary.unreadCount);
    } catch (summaryError) {
      console.error("refreshUnreadSummary failed", summaryError);
    }
  };

  const markLoadedNotificationsRead = async () => {
    if (!options.autoRead) return;

    const ids = notifications.value.filter((item) => item.status === "UNREAD").map((item) => item.id);
    if (!ids.length) return;

    try {
      await markNotificationsBatchRead(ids);
      notifications.value = notifications.value.map((item) => ({
        ...item,
        status: "READ"
      }));
      await refreshUnreadSummary();
    } catch (readError) {
      console.error("markLoadedNotificationsRead failed", readError);
    }
  };

  const loadNotifications = async (reset = true) => {
    if (!user.value?.id) return [];
    if (!reset && !hasMore.value) return notifications.value;

    const nextPage = reset ? 1 : page.value;
    if (reset) {
      loading.value = true;
      hasMore.value = true;
    } else {
      loadingMore.value = true;
    }

    try {
      const response = await fetchNotificationPage({
        userId: user.value.id,
        type: options.notificationType,
        action: action.value,
        page: nextPage,
        size: pageSize
      });
      notifications.value = reset ? response.records : [...notifications.value, ...response.records];
      hasMore.value = nextPage * response.size < response.total;
      page.value = nextPage + 1;
      await markLoadedNotificationsRead();
      return notifications.value;
    } catch (loadError) {
      console.error("loadNotifications failed", loadError);
      showToast("Load notifications failed");
      return notifications.value;
    } finally {
      loading.value = false;
      loadingMore.value = false;
    }
  };

  const setAction = async (nextAction: string) => {
    action.value = nextAction || "";
    page.value = 1;
    hasMore.value = true;
    await loadNotifications(true);
  };

  const openNotification = async (notification: any) => {
    await router.push(buildNotificationTargetPath(notification));
  };

  const loadMore = async () => {
    if (loading.value || loadingMore.value || !hasMore.value) return [];
    return loadNotifications(false);
  };

  watch(
    () => user.value?.id,
    async (value) => {
      if (!value) {
        notifications.value = [];
        return;
      }
      await loadNotifications(true);
    },
    { immediate: true }
  );

  return {
    action,
    page,
    loading,
    loadingMore,
    hasMore,
    notifications,
    refreshUnreadSummary,
    loadNotifications,
    setAction,
    openNotification,
    loadMore
  };
};
