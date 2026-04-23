import { httpClient, unwrapResponseData } from "@/shared/api";

export const fetchNotificationDetail = async (notificationId: number | string) => {
  const response = await httpClient.get(`/notifications/detail/${notificationId}`);
  return unwrapResponseData<any>(response);
};

export const markNotificationRead = async (notificationId: number | string) => {
  const response = await httpClient.get(`/notifications/${notificationId}/read`);
  return unwrapResponseData<any>(response);
};
