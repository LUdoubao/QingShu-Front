import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { useNotificationStore } from "@/store/notification";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { useLegacyChatStore } from "@/shared/bridges/useLegacyChatStore";
import {
  clearDialogMessages,
  fetchDialogHistoryPage,
  fetchDialogUnreadCount,
  sendDialogMessage
} from "@/entities/dialog/api";
import { fetchPrivacyProfile } from "@/entities/user/api";
import { unblockUser } from "@/entities/relation/api";
import type { DialogMessageModel, DialogSessionModel } from "@/entities/dialog/model";
import { showToast } from "@/utils/toast";

interface DialogThreadOptions {
  pageSize?: number;
}

const formatMessageTime = (value?: string) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();
  const sameDay = now.toDateString() === date.toDateString();
  if (sameDay) {
    return date.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
  }

  return `${date.getMonth() + 1}-${date.getDate()} ${date.toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit"
  })}`;
};

export const useDialogThread = (options: DialogThreadOptions = {}) => {
  const pageSize = options.pageSize ?? 30;

  const { user, authenticated } = useAuthSession();
  const { currentUser, store, sessions, commit, dispatch } = useLegacyChatStore();
  const notificationStore = useNotificationStore();

  const session = ref<DialogSessionModel | null>(null);
  const inputContent = ref("");
  const loading = ref(false);
  const loadingMore = ref(false);
  const hasMore = ref(true);
  const pageNo = ref(1);
  const showActionMenu = ref(false);
  const showClearConfirm = ref(false);
  const messageContainer = ref<HTMLElement | null>(null);
  const typingTimer = ref<ReturnType<typeof setTimeout> | null>(null);

  const sessionId = computed(() => session.value?.id ?? null);
  const currentUserAvatar = computed(() => currentUser.value?.avatarUrl || "/images/default-avatar.jpg");
  const canSendWsMessage = computed(() => store.getters.canSendWsMessage);
  const messages = computed<DialogMessageModel[]>(() => {
    return [...(store.state.messages || [])]
      .filter((message: DialogMessageModel) => String(message.sessionId ?? message.showSessionId) === String(sessionId.value))
      .sort((left, right) => new Date(left.sendTime || 0).getTime() - new Date(right.sendTime || 0).getTime());
  });

  const scrollToBottom = async () => {
    await nextTick();
    if (messageContainer.value) {
      messageContainer.value.scrollTop = messageContainer.value.scrollHeight;
    }
  };

  const refreshChatUnreadCount = async () => {
    try {
      notificationStore.setUnreadCountChat(await fetchDialogUnreadCount());
    } catch (error) {
      console.error("refreshChatUnreadCount failed", error);
    }
  };

  const sendEnterConversationNotice = () => {
    if (!sessionId.value || !canSendWsMessage.value || !user.value?.id) return;
    dispatch("sendWsMessage", {
      msgType: "CONVERSATION_ENTER",
      data: {
        sessionId: sessionId.value,
        userId: user.value.id,
        targetUserId: session.value?.targetUserId
      }
    });
  };

  const sendLeaveConversationNotice = () => {
    if (!sessionId.value || !canSendWsMessage.value || !user.value?.id) return;
    dispatch("sendWsMessage", {
      msgType: "CONVERSATION_LEAVE",
      data: {
        sessionId: sessionId.value,
        userId: user.value.id
      }
    });
  };

  const sendTypingStatus = (isTyping: boolean) => {
    if (!sessionId.value || !canSendWsMessage.value || !user.value?.id) return;
    dispatch("sendWsMessage", {
      msgType: "TYPING_STATUS",
      data: {
        sessionId: sessionId.value,
        targetUserId: session.value?.targetUserId,
        isTyping
      }
    });
  };

  const clearCurrentThreadState = () => {
    commit("clearCurrentSessionMessages");
    commit("setCurrentSessionId", null);
    commit("clearChatting");
    pageNo.value = 1;
    hasMore.value = true;
    inputContent.value = "";
  };

  const fetchHistory = async (reset = false) => {
    if (!sessionId.value || !authenticated.value || !user.value?.id) return;

    const requestedPage = reset ? 1 : pageNo.value;
    const scrollHeightBefore = messageContainer.value?.scrollHeight || 0;
    const scrollTopBefore = messageContainer.value?.scrollTop || 0;

    if (reset) {
      loading.value = true;
      hasMore.value = true;
      pageNo.value = 1;
      commit("clearCurrentSessionMessages");
    } else {
      loadingMore.value = true;
    }

    try {
      const page = await fetchDialogHistoryPage(
        {
          sessionId: sessionId.value,
          pageNum: requestedPage,
          pageSize
        },
        user.value.id
      );

      [...page.records].reverse().forEach((item) => {
        commit("appendMessage", {
          msgType: "PRIVATE_MSG",
          data: {
            ...item,
            sendTimeFormatted: formatMessageTime(item.sendTime)
          }
        });
      });

      hasMore.value = requestedPage * page.size < page.total;
      pageNo.value = requestedPage + 1;

      if (reset) {
        await scrollToBottom();
      } else if (messageContainer.value) {
        await nextTick();
        const scrollHeightAfter = messageContainer.value.scrollHeight;
        messageContainer.value.scrollTop = scrollTopBefore + (scrollHeightAfter - scrollHeightBefore);
      }
    } catch (error) {
      console.error("fetchHistory failed", error);
      showToast("加载聊天记录失败");
    } finally {
      loading.value = false;
      loadingMore.value = false;
    }
  };

  const applySession = async (nextSession: DialogSessionModel | null, defaultContent = "") => {
    if (!nextSession) {
      sendLeaveConversationNotice();
      session.value = null;
      clearCurrentThreadState();
      return;
    }

    if (String(sessionId.value) !== String(nextSession.id)) {
      sendLeaveConversationNotice();
    }

    session.value = nextSession;
    inputContent.value = defaultContent;
    commit("clearCurrentSessionMessages");
    commit("setCurrentSessionId", nextSession.id);
    commit("setChatting", true);
    commit("clearSessionUnReadCount", nextSession.id);
    dispatch("initWebSocket");

    if (nextSession.unreadCount > 0) {
      await refreshChatUnreadCount();
    }

    await fetchHistory(true);
    sendEnterConversationNotice();
  };

  const loadMore = async () => {
    if (loading.value || loadingMore.value || !hasMore.value) return;
    await fetchHistory(false);
  };

  const handleScroll = async () => {
    if (!messageContainer.value || loadingMore.value || !hasMore.value) return;
    if (messageContainer.value.scrollTop <= 80) {
      await loadMore();
    }
  };

  const appendTempMessage = (tempId: string, content: string) => {
    commit("appendMessage", {
      msgType: "PRIVATE_MSG",
      data: {
        id: tempId,
        sessionId: sessionId.value,
        showSessionId: sessionId.value,
        content,
        contentType: "TEXT",
        sendTime: new Date().toISOString(),
        senderId: user.value?.id,
        receiverId: session.value?.targetUserId,
        status: "SENDING",
        selfSend: true,
        sendTimeFormatted: formatMessageTime(new Date().toISOString())
      }
    });
  };

  const sendTextMessage = async (content = inputContent.value.trim()) => {
    if (!content || !sessionId.value || !user.value?.id) return false;

    const tempId = `temp-${Date.now()}`;
    appendTempMessage(tempId, content);
    inputContent.value = "";
    await scrollToBottom();

    try {
      const payload = await sendDialogMessage({
        sessionId: sessionId.value,
        contentType: "TEXT",
        content,
        extInfo: JSON.stringify({ tempId })
      });

      commit("updateMessage", {
        msgType: "UPDATE_MSG",
        data: {
          id: tempId,
          newId: payload?.id ?? tempId,
          status: "SENT"
        }
      });

      return true;
    } catch (error: any) {
      console.error("sendTextMessage failed", error);
      commit("updateMessage", {
        msgType: "UPDATE_MSG",
        data: {
          id: tempId,
          status: "FAILED"
        }
      });
      showToast(error?.message || "消息发送失败");
      return false;
    }
  };

  const retrySendMessage = async (message: DialogMessageModel) => {
    if (!message?.content || message.status !== "FAILED") return false;
    return sendTextMessage(message.content);
  };

  const clearMessages = async () => {
    if (!sessionId.value) return false;

    try {
      await clearDialogMessages(sessionId.value);
      commit("clearCurrentSessionMessages");
      showClearConfirm.value = false;
      showToast("聊天记录已清空");
      return true;
    } catch (error) {
      console.error("clearMessages failed", error);
      showToast("清空聊天记录失败");
      return false;
    }
  };

  const unblockCurrentTarget = async () => {
    if (!session.value?.targetUserId) return false;

    try {
      await unblockUser(session.value.targetUserId);
      session.value = {
        ...session.value,
        blocked: false
      };
      commit(
        "updateSessions",
        sessions.value.map((item: DialogSessionModel) =>
          String(item.id) === String(session.value?.id) ? { ...item, blocked: false } : item
        )
      );
      showToast("已解除拉黑");
      return true;
    } catch (error) {
      console.error("unblockCurrentTarget failed", error);
      showToast("解除拉黑失败");
      return false;
    }
  };

  const canViewTargetProfile = async () => {
    if (!session.value?.targetUserId || !user.value?.id) return false;
    if (String(user.value.id) === String(session.value.targetUserId)) return true;

    try {
      return Boolean(await fetchPrivacyProfile(session.value.targetUserId));
    } catch (error) {
      console.error("canViewTargetProfile failed", error);
      return false;
    }
  };

  watch(inputContent, (value) => {
    if (!value.trim()) {
      if (typingTimer.value) {
        clearTimeout(typingTimer.value);
        typingTimer.value = null;
      }
      sendTypingStatus(false);
      return;
    }

    sendTypingStatus(true);
    if (typingTimer.value) {
      clearTimeout(typingTimer.value);
    }
    typingTimer.value = setTimeout(() => {
      sendTypingStatus(false);
    }, 2000);
  });

  onBeforeUnmount(() => {
    sendLeaveConversationNotice();
    clearCurrentThreadState();
    if (typingTimer.value) {
      clearTimeout(typingTimer.value);
      typingTimer.value = null;
    }
  });

  return {
    session,
    sessionId,
    inputContent,
    loading,
    loadingMore,
    hasMore,
    showActionMenu,
    showClearConfirm,
    messageContainer,
    messages,
    currentUserAvatar,
    applySession,
    loadMore,
    handleScroll,
    sendTextMessage,
    retrySendMessage,
    clearMessages,
    clearCurrentThreadState,
    unblockCurrentTarget,
    canViewTargetProfile,
    scrollToBottom
  };
};
