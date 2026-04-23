import { markNotificationRead } from "@/entities/notification/api";
import { useNotificationStore } from "@/store/notification";

export const useNotificationRead = () => {
  const notificationStore = useNotificationStore();

  const readNotification = async (notificationId: number | string) => {
    const payload = await markNotificationRead(notificationId);
    if (typeof payload?.unreadCount === "number") {
      notificationStore.setUnreadCount(payload.unreadCount);
    }
    return payload;
  };

  return {
    readNotification
  };
};
