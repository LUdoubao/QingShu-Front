import { useRouter } from "vue-router";
import store from "@/store";
import { useNotificationStore } from "@/store/notification";
import { useAssistantStore } from "@/store/assistantStore";
import { clearAuthSession } from "@/shared/auth/session";
import { showToast } from "@/utils/toast";

export const useLogoutAction = () => {
  const router = useRouter();
  const notificationStore = useNotificationStore();
  const assistantStore = useAssistantStore();

  const logout = async () => {
    try {
      clearAuthSession();
      notificationStore.setUnreadCount(0);
      notificationStore.setUnreadCountChat(0);
      assistantStore.isVisible = false;
      await store.dispatch("logout");
      await router.push("/");
    } catch (error) {
      showToast("退出登录失败，已清理本地状态");
      await router.push("/");
    }
  };

  return {
    logout
  };
};
