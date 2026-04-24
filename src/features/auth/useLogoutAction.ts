import { useRouter } from "vue-router";
import store from "@/store";
import { useNotificationStore } from "@/store/notification";
import { useAssistantChatStore } from "@/features/assistant-chat/useAssistantChatStore";
import { logoutUser } from "@/entities/auth/api";
import { clearAuthSession } from "@/shared/auth/session";
import { showToast } from "@/utils/toast";

export const useLogoutAction = () => {
  const router = useRouter();
  const notificationStore = useNotificationStore();
  const assistantStore = useAssistantChatStore();

  const logout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      console.error("logoutUser failed", error);
    }

    try {
      clearAuthSession();
      notificationStore.setUnreadCount(0);
      notificationStore.setUnreadCountChat(0);
      assistantStore.resetState();
      await store.dispatch("logout");
      await router.push("/");
    } catch (error) {
      showToast("Logout cleanup failed. Local session was cleared.");
      await router.push("/");
    }
  };

  return {
    logout
  };
};
