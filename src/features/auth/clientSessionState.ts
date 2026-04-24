import { getActivePinia, type Pinia } from "pinia";
import { useAssistantChatStore } from "@/features/assistant-chat/useAssistantChatStore";
import { useDialogChatStore } from "@/features/chat-session/useDialogChatStore";
import { clearAuthSession, isAuthenticated, syncAuthSessionFromStorage } from "@/shared/auth/session";
import { useNotificationStore } from "@/store/notification";

const resolvePinia = (pinia?: Pinia) => {
  const resolvedPinia = pinia || getActivePinia();
  if (!resolvedPinia) {
    throw new Error("Pinia is not active");
  }
  return resolvedPinia;
};

export const resetClientSessionState = (
  pinia?: Pinia,
  options: {
    clearAuth?: boolean;
  } = {}
) => {
  const { clearAuth = true } = options;
  const resolvedPinia = resolvePinia(pinia);

  if (clearAuth) {
    clearAuthSession();
  }

  useDialogChatStore(resolvedPinia).resetState();
  useAssistantChatStore(resolvedPinia).resetState();

  const notificationStore = useNotificationStore(resolvedPinia);
  notificationStore.setUnreadCount(0);
  notificationStore.setUnreadCountChat(0);
};

export const initializeClientSessionState = async (pinia?: Pinia) => {
  const resolvedPinia = resolvePinia(pinia);
  syncAuthSessionFromStorage();

  if (!isAuthenticated()) {
    resetClientSessionState(resolvedPinia, { clearAuth: false });
    return false;
  }

  await useDialogChatStore(resolvedPinia).handleLogin();
  return true;
};
