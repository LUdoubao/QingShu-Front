import { computed, ref } from "vue";
import { defineStore } from "pinia";
import { ENV } from "@/config/env";
import { getToken, getUser } from "@/shared/auth/session";
import { type DialogMessageModel, type DialogSessionModel, sortDialogSessions } from "@/entities/dialog/model";
import { useNotificationStore } from "@/store/notification";
import { isDeepEqual } from "@/shared/lib/data";

type WsStatus = "closed" | "connecting" | "open" | "error";

const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
const WS_CONFIG = {
  reconnectInterval: 3000,
  maxReconnectCount: 5,
  heartbeatInterval: 30000
};

const sameId = (left: unknown, right: unknown) => String(left ?? "") === String(right ?? "");

const formatMessageTime = (value?: string) => {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const messageDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  if (messageDate.getTime() === today.getTime()) {
    return date.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
  }

  if (messageDate.getTime() === today.getTime() - 24 * 60 * 60 * 1000) {
    return `昨天 ${date.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })}`;
  }

  if (date.getFullYear() === now.getFullYear()) {
    return `${date.getMonth() + 1}-${date.getDate()} ${date.toLocaleTimeString("zh-CN", {
      hour: "2-digit",
      minute: "2-digit"
    })}`;
  }

  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()} ${date.toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit"
  })}`;
};

const sortMessages = (records: DialogMessageModel[]) =>
  [...records].sort(
    (left, right) => new Date(left.sendTime || 0).getTime() - new Date(right.sendTime || 0).getTime()
  );

const buildSocketUrl = (token: string) => {
  const apiHost = `${ENV.API_HOST_PROT}/api/dialog`;
  return `${protocol}//${apiHost}/ws/chat?token=${token}`;
};

