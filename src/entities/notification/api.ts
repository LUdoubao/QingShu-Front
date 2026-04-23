import { httpClient, unwrapResponseData } from "@/shared/api";
import {
  normalizeNotification,
  normalizeNotificationUnreadSummary,
  NotificationDetailViewModel,
  NotificationModel,
  NotificationUnreadSummary
} from "./model";
import { buildNotificationDetailViewModel, buildNotificationPreview, buildNotificationTitle } from "./view";

export const fetchNotificationDetail = async (notificationId: number | string) => {
  const response = await httpClient.get(`/notifications/detail/${notificationId}`);
  return normalizeNotification(unwrapResponseData<any>(response));
};

export const fetchNotificationDetailView = async (
  notificationId: number | string
): Promise<NotificationDetailViewModel> => {
  const notification = await fetchNotificationDetail(notificationId);
  return buildNotificationDetailViewModel(notification);
};

export const markNotificationRead = async (notificationId: number | string) => {
  const response = await httpClient.get(`/notifications/${notificationId}/read`);
  return unwrapResponseData<any>(response);
};

export const fetchNotificationUnreadCount = async (userId: number | string) => {
  const response = await httpClient.get(`/notifications/unread-count/${userId}`);
  const payload = unwrapResponseData<any>(response);
  return Number(payload?.unreadCount || payload || 0);
};

export const fetchNotificationUnreadSummary = async (
  userId: number | string
): Promise<NotificationUnreadSummary> => {
  const response = await httpClient.get(`/notifications/unread-count/${userId}`);
  return normalizeNotificationUnreadSummary(unwrapResponseData<any>(response));
};

export const fetchLatestNotifications = async (params: { userId: number | string; page?: number; size?: number }) => {
  const response = await httpClient.post("/notifications/latest", {
    userId: params.userId,
    page: params.page ?? 1,
    size: params.size ?? 5
  });
  const payload = unwrapResponseData<any>(response) || {};
  return (Array.isArray(payload.records) ? payload.records : []).map((item) => {
    const notification = normalizeNotification(item);
    return {
      ...notification,
      title: buildNotificationTitle(notification),
      preview: buildNotificationPreview(notification)
    };
  }) as Array<NotificationModel & { preview: string }>;
};

export const fetchNotificationPage = async (params: {
  userId: number | string;
  type?: string;
  action?: string;
  page?: number;
  size?: number;
}) => {
  const response = await httpClient.post("/notifications/user", {
    userId: params.userId,
    action: params.action || "",
    type: params.type || "",
    page: params.page ?? 1,
    size: params.size ?? 10
  });
  const payload = unwrapResponseData<any>(response) || {};
  const records = (Array.isArray(payload.records) ? payload.records : []).map((item) => {
    const notification = normalizeNotification(item);
    return {
      ...notification,
      title: buildNotificationTitle(notification),
      preview: buildNotificationPreview(notification)
    };
  });

  return {
    records,
    total: Number(payload.total || records.length),
    current: Number(payload.current || params.page || 1),
    size: Number(payload.size || params.size || 10)
  };
};

export const markNotificationsBatchRead = async (notificationIds: Array<number | string> = []) => {
  const response = await httpClient.post("/notifications/batch-read", notificationIds);
  return unwrapResponseData<any>(response);
};

export const deleteNotification = async (notificationId: number | string) => {
  const response = await httpClient.get(`/notifications/${notificationId}`);
  return unwrapResponseData<any>(response);
};
