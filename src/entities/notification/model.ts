export interface NotificationModel {
  id: number | string;
  userId?: number | string | null;
  type: string;
  title: string;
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
