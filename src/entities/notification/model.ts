export interface NotificationModel {
  id: number | string;
  userId?: number | string | null;
  type: string;
  title: string;
  preview?: string;
  content: any;
  status: "UNREAD" | "READ";
  sourceId?: number | string | null;
  sourceType?: string;
  action?: string;
  createdTime?: string;
  rawData?: any;
}

export interface NotificationUnreadSummary {
  unreadCount: number;
  commentCount: number;
  likeCount: number;
  systemCount: number;
  rawData?: any;
}

export interface NotificationDetailViewModel {
  id: number | string;
  title: string;
  subtitle: string;
  summary: string;
  description: string;
  action: string;
  type: string;
  status: "UNREAD" | "READ";
  createdTime?: string;
  sourceId?: number | string | null;
  sourceType?: string;
  content: Record<string, any>;
  fields: Array<{ label: string; value: string }>;
  primaryTargetPath: string;
  primaryTargetLabel: string;
  rawData?: any;
}

export const normalizeNotification = (notification: any): NotificationModel => ({
  id: notification?.id,
  userId: notification?.userId ?? null,
  type: (notification?.type || "SYSTEM").toString().toUpperCase(),
  title: notification?.title || "",
  content: notification?.content ?? "",
  status:
    notification?.status === 0 || notification?.status === "UNREAD" ? "UNREAD" : "READ",
  sourceId: notification?.sourceId ?? null,
  sourceType: notification?.sourceType || "",
  action: notification?.action || "",
  createdTime: notification?.createdTime || notification?.createTime || "",
  rawData: notification
});

export const normalizeNotificationUnreadSummary = (payload: any): NotificationUnreadSummary => ({
  unreadCount: Number(payload?.unreadCount || 0),
  commentCount: Number(payload?.commentCount || 0),
  likeCount: Number(payload?.likeCount || 0),
  systemCount: Number(payload?.systemCount || 0),
  rawData: payload
});

export const parseNotificationContent = (content: any) => {
  if (content == null) return {};
  if (typeof content === "object") return content;
  if (typeof content !== "string") return {};

  try {
    return JSON.parse(content);
  } catch {
    return { text: content };
  }
};
