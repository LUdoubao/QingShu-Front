import { defineStore } from "pinia";
import { ENV } from "@/config/env";
import {
  fetchAssistantDialogs,
  fetchAssistantMessages,
  sendAssistantMessage
} from "@/entities/assistant/api";

export interface AssistantMessageRecord {
  id: number | string;
  dialogId: number | string | null;
  content: string;
  senderType: number;
  sendTime: string;
  title?: string;
  rawData?: any;
}

export interface AssistantDialogRecord {
  dialogId: number | string;
  title: string;
  status: number;
  lastMessage: AssistantMessageRecord | null;
  rawData?: any;
}

const defaultAiType = "Baidu";

const normalizeAssistantMessage = (
  raw: any,
  fallback: Partial<AssistantMessageRecord> = {}
): AssistantMessageRecord => ({
  id: raw?.id ?? fallback.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  dialogId: raw?.dialogId ?? raw?.dialogID ?? raw?.sessionId ?? raw?.showSessionId ?? fallback.dialogId ?? null,
  content: String(raw?.content ?? fallback.content ?? "").trim(),
  senderType: Number(raw?.senderType ?? fallback.senderType ?? 1),
  sendTime: raw?.sendTime ?? raw?.createdTime ?? fallback.sendTime ?? new Date().toISOString(),
  title: raw?.title ?? fallback.title ?? "",
  rawData: raw
});

const normalizeAssistantDialog = (raw: any): AssistantDialogRecord => {
  const dialogId = raw?.dialogId ?? raw?.dialogID ?? raw?.id;
  const title = raw?.title || raw?.subject || "New conversation";
  const lastMessageSource =
    raw?.lastMessage ??
    raw?.lastMsg ??
    (raw?.lastMsgContent || raw?.lastTime
      ? {
          content: raw?.lastMsgContent,
          sendTime: raw?.lastTime ?? raw?.lastMsgTime,
          senderType: Number(raw?.isLastMsgOwner ? 0 : 1),
          dialogId
        }
      : null);

  return {
    dialogId,
    title,
    status: Number(raw?.status ?? 0),
    lastMessage: lastMessageSource ? normalizeAssistantMessage(lastMessageSource, { dialogId, title }) : null,
    rawData: raw
  };
};

const buildDialogMessage = (
  dialogId: number | string,
  message: AssistantMessageRecord,
  title = "New conversation"
): AssistantDialogRecord => ({
  dialogId,
  title: message.title || title,
  status: 0,
  lastMessage: message,
  rawData: message.rawData || null
});

const buildSocketUrl = (userId: number | string) => {
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const adminFlag = Number(userId) === 1;

  if (adminFlag) {
    return `${protocol}//${ENV.API_FRONT}/api/dialog/ws/admin?userId=${userId}`;
  }

  return `${protocol}//${ENV.API_FRONT}/api/dialog/ws/user?userId=${userId}`;
};

