import { computed, ref } from "vue";
import { useNotificationStore } from "@/store/notification";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { fetchDialogSessionPage } from "@/entities/dialog/api";

export const useChatPreviewState = (options: { pageSize?: number } = {}) => {
  const pageSize = options.pageSize ?? 5;
  const { user } = useAuthSession();
  const notificationStore = useNotificationStore();

  const open = ref(false);
  const loading = ref(false);
  const sessions = ref<any[]>([]);

  const unreadChatCount = computed(() => notificationStore.getUnreadCountChat);

  const toggle = () => {
    open.value = !open.value;
  };

  const close = () => {
    open.value = false;
  };

  const loadPreviewSessions = async () => {
    if (!user.value?.id) {
      sessions.value = [];
      return [];
    }

    loading.value = true;
    try {
      const page = await fetchDialogSessionPage(
        {
          userId: user.value.id,
          pageNo: 1,
          pageSize
        },
        user.value.id
      );
      sessions.value = page.records.map((session) => ({
        ...session,
        verified:
          (session.targetNickname || "").includes("AI") ||
          (session.targetNickname || "").includes("Official")
      }));
      return sessions.value;
    } catch (loadError) {
      console.error("loadPreviewSessions failed", loadError);
      sessions.value = [];
      return [];
    } finally {
      loading.value = false;
    }
  };

  return {
    open,
    loading,
    sessions,
    unreadChatCount,
    toggle,
    close,
    loadPreviewSessions
  };
};
