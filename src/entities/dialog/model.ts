export interface DialogSessionModel {
  id: number | string;
  targetId: number | string | null;
  targetUserId: number | string | null;
  targetNickname: string;
  targetAvatarUrl: string;
  unreadCount: number;
  isTop: number;
  blocked: boolean;
  online: boolean;
  lastMsgContent: string;
  lastMsgType: string;
  lastMsgTime: string;
  lastMsgSenderId?: number | string | null;
  isLastMsgOwner?: boolean;
  targetUser?: any;
  rawData?: any;
}

export interface DialogMessageModel {
  id: number | string;
  sessionId: number | string | null;
  showSessionId: number | string | null;
  content: string;
  contentType: string;
  sendTime: string;
  senderId: number | string | null;
  receiverId: number | string | null;
  status: string;
  readTime?: string | null;
  selfSend: boolean;
  sendTimeFormatted?: string;
  rawData?: any;
}

const toNumber = (value: unknown, fallback = 0) => {
  const normalized = Number(value);
  return Number.isFinite(normalized) ? normalized : fallback;
};

const toBoolean = (value: unknown) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value === 1;
  if (typeof value === "string") return value === "1" || value.toLowerCase() === "true";
  return false;
};

export const normalizeDialogSession = (session: any): DialogSessionModel => {
  const targetUserId = session?.targetUserId ?? session?.targetId ?? session?.targetUser?.id ?? null;

  return {
    id: session?.id,
    targetId: targetUserId,
    targetUserId,
    targetNickname: session?.targetNickname || session?.targetUser?.nickname || session?.targetUser?.username || "",
    targetAvatarUrl: session?.targetAvatarUrl || session?.targetUser?.avatarUrl || "/images/default-avatar.jpg",
    unreadCount: toNumber(session?.unreadCount),
    isTop: toNumber(session?.isTop),
    blocked: toBoolean(session?.blocked ?? session?.isBlocked),
    online: toBoolean(session?.online ?? session?.isOnline),
    lastMsgContent: session?.lastMsgContent || "",
    lastMsgType: (session?.lastMsgType || "TEXT").toString().toUpperCase(),
    lastMsgTime: session?.lastMsgTime || "",
    lastMsgSenderId: session?.lastMsgSenderId ?? null,
    isLastMsgOwner: toBoolean(session?.isLastMsgOwner),
    targetUser: session?.targetUser || null,
    rawData: session
  };
};

export const sortDialogSessions = <T extends DialogSessionModel>(sessions: T[]) =>
  [...sessions].sort((left, right) => {
    if (left.isTop !== right.isTop) {
      return right.isTop - left.isTop;
    }

    return new Date(right.lastMsgTime || 0).getTime() - new Date(left.lastMsgTime || 0).getTime();
  });

export const normalizeDialogMessage = (message: any, currentUserId?: number | string | null): DialogMessageModel => {
  const senderId = message?.senderId ?? null;
  const selfSend = String(senderId ?? "") === String(currentUserId ?? "");

  return {
    id: message?.id,
    sessionId: message?.sessionId ?? message?.showSessionId ?? null,
    showSessionId: message?.showSessionId ?? message?.sessionId ?? null,
    content: message?.content || "",
    contentType: (message?.contentType || "TEXT").toString().toUpperCase(),
    sendTime: message?.sendTime || message?.createdTime || "",
    senderId,
    receiverId: message?.receiverId ?? null,
    status: (message?.status || "SENT").toString().toUpperCase(),
    readTime: message?.readTime ?? null,
    selfSend,
    rawData: message
  };
};