export const useAssistantChatStore = defineStore("assistantChat", {
  state: () => ({
    isVisible: false,
    isMinimized: false,
    dialogs: [] as AssistantDialogRecord[],
    messages: [] as AssistantMessageRecord[],
    selectedDialogId: null as number | string | null,
    unreadCount: 0,
    userId: null as number | string | null,
    isUserInfoInitialized: false,
    aiType: defaultAiType,
    aiModel: "",
    socket: null as WebSocket | null,
    reconnectTimer: null as ReturnType<typeof setTimeout> | null,
    manualDisconnect: false
  }),
  actions: {
    clearReconnectTimer() {
      if (this.reconnectTimer) {
        clearTimeout(this.reconnectTimer);
        this.reconnectTimer = null;
      }
    },
    scheduleReconnect() {
      if (this.manualDisconnect || !this.userId || this.reconnectTimer) {
        return;
      }

      this.reconnectTimer = setTimeout(() => {
        this.reconnectTimer = null;
        void this.initWebSocket();
      }, 5000);
    },
    disconnectSocket(manual = true) {
      this.manualDisconnect = manual;
      this.clearReconnectTimer();

      if (!this.socket) {
        return;
      }

      const activeSocket = this.socket;
      this.socket = null;
      activeSocket.onopen = null;
      activeSocket.onmessage = null;
      activeSocket.onerror = null;
      activeSocket.onclose = null;

      if (activeSocket.readyState === WebSocket.OPEN || activeSocket.readyState === WebSocket.CONNECTING) {
        activeSocket.close();
      }
    },
    hideWindow() {
      this.isVisible = false;
      this.isMinimized = false;
    },
    resetState() {
      this.disconnectSocket(true);
      this.hideWindow();
      this.dialogs = [];
      this.messages = [];
      this.selectedDialogId = null;
      this.unreadCount = 0;
      this.userId = null;
      this.isUserInfoInitialized = false;
      this.aiType = defaultAiType;
      this.aiModel = "";
    },
    setAiType(type: string) {
      this.aiType = type || defaultAiType;
    },
    setAiModel(model: string) {
      this.aiModel = model || "";
    },
    async setUserInfo(userInfo: any) {
      const nextUserId = userInfo?.id ?? null;
      if (nextUserId == null) {
        return;
      }

      const userChanged = String(this.userId ?? "") !== String(nextUserId);
      this.userId = nextUserId;
      this.isUserInfoInitialized = true;

      if (userChanged) {
        this.disconnectSocket(true);
        this.dialogs = [];
        this.messages = [];
        this.selectedDialogId = null;
        this.unreadCount = 0;
      }

      if (!this.dialogs.length) {
        await this.loadDialogs();
      }
    },
    toggleChatWindow() {
      if (this.isMinimized) {
        this.isMinimized = false;
        this.isVisible = true;
        this.unreadCount = 0;
        void this.initWebSocket();
        return;
      }

      this.isVisible = !this.isVisible;
      if (this.isVisible) {
        this.unreadCount = 0;
        void this.initWebSocket();
      } else {
        this.disconnectSocket(true);
      }
    },
    setIsMinimized(minimized: boolean) {
      this.isMinimized = minimized;
      this.isVisible = !minimized;

      if (minimized) {
        this.unreadCount = 0;
        this.disconnectSocket(true);
      } else {
        void this.initWebSocket();
      }
    },
    incrementUnreadCount() {
      if (!this.isVisible && !this.isMinimized) {
        this.unreadCount += 1;
      }
    },
    upsertDialog(dialogId: number | string | null, message: AssistantMessageRecord, title?: string) {
      if (dialogId == null) {
        return;
      }

      const dialogIndex = this.dialogs.findIndex((dialog) => String(dialog.dialogId) === String(dialogId));
      if (dialogIndex === -1) {
        this.dialogs = [buildDialogMessage(dialogId, message, title), ...this.dialogs];
        return;
      }

      const currentDialog = this.dialogs[dialogIndex];
      const updatedDialog: AssistantDialogRecord = {
        ...currentDialog,
        title: title || currentDialog.title,
        lastMessage: {
          ...message,
          dialogId
        }
      };

      this.dialogs = this.dialogs.map((dialog, index) => (index === dialogIndex ? updatedDialog : dialog));
    },
    async loadDialogs() {
      if (!this.isUserInfoInitialized || this.userId == null) {
        return [];
      }

      try {
        const response = await fetchAssistantDialogs(this.userId);
        const recordsSource = Array.isArray(response?.records)
          ? response.records
          : Array.isArray(response?.list)
            ? response.list
            : [];
        this.dialogs = recordsSource.map(normalizeAssistantDialog).filter((dialog) => dialog.dialogId != null);

        if (this.dialogs.length > 0 && this.selectedDialogId == null) {
          this.selectedDialogId = this.dialogs[this.dialogs.length - 1].dialogId;
          await this.loadMessages(this.selectedDialogId);
        }

        return this.dialogs;
      } catch (error) {
        console.error("load assistant dialogs failed", error);
        return [];
      }
    },
    async loadMessages(dialogId: number | string | null) {
      if (dialogId == null) {
        this.messages = [];
        return [];
      }

      try {
        const response = await fetchAssistantMessages(dialogId);
        const recordsSource = Array.isArray(response?.records)
          ? response.records
          : Array.isArray(response?.messages)
            ? response.messages
            : response?.lastMessage
              ? [response.lastMessage]
              : [];

        this.messages = recordsSource.map((item: any) =>
          normalizeAssistantMessage(item, {
            dialogId
          })
        );
        return this.messages;
      } catch (error) {
        console.error("load assistant messages failed", error);
        this.messages = [];
        return [];
      }
    },
    async selectDialog(dialogId: number | string | null) {
      this.selectedDialogId = dialogId;
      this.unreadCount = 0;
      await this.loadMessages(dialogId);
      return dialogId;
    },
    async createNewDialog() {
      this.selectedDialogId = null;
      this.messages = [];
      return null;
    },
    addMessage(message: any) {
      const normalized = normalizeAssistantMessage(message, {
        dialogId: this.selectedDialogId
      });
      const targetDialogId = normalized.dialogId ?? this.selectedDialogId;

      if (targetDialogId == null || this.selectedDialogId == null || String(targetDialogId) === String(this.selectedDialogId)) {
        this.messages = [
          ...this.messages,
          {
            ...normalized,
            dialogId: targetDialogId
          }
        ];
      }

      this.upsertDialog(targetDialogId, normalized, normalized.title);
      return normalized;
    },
    async sendMessage(content: string) {
      if (!this.isUserInfoInitialized || this.userId == null) {
        throw new Error("User is not initialized");
      }

      const response = await sendAssistantMessage({
        dialogId: this.selectedDialogId ?? null,
        content,
        userId: this.userId,
        aiType: this.aiType,
        aiModel: this.aiModel || undefined
      });

      const resolvedDialogId = response?.dialogId ?? response?.dialogID ?? this.selectedDialogId;
      if (resolvedDialogId != null) {
        this.selectedDialogId = resolvedDialogId;
        const latestUserMessage = this.messages[this.messages.length - 1] || normalizeAssistantMessage({}, { content, senderType: 0 });
        this.upsertDialog(
          resolvedDialogId,
          {
            ...latestUserMessage,
            dialogId: resolvedDialogId
          },
          response?.title ?? latestUserMessage.title
        );
      }

      return response;
    },
    async initWebSocket() {
      if (!this.isUserInfoInitialized || this.userId == null || this.socket) {
        return;
      }

      this.manualDisconnect = false;
      this.clearReconnectTimer();

      try {
        const socket = new WebSocket(buildSocketUrl(this.userId));
        this.socket = socket;

        socket.onmessage = (event) => {
          try {
            const message = JSON.parse(event.data);
            this.handleWebSocketMessage(message);
          } catch (error) {
            console.error("parse assistant websocket message failed", error);
          }
        };

        socket.onclose = () => {
          if (this.socket === socket) {
            this.socket = null;
          }

          if (!this.manualDisconnect) {
            this.scheduleReconnect();
          }
        };

        socket.onerror = (error) => {
          console.error("assistant websocket failed", error);
        };
      } catch (error) {
        console.error("init assistant websocket failed", error);
        this.socket = null;
        this.scheduleReconnect();
      }
    },
    handleWebSocketMessage(message: any) {
      const normalized = normalizeAssistantMessage(message);
      const targetDialogId = normalized.dialogId;

      if (targetDialogId != null && this.selectedDialogId != null && String(targetDialogId) !== String(this.selectedDialogId)) {
        this.incrementUnreadCount();
      }

      if (this.selectedDialogId == null && targetDialogId != null) {
        this.selectedDialogId = targetDialogId;
      }

      this.addMessage(normalized);
    }
  }
});
