import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { fetchDialogUnreadCount, clearAllDialogUnread } from "@/entities/dialog/api";
import {
  fetchLatestNotifications,
  fetchNotificationUnreadCount,
  markNotificationRead,
  markNotificationsBatchRead
} from "@/entities/notification/api";
import { buildNotificationTargetPath } from "@/entities/notification/view";
import { useNotificationStore } from "@/store/notification";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { showToast } from "@/shared/lib/toast";

export const useNotificationBadge = (options: { pollIntervalMs?: number } = {}) => {
  const pollIntervalMs = options.pollIntervalMs ?? 60000;
  const route = useRoute();
  const router = useRouter();
  const { user, authenticated } = useAuthSession();
  const notificationStore = useNotificationStore();
  const notifications = ref<any[]>([]);
  const loadingNotifications = ref(false);
  const showNotifications = ref(false);
  const pollTimer = ref<ReturnType<typeof setInterval> | null>(null);

  const unreadNotificationCount = computed(() => notificationStore.unreadCount);
  const unreadChatCount = computed(() => notificationStore.unreadChatCount);
  const totalUnreadCount = computed(() => unreadNotificationCount.value + unreadChatCount.value);

  const refreshUnreadCounts = async () => {
    if (!authenticated.value || !user.value?.id) {
      notificationStore.setUnreadCount(0);
      notificationStore.setUnreadCountChat(0);
      return;
    }

    try {
      const [notificationUnread, dialogUnread] = await Promise.all([
        fetchNotificationUnreadCount(user.value.id),
        fetchDialogUnreadCount()
      ]);
      notificationStore.setUnreadCount(notificationUnread);
      notificationStore.setUnreadCountChat(dialogUnread);
    } catch (error) {
      console.error("refreshUnreadCounts failed", error);
    }
  };

  const fetchNotifications = async () => {
    if (!authenticated.value || !user.value?.id) {
      notifications.value = [];
      return [];
    }

    loadingNotifications.value = true;
    try {
      notifications.value = (await fetchLatestNotifications({
        userId: user.value.id,
        page: 1,
        size: 5
      })).filter((item) => item?.id);
      return notifications.value;
    } catch (error) {
      console.error("fetchNotifications failed", error);
      notifications.value = [];
      return [];
    } finally {
      loadingNotifications.value = false;
    }
  };

  const markAllAsRead = async () => {
    try {
      await Promise.all([markNotificationsBatchRead([]), clearAllDialogUnread()]);
      notifications.value = notifications.value.map((item) => ({ ...item, status: "READ" }));
      notificationStore.setUnreadCount(0);
      notificationStore.setUnreadCountChat(0);
      showToast("All notifications marked as read");
    } catch (error) {
      console.error("markAllAsRead failed", error);
    }
  };

  const viewNotification = async (notification: any) => {
    if (!notification?.id) return;
    showNotifications.value = false;
    router.push(buildNotificationTargetPath(notification));
    if (notification.status === "UNREAD") {
      try {
        const payload = await markNotificationRead(notification.id);
        notification.status = "READ";
        if (typeof payload?.unreadCount === "number") {
          notificationStore.setUnreadCount(payload.unreadCount);
        } else {
          notificationStore.decrementUnreadCount();
        }
      } catch (error) {
        console.error("viewNotification mark read failed", error);
      }
    }
  };

  const toggleNotifications = async () => {
    showNotifications.value = !showNotifications.value;
    if (showNotifications.value) {
      await fetchNotifications();
    }
  };

  const startPolling = () => {
    if (pollTimer.value) return;
    refreshUnreadCounts();
    pollTimer.value = setInterval(() => {
      refreshUnreadCounts();
    }, pollIntervalMs);
  };

  const stopPolling = () => {
    if (pollTimer.value) {
      clearInterval(pollTimer.value);
      pollTimer.value = null;
    }
  };

  watch(
    () => authenticated.value,
    (authed) => {
      if (authed) {
        startPolling();
      } else {
        stopPolling();
        notifications.value = [];
        notificationStore.setUnreadCount(0);
        notificationStore.setUnreadCountChat(0);
      }
    },
    { immediate: true }
  );

  watch(
    () => route.fullPath,
    () => {
      if (route.path === "/notifications") {
        refreshUnreadCounts();
      }
    }
  );

  onMounted(() => {
    if (authenticated.value) {
      startPolling();
    }
  });

  onBeforeUnmount(() => {
    stopPolling();
  });

  return {
    notifications,
    loadingNotifications,
    showNotifications,
    unreadNotificationCount,
    unreadChatCount,
    totalUnreadCount,
    refreshUnreadCounts,
    fetchNotifications,
    markAllAsRead,
    viewNotification,
    toggleNotifications
  };
};
