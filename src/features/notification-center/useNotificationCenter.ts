import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useNotificationStore } from "@/store/notification";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import {
  fetchNotificationPage,
  fetchNotificationUnreadSummary,
  markNotificationRead,
  markNotificationsBatchRead
} from "@/entities/notification/api";
import type { NotificationModel } from "@/entities/notification/model";
import { buildNotificationTargetPath } from "@/entities/notification/view";
import { showToast } from "@/utils/toast";

interface NotificationCenterOptions {
  pageSize?: number;
}

export const useNotificationCenter = (options: NotificationCenterOptions = {}) => {
  const pageSize = options.pageSize ?? 10;

  const router = useRouter();
  const { user, authenticated } = useAuthSession();
  const notificationStore = useNotificationStore();

  const loading = ref(false);
  const loadingMore = ref(false);
  const currentCategory = ref("all");
  const pageNo = ref(1);
  const hasMore = ref(true);
  const notifications = ref<NotificationModel[]>([]);
  const counts = ref({
    unreadCount: 0,
    commentCount: 0,
    likeCount: 0,
    systemCount: 0
  });

  const categories = computed(() => [
    { label: "All", value: "all", count: counts.value.unreadCount },
    { label: "Comments", value: "COMMENT", count: counts.value.commentCount },
    { label: "Likes", value: "LIKE", count: counts.value.likeCount },
    { label: "System", value: "SYSTEM", count: counts.value.systemCount }
  ]);

  const filteredNotifications = computed(() => notifications.value);

  const groupedNotifications = computed<Record<string, NotificationModel[]>>(() => {
    return filteredNotifications.value.reduce((groups, notification) => {
      const date = new Date(notification.createdTime || "");
      const groupKey = Number.isNaN(date.getTime()) ? "Unknown Time" : date.toISOString().slice(0, 10);
      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(notification);
      return groups;
    }, {} as Record<string, NotificationModel[]>);
  });

  const refreshUnreadSummary = async () => {
    if (!authenticated.value || !user.value?.id) {
      counts.value = {
        unreadCount: 0,
        commentCount: 0,
        likeCount: 0,
        systemCount: 0
      };
      notificationStore.setUnreadCount(0);
      return counts.value;
    }

    try {
      const summary = await fetchNotificationUnreadSummary(user.value.id);
      counts.value = {
        unreadCount: summary.unreadCount,
        commentCount: summary.commentCount,
        likeCount: summary.likeCount,
        systemCount: summary.systemCount
      };
      notificationStore.setUnreadCount(summary.unreadCount);
      return counts.value;
    } catch (error) {
      console.error("refreshUnreadSummary failed", error);
      return counts.value;
    }
  };

  const loadNotifications = async (reset = true) => {
    if (!authenticated.value || !user.value?.id) {
      notifications.value = [];
      return [];
    }

    const requestedPage = reset ? 1 : pageNo.value;
    if (!reset && !hasMore.value) return notifications.value;

    if (reset) {
      loading.value = true;
      pageNo.value = 1;
      hasMore.value = true;
    } else {
      loadingMore.value = true;
    }

    try {
      const page = await fetchNotificationPage({
        userId: user.value.id,
        type: currentCategory.value === "all" ? "" : currentCategory.value,
        page: requestedPage,
        size: pageSize
      });
      notifications.value = reset ? page.records : [...notifications.value, ...page.records];
      hasMore.value = requestedPage * page.size < page.total;
      pageNo.value = requestedPage + 1;
      return notifications.value;
    } catch (error) {
      console.error("loadNotifications failed", error);
      showToast("Load notifications failed");
      return notifications.value;
    } finally {
      loading.value = false;
      loadingMore.value = false;
    }
  };

  const selectCategory = async (category: string) => {
    currentCategory.value = category;
    await loadNotifications(true);
  };

  const openNotification = async (notification: NotificationModel) => {
    if (!notification?.id) return;

    try {
      if (notification.status === "UNREAD") {
        const payload = await markNotificationRead(notification.id);
        notification.status = "READ";
        if (typeof payload?.unreadCount === "number") {
          notificationStore.setUnreadCount(payload.unreadCount);
          counts.value.unreadCount = payload.unreadCount;
        } else {
          await refreshUnreadSummary();
        }
      }
    } catch (error) {
      console.error("openNotification failed", error);
    } finally {
      await router.push(buildNotificationTargetPath(notification));
    }
  };

  const markAllRead = async () => {
    try {
      await markNotificationsBatchRead([]);
      notifications.value = notifications.value.map((item) => ({
        ...item,
        status: "READ"
      }));
      await refreshUnreadSummary();
      showToast("All notifications marked as read");
      return true;
    } catch (error) {
      console.error("markAllRead failed", error);
      showToast("Mark all as read failed");
      return false;
    }
  };

  const loadMore = async () => {
    if (loading.value || loadingMore.value || !hasMore.value) return [];
    return loadNotifications(false);
  };

  watch(
    () => authenticated.value,
    async (value) => {
      if (value) {
        await refreshUnreadSummary();
        await loadNotifications(true);
      } else {
        notifications.value = [];
        counts.value = {
          unreadCount: 0,
          commentCount: 0,
          likeCount: 0,
          systemCount: 0
        };
      }
    },
    { immediate: true }
  );

  return {
    loading,
    loadingMore,
    currentCategory,
    categories,
    notifications,
    filteredNotifications,
    groupedNotifications,
    hasMore,
    refreshUnreadSummary,
    loadNotifications,
    selectCategory,
    openNotification,
    markAllRead,
    loadMore
  };
};
