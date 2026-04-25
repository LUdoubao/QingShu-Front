import { computed, unref } from "vue";
import { useRouter } from "vue-router";
import { createDialogSession } from "@/entities/dialog/api";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { showToast } from "@/shared/lib/toast";

export const useProfileChatEntry = (targetUserIdSource: any, targetUserSource: any) => {
  const router = useRouter();
  const { user, authenticated } = useAuthSession();
  const targetUserId = computed(() => unref(targetUserIdSource));

  const openChat = async () => {
    if (!authenticated.value || !user.value?.id || !targetUserId.value) {
      showToast("请先登录");
      return false;
    }

    try {
      const sessionId = await createDialogSession({
        userId: user.value.id,
        targetId: targetUserId.value,
        sessionType: "USER"
      });
      const targetUser = unref(targetUserSource) || {};
      await router.push({
        path: "/chat/detail",
        query: {
          sessionId,
          targetUserId: targetUserId.value,
          targetUserName: targetUser.nickname || targetUser.username || "",
          targetUserAvatar: targetUser.avatarUrl || ""
        }
      });
      return true;
    } catch (error) {
      console.error("openChat failed", error);
      showToast("创建会话失败，请稍后再试");
      return false;
    }
  };

  return {
    openChat
  };
};
