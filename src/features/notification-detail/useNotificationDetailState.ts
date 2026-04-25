import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useNotificationStore } from "@/store/notification";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import {
  deleteNotification,
  fetchNotificationDetailView,
  fetchNotificationUnreadSummary,
  markNotificationRead
} from "@/entities/notification/api";
import { showToast } from "@/shared/lib/toast";

export const useNotificationDetailState = (notificationIdSource: any) => {
  const router = useRouter();
  const { user } = useAuthSession();
  const notificationStore = useNotificationStore();

  const loading = ref(false);
  const deleting = ref(false);
  const error = ref("");
  const detail = ref<any | null>(null);

  const notificationId = computed(() => notificationIdSource?.value ?? notificationIdSource);
  const isAuditNotification = computed(() => detail.value?.action === "AUDIT_QUOTE");
  const canOpenTarget = computed(() => Boolean(detail.value?.primaryTargetPath));

  const refreshUnreadSummary = async () => {
    if (!user.value?.id) return;

    try {
      const summary = await fetchNotificationUnreadSummary(user.value.id);
      notificationStore.setUnreadCount(summary.unreadCount);
    } catch (summaryError) {
      console.error("refreshUnreadSummary failed", summaryError);
    }
  };

  const loadDetail = async () => {
    if (!notificationId.value) return null;

    loading.value = true;
    error.value = "";
    try {
      const payload = await fetchNotificationDetailView(notificationId.value);
      detail.value = payload;

      if (payload.status === "UNREAD") {
        await markNotificationRead(payload.id);
        payload.status = "READ";
        await refreshUnreadSummary();
      }

      return payload;
    } catch (loadError: any) {
      console.error("loadDetail failed", loadError);
      detail.value = null;
      error.value = loadError?.message || "Unable to load notification details.";
      return null;
    } finally {
      loading.value = false;
    }
  };

  const openPrimaryTarget = async () => {
    if (!detail.value?.primaryTargetPath) return false;
    await router.push(detail.value.primaryTargetPath);
    return true;
  };

  const removeNotification = async () => {
    if (!detail.value?.id || deleting.value) return false;

    deleting.value = true;
    try {
      await deleteNotification(detail.value.id);
      showToast("Notification deleted");
      await refreshUnreadSummary();
      await router.push("/notifications");
      return true;
    } catch (deleteError) {
      console.error("removeNotification failed", deleteError);
      showToast("Delete notification failed");
      return false;
    } finally {
      deleting.value = false;
    }
  };

  watch(
    () => notificationId.value,
    async (value) => {
      if (!value) return;
      await loadDetail();
    },
    { immediate: true }
  );

  return {
    loading,
    deleting,
    error,
    detail,
    isAuditNotification,
    canOpenTarget,
    loadDetail,
    openPrimaryTarget,
    removeNotification
  };
};
