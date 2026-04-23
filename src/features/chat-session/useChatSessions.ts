import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useNotificationStore } from "@/store/notification";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { useLegacyChatStore } from "@/shared/bridges/useLegacyChatStore";
import {
  clearAllDialogUnread,
  deleteDialogSession,
  fetchDialogSessionById,
  fetchDialogSessionPage,
  fetchDialogUnreadCount,
  hideDialogSession,
  markDialogSessionRead,
  toggleDialogSessionTop
} from "@/entities/dialog/api";
import { blockUser, unblockUser } from "@/entities/relation/api";
import { fetchNotificationUnreadSummary, markNotificationsBatchRead } from "@/entities/notification/api";
import type { DialogSessionModel } from "@/entities/dialog/model";
import { showToast } from "@/utils/toast";

interface ChatSessionsOptions {
  pageSize?: number;
  pollIntervalMs?: number;
}

export const useChatSessions = (options: ChatSessionsOptions = {}) => {
  const pageSize = options.pageSize ?? 10;
  const pollIntervalMs = options.pollIntervalMs ?? 45000;

  const { user, authenticated } = useAuthSession();
  const { sessions, commit, dispatch } = useLegacyChatStore();
  const notificationStore = useNotificationStore();

  const loading = ref(false);
  const actionLoading = ref(false);
  const searchKeyword = ref("");
  const selectedSessionId = ref<number | string | null>(null);
  const pollTimer = ref<ReturnType<typeof setInterval> | null>(null);

  const filteredSessions = computed(() => {
    const keyword = searchKeyword.value.trim().toLowerCase();
    if (!keyword) return sessions.value;

    return sessions.value.filter((session: DialogSessionModel) => {
      const nickname = (session.targetNickname || "").toLowerCase();
      const preview = (session.lastMsgContent || "").toLowerCase();
      return nickname.includes(keyword) || preview.includes(keyword);
    });
  });

  const selectedSession = computed<DialogSessionModel | null>(() => {
    return (
      sessions.value.find((item: DialogSessionModel) => String(item.id) === String(selectedSessionId.value)) || null
    );
  });

  const syncSessions = (records: DialogSessionModel[]) => {
    commit("updateSessions", records);
    if (!selectedSessionId.value && records.length > 0) {
      selectedSessionId.value = records[0].id;
    }
  };

  const refreshUnreadState = async () => {
    if (!authenticated.value || !user.value?.id) {
      notificationStore.setUnreadCount(0);
      notificationStore.setUnreadCountChat(0);
      return;
    }

    try {
      const [notificationSummary, unreadChatCount] = await Promise.all([
        fetchNotificationUnreadSummary(user.value.id),
        fetchDialogUnreadCount()
      ]);
      notificationStore.setUnreadCount(notificationSummary.unreadCount);
      notificationStore.setUnreadCountChat(unreadChatCount);
    } catch (error) {
      console.error("refreshUnreadState failed", error);
    }
  };

  const loadSessions = async (extraParams: Record<string, unknown> = {}) => {
    if (!authenticated.value || !user.value?.id) {
      commit("setSessions", []);
      return [];
    }

    loading.value = true;
    try {
      const page = await fetchDialogSessionPage(
        {
          userId: user.value.id,
          pageNo: 1,
          pageSize,
          ...extraParams
        },
        user.value.id
      );
      syncSessions(page.records);
      return page.records;
    } catch (error) {
      console.error("loadSessions failed", error);
      showToast("加载会话失败");
      return [];
    } finally {
      loading.value = false;
    }
  };

  const loadSessionById = async (sessionId: number | string) => {
    if (!authenticated.value || !user.value?.id || !sessionId) return null;

    try {
      const session = await fetchDialogSessionById(sessionId, user.value.id);
      if (session) {
        const merged = sessions.value.some((item: DialogSessionModel) => String(item.id) === String(session.id))
          ? sessions.value.map((item: DialogSessionModel) =>
              String(item.id) === String(session.id) ? session : item
            )
          : [session, ...sessions.value];
        syncSessions(merged);
      }
      return session;
    } catch (error) {
      console.error("loadSessionById failed", error);
      return null;
    }
  };

  const markSessionRead = async (sessionId: number | string) => {
    try {
      await markDialogSessionRead(sessionId);
      commit("markSessionAsRead", sessionId);
      await refreshUnreadState();
      return true;
    } catch (error) {
      console.error("markSessionRead failed", error);
      return false;
    }
  };

  const selectSession = async (session: DialogSessionModel | null) => {
    if (!session) return null;

    selectedSessionId.value = session.id;
    commit("clearCurrentSessionMessages");
    commit("setCurrentSessionId", session.id);
    commit("setChatting", true);
    commit("clearSessionUnReadCount", session.id);

    if (session.unreadCount > 0) {
      await markSessionRead(session.id);
    }

    dispatch("initWebSocket");
    return session;
  };

  const toggleTop = async (session: DialogSessionModel) => {
    if (!session?.id || actionLoading.value) return false;

    actionLoading.value = true;
    try {
      const nextTopStatus = session.isTop === 1 ? 0 : 1;
      await toggleDialogSessionTop(session.id, nextTopStatus);
      await loadSessions();
      showToast(nextTopStatus === 1 ? "会话已置顶" : "已取消置顶");
      return true;
    } catch (error) {
      console.error("toggleTop failed", error);
      showToast("更新置顶状态失败");
      return false;
    } finally {
      actionLoading.value = false;
    }
  };

  const setBlocked = async (session: DialogSessionModel, blocked: boolean) => {
    if (!session?.targetUserId || actionLoading.value) return false;

    actionLoading.value = true;
    try {
      if (blocked) {
        await blockUser(session.targetUserId);
      } else {
        await unblockUser(session.targetUserId);
      }

      const updated = sessions.value.map((item: DialogSessionModel) =>
        String(item.id) === String(session.id) ? { ...item, blocked } : item
      );
      syncSessions(updated as DialogSessionModel[]);
      showToast(blocked ? "已拉黑该用户" : "已解除拉黑");
      return true;
    } catch (error) {
      console.error("setBlocked failed", error);
      showToast(blocked ? "拉黑失败" : "解除拉黑失败");
      return false;
    } finally {
      actionLoading.value = false;
    }
  };

  const removeSession = async (session: DialogSessionModel, mode: "delete" | "hide") => {
    if (!session?.id || actionLoading.value) return false;

    actionLoading.value = true;
    try {
      if (mode === "delete") {
        await deleteDialogSession(session.id);
      } else {
        await hideDialogSession(session.id);
      }

      const updated = sessions.value.filter((item: DialogSessionModel) => String(item.id) !== String(session.id));
      syncSessions(updated as DialogSessionModel[]);
      if (String(selectedSessionId.value) === String(session.id)) {
        selectedSessionId.value = updated[0]?.id ?? null;
      }
      showToast(mode === "delete" ? "会话已删除" : "会话已隐藏");
      return true;
    } catch (error) {
      console.error("removeSession failed", error);
      showToast(mode === "delete" ? "删除会话失败" : "隐藏会话失败");
      return false;
    } finally {
      actionLoading.value = false;
    }
  };

  const markAllSessionsRead = async () => {
    if (actionLoading.value) return false;

    actionLoading.value = true;
    try {
      await clearAllDialogUnread();
      notificationStore.setUnreadCountChat(0);
      commit("markAllSessionsAsRead");
      showToast("全部会话已标记为已读");
      return true;
    } catch (error) {
      console.error("markAllSessionsRead failed", error);
      showToast("全部已读失败");
      return false;
    } finally {
      actionLoading.value = false;
    }
  };

  const markAllRead = async () => {
    if (actionLoading.value) return false;

    actionLoading.value = true;
    try {
      await Promise.all([markNotificationsBatchRead([]), clearAllDialogUnread()]);
      notificationStore.setUnreadCount(0);
      notificationStore.setUnreadCountChat(0);
      commit("markAllSessionsAsRead");
      showToast("全部消息已标记为已读");
      return true;
    } catch (error) {
      console.error("markAllRead failed", error);
      showToast("全部已读失败");
      return false;
    } finally {
      actionLoading.value = false;
    }
  };

  const startPolling = () => {
    if (pollTimer.value || !authenticated.value || !user.value?.id) return;
    loadSessions();
    refreshUnreadState();
    pollTimer.value = setInterval(() => {
      loadSessions();
      refreshUnreadState();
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
    (value) => {
      if (value) {
        startPolling();
      } else {
        stopPolling();
        commit("setSessions", []);
        selectedSessionId.value = null;
        notificationStore.setUnreadCount(0);
        notificationStore.setUnreadCountChat(0);
      }
    },
    { immediate: true }
  );

  onBeforeUnmount(() => {
    stopPolling();
  });

  return {
    loading,
    actionLoading,
    searchKeyword,
    sessions,
    filteredSessions,
    selectedSessionId,
    selectedSession,
    loadSessions,
    loadSessionById,
    refreshUnreadState,
    selectSession,
    markSessionRead,
    toggleTop,
    setBlocked,
    removeSession,
    markAllSessionsRead,
    markAllRead,
    startPolling,
    stopPolling
  };
};