export const useDialogChatStore = defineStore("dialogChat", () => {
  const sessions = ref<DialogSessionModel[]>([]);
  const messages = ref<DialogMessageModel[]>([]);
  const currentSessionId = ref<number | string | null>(null);
  const wsStatus = ref<WsStatus>("closed");
  const connectionUserId = ref<number | string | null>(null);

  const chatting = ref(false);
  const socket = ref<WebSocket | null>(null);
  const wsMessageQueue = ref<string[]>([]);
  const wsReconnectCount = ref(0);
  const wsReconnectTimer = ref<ReturnType<typeof setTimeout> | null>(null);
  const wsHeartbeatTimer = ref<ReturnType<typeof setInterval> | null>(null);
  const lastHeartbeatTime = ref(0);
  const manualDisconnect = ref(true);

  const canSendWsMessage = computed(() => wsStatus.value === "open" && !!socket.value);
  const currentSession = computed(
    () => sessions.value.find((session) => sameId(session.id, currentSessionId.value)) || null
  );

  const notificationStore = () => useNotificationStore();

  const clearReconnectTimer = () => {
    if (wsReconnectTimer.value) {
      clearTimeout(wsReconnectTimer.value);
      wsReconnectTimer.value = null;
    }
  };

  const clearHeartbeatTimer = () => {
    if (wsHeartbeatTimer.value) {
      clearInterval(wsHeartbeatTimer.value);
      wsHeartbeatTimer.value = null;
    }
  };

  const replaceSessions = (nextSessions: DialogSessionModel[]) => {
    sessions.value = sortDialogSessions(nextSessions.map((session) => ({ ...session })));
  };

  const updateSessions = (nextSessions: DialogSessionModel[]) => {
    if (!nextSessions.length) {
      return;
    }

    if (!sessions.value.length) {
      replaceSessions(nextSessions);
      return;
    }

    const nextSessionMap = new Map(nextSessions.map((session) => [String(session.id), session]));
    const mergedSessions = sessions.value.map((session) => {
      const nextSession = nextSessionMap.get(String(session.id));
      if (!nextSession) {
        return session;
      }

      nextSessionMap.delete(String(session.id));
      return isDeepEqual(session, nextSession) ? session : { ...nextSession };
    });

    const appendedSessions = Array.from(nextSessionMap.values()).map((session) => ({ ...session }));
    sessions.value = sortDialogSessions([...appendedSessions, ...mergedSessions]);
  };

  const setCurrentSessionId = (sessionId: number | string | null) => {
    currentSessionId.value = sessionId ?? null;
  };

  const setChatting = (value: boolean) => {
    chatting.value = value;
  };

  const clearCurrentSessionMessages = () => {
    messages.value = [];
  };

  const setMessages = (nextMessages: DialogMessageModel[]) => {
    const dedupedMessages = new Map<string, DialogMessageModel>();

    nextMessages.forEach((message) => {
      if (!message?.id) return;
      dedupedMessages.set(String(message.id), {
        ...message,
        sendTimeFormatted:
          (message as DialogMessageModel & { sendTimeFormatted?: string }).sendTimeFormatted ||
          formatMessageTime(message.sendTime)
      });
    });

    messages.value = sortMessages(Array.from(dedupedMessages.values()));
  };

  const mergeMessages = (nextMessages: DialogMessageModel[]) => {
    if (!nextMessages.length) {
      return;
    }

    const mergedMap = new Map<string, DialogMessageModel>(
      messages.value.map((message) => [String(message.id), message])
    );

    nextMessages.forEach((message) => {
      if (!message?.id) return;
      mergedMap.set(String(message.id), {
        ...message,
        sendTimeFormatted:
          (message as DialogMessageModel & { sendTimeFormatted?: string }).sendTimeFormatted ||
          formatMessageTime(message.sendTime)
      });
    });

    messages.value = sortMessages(Array.from(mergedMap.values()));
  };

  const updateMessage = (
    payload: {
      id: number | string;
      newId?: number | string;
      status?: string;
      readTime?: string | null;
      content?: string;
      sendTime?: string;
      sendTimeFormatted?: string;
      selfSend?: boolean;
    }
  ) => {
    messages.value = sortMessages(
      messages.value.map((message) => {
        if (!sameId(message.id, payload.id)) {
          return message;
        }

        const nextSendTime = payload.sendTime ?? message.sendTime;
        const nextReadTime = "readTime" in payload ? payload.readTime : message.readTime;

        return {
          ...message,
          id: payload.newId ?? message.id,
          status: payload.status ?? message.status,
          readTime: nextReadTime,
          content: payload.content ?? message.content,
          sendTime: nextSendTime,
          selfSend: payload.selfSend ?? message.selfSend,
          sendTimeFormatted:
            payload.sendTimeFormatted ??
            (payload.sendTime !== undefined ? formatMessageTime(nextSendTime) : message.sendTimeFormatted)
        };
      })
    );
  };

  const appendTempMessage = (message: DialogMessageModel) => {
    mergeMessages([message]);
  };

  const markSessionAsRead = (sessionId: number | string) => {
    sessions.value = sessions.value.map((session) =>
      sameId(session.id, sessionId)
        ? {
            ...session,
            unreadCount: 0
          }
        : session
    );
  };

  const markAllSessionsAsRead = () => {
    sessions.value = sessions.value.map((session) => ({
      ...session,
      unreadCount: 0
    }));
  };

  const sendWsMessage = (message: Record<string, unknown>) => {
    if (!message?.msgType) {
      console.error("dialog chat message is missing msgType");
      return;
    }

    const payload = JSON.stringify(message);
    if (canSendWsMessage.value && socket.value) {
      try {
        socket.value.send(payload);
        return;
      } catch (error) {
        console.error("send chat websocket message failed", error);
      }
    }

    wsMessageQueue.value.push(payload);
    if (!socket.value && !manualDisconnect.value) {
      void ensureWebSocket();
    }
  };

  const clearSessionUnreadCount = (sessionId: number | string | null, syncRemote = true) => {
    if (sessionId == null) {
      return;
    }

    markSessionAsRead(sessionId);
    if (syncRemote) {
      sendWsMessage({
        msgType: "UNREAD_COUNT_CHANGE",
        data: {
          sessionId,
          unreadCount: 0
        }
      });
    }
  };

  const flushWsQueue = () => {
    if (!canSendWsMessage.value || !socket.value || !wsMessageQueue.value.length) {
      return;
    }

    const queue = [...wsMessageQueue.value];
    wsMessageQueue.value = [];

    queue.forEach((payload) => {
      try {
        socket.value?.send(payload);
      } catch (error) {
        console.error("flush chat websocket queue failed", error);
        wsMessageQueue.value.push(payload);
      }
    });
  };

  const startHeartbeat = () => {
    clearHeartbeatTimer();
    wsHeartbeatTimer.value = setInterval(() => {
      const activeUser = getUser<any>();
      if (!canSendWsMessage.value || !activeUser?.id) {
        return;
      }

      sendWsMessage({
        msgType: "HEARTBEAT",
        data: {
          userId: activeUser.id,
          timestamp: Date.now()
        }
      });
    }, WS_CONFIG.heartbeatInterval);
  };

  const scheduleReconnect = () => {
    const activeUser = getUser<any>();
    const token = getToken();

    if (!activeUser?.id || !token || manualDisconnect.value || wsReconnectTimer.value) {
      return;
    }

    if (wsReconnectCount.value >= WS_CONFIG.maxReconnectCount) {
      console.error("chat websocket reconnect limit reached");
      wsReconnectCount.value = 0;
      return;
    }

    const nextReconnectCount = wsReconnectCount.value + 1;
    const reconnectDelay = Math.min(
      WS_CONFIG.reconnectInterval * Math.pow(2, wsReconnectCount.value),
      30000
    );

    wsReconnectTimer.value = setTimeout(() => {
      wsReconnectTimer.value = null;
      wsReconnectCount.value = nextReconnectCount;
      void ensureWebSocket();
    }, reconnectDelay);
  };

  const updateSessionPresence = (sessionId: number | string | null, online: boolean) => {
    if (sessionId == null) {
      return;
    }

    sessions.value = sessions.value.map((session) =>
      sameId(session.id, sessionId)
        ? {
            ...session,
            online
          }
        : session
    );
  };

  const updateSessionSummaryFromMessage = (message: any, unreadIncrement = false) => {
    const targetSessionId = message?.showSessionId ?? message?.sessionId;
    if (targetSessionId == null) {
      return;
    }

    const existingSession = sessions.value.find((session) => sameId(session.id, targetSessionId));
    if (!existingSession) {
      return;
    }

    sessions.value = sortDialogSessions(
      sessions.value.map((session) => {
        if (!sameId(session.id, targetSessionId)) {
          return session;
        }

        return {
          ...session,
          unreadCount: unreadIncrement ? (session.unreadCount || 0) + 1 : session.unreadCount,
          lastMsgContent: message.content || session.lastMsgContent,
          lastMsgTime: message.sendTime || session.lastMsgTime,
          lastMsgSenderId: message.senderId ?? session.lastMsgSenderId,
          isLastMsgOwner: Boolean(message.selfSend)
        };
      })
    );
  };

  const handlePrivateMessage = (newMessage: any) => {
    const message = newMessage?.data;
    const activeUser = getUser<any>();

    if (!message?.id || !message?.contentType || newMessage?.msgType !== "PRIVATE_MSG") {
      console.error("invalid private chat message", newMessage);
      return;
    }

    if (messages.value.some((item) => sameId(item.id, message.id))) {
      return;
    }

    const normalizedMessage: DialogMessageModel & { sendTimeFormatted?: string } = {
      ...message,
      selfSend: sameId(message.senderId, activeUser?.id),
      sendTimeFormatted: formatMessageTime(message.sendTime)
    };

    const belongsToCurrentSession =
      sameId(message.sessionId, currentSessionId.value) || sameId(message.showSessionId, currentSessionId.value);

    if (!chatting.value && !normalizedMessage.selfSend && newMessage?.new && message.status !== "READ") {
      updateSessionSummaryFromMessage(normalizedMessage, true);
      notificationStore().incrementUnreadCountChat();
    }

    if (!belongsToCurrentSession) {
      if (normalizedMessage.selfSend) {
        updateSessionSummaryFromMessage(normalizedMessage);
      }
      return;
    }

    if (chatting.value && !normalizedMessage.selfSend) {
      normalizedMessage.status = "READ";
      sendWsMessage({
        msgType: "MSG_READ_CONFIRM",
        data: {
          sessionId: String(normalizedMessage.sessionId),
          sendId: normalizedMessage.senderId,
          msgId: normalizedMessage.id
        }
      });
      clearSessionUnreadCount(normalizedMessage.showSessionId ?? normalizedMessage.sessionId, true);
    }

    mergeMessages([normalizedMessage]);
  };

  const dispatchMessage = (message: any) => {
    if (!message?.msgType) {
      return;
    }

    switch (message.msgType) {
      case "PRIVATE_MSG":
        handlePrivateMessage({
          ...message,
          new: true
        });
        break;
      case "HEARTBEAT_RESP":
        lastHeartbeatTime.value = message?.data?.timestamp || Date.now();
        break;
      case "MSG_READ": {
        const sessionId = message?.data?.sessionId;
        const msgIds = Array.isArray(message?.data?.msgIds) ? message.data.msgIds : [];
        const readTime = message?.data?.readTime ?? null;
        messages.value = messages.value.map((item) => {
          if (!sameId(item.sessionId, sessionId) && !String(item.id).includes("temp")) {
            return item;
          }

          if (!msgIds.some((msgId: unknown) => sameId(msgId, item.id))) {
            return {
              ...item,
              readTime
            };
          }

          return {
            ...item,
            readTime,
            status: "READ"
          };
        });
        break;
      }
      case "USER_ONLINE":
        updateSessionPresence(message?.data?.sessionId ?? null, true);
        break;
      case "USER_OFFLINE":
        updateSessionPresence(message?.data?.sessionId ?? null, false);
        break;
      case "SENT":
        updateMessage({
          id: message?.tmpId,
          newId: message?.msgId,
          status: "SENT"
        });
        break;
      case "UPDATE_MSG":
        updateMessage({
          id: message?.data?.id,
          newId: message?.data?.newId,
          status: message?.data?.status
        });
        break;
      default:
        console.log("unhandled chat websocket message type:", message.msgType);
    }
  };

  const closeWebSocket = (manual = true) => {
    manualDisconnect.value = manual;
    clearReconnectTimer();
    clearHeartbeatTimer();

    const activeSocket = socket.value;
    socket.value = null;
    wsStatus.value = "closed";

    if (!activeSocket) {
      return;
    }

    activeSocket.onopen = null;
    activeSocket.onmessage = null;
    activeSocket.onerror = null;
    activeSocket.onclose = null;

    if (activeSocket.readyState === WebSocket.OPEN || activeSocket.readyState === WebSocket.CONNECTING) {
      activeSocket.close(1000, manual ? "manual-close" : "reconnect-close");
    }
  };

  const ensureWebSocket = async () => {
    const activeUser = getUser<any>();
    const token = getToken();

    if (!activeUser?.id || !token) {
      return false;
    }

    if (connectionUserId.value && !sameId(connectionUserId.value, activeUser.id)) {
      resetState();
    }

    if (socket.value && sameId(connectionUserId.value, activeUser.id) && ["connecting", "open"].includes(wsStatus.value)) {
      return true;
    }

    manualDisconnect.value = false;
    clearReconnectTimer();
    clearHeartbeatTimer();

    const ws = new WebSocket(buildSocketUrl(token));
    socket.value = ws;
    connectionUserId.value = activeUser.id;
    wsStatus.value = "connecting";

    ws.onopen = () => {
      wsStatus.value = "open";
      wsReconnectCount.value = 0;
      startHeartbeat();
      flushWsQueue();
    };

    ws.onmessage = (event) => {
      try {
        dispatchMessage(JSON.parse(event.data));
      } catch (error) {
        console.error("parse chat websocket message failed", error);
      }
    };

    ws.onerror = (error) => {
      console.error("chat websocket failed", error);
      wsStatus.value = "error";
    };

    ws.onclose = (event) => {
      if (socket.value === ws) {
        socket.value = null;
      }

      clearHeartbeatTimer();
      wsStatus.value = "closed";

      if (!manualDisconnect.value && !event.wasClean) {
        scheduleReconnect();
      }
    };

    return true;
  };

  const handleLogin = async () => {
    const activeUser = getUser<any>();
    const token = getToken();

    if (!activeUser?.id || !token) {
      resetState();
      return false;
    }

    if (connectionUserId.value && !sameId(connectionUserId.value, activeUser.id)) {
      resetState();
    }

    connectionUserId.value = activeUser.id;
    wsReconnectCount.value = 0;
    await ensureWebSocket();
    return true;
  };

  const applySessionSelection = (
    sessionId: number | string | null,
    options: {
      clearMessages?: boolean;
      syncUnread?: boolean;
      chatting?: boolean;
    } = {}
  ) => {
    const { clearMessages = true, syncUnread = true, chatting: nextChatting = true } = options;

    if (clearMessages) {
      clearCurrentSessionMessages();
    }

    setCurrentSessionId(sessionId);
    setChatting(Boolean(nextChatting && sessionId != null));

    if (sessionId != null && syncUnread) {
      clearSessionUnreadCount(sessionId, true);
    }

    void ensureWebSocket();
  };

  const resetState = () => {
    closeWebSocket(true);
    sessions.value = [];
    messages.value = [];
    currentSessionId.value = null;
    chatting.value = false;
    wsMessageQueue.value = [];
    wsReconnectCount.value = 0;
    lastHeartbeatTime.value = 0;
    connectionUserId.value = null;
    manualDisconnect.value = true;
  };

  return {
    sessions,
    messages,
    currentSessionId,
    wsStatus,
    connectionUserId,
    canSendWsMessage,
    currentSession,
    handleLogin,
    resetState,
    ensureWebSocket,
    closeWebSocket,
    applySessionSelection,
    appendTempMessage,
    updateSessions,
    replaceSessions,
    clearCurrentSessionMessages,
    setMessages,
    mergeMessages,
    updateMessage,
    markSessionAsRead,
    markAllSessionsAsRead,
    clearSessionUnreadCount,
    sendWsMessage,
    setCurrentSessionId,
    setChatting
  };
});
