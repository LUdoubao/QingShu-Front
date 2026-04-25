<template>
  <div class="dialog-detail-scene">
    <DialogThreadPanel
      :session="thread.session.value"
      :messages="thread.messages.value"
      :loading="thread.loading.value"
      :loading-more="thread.loadingMore.value"
      :input-value="thread.inputContent.value"
      :current-user-avatar="thread.currentUserAvatar.value"
      show-back
      @back="router.back()"
      @bind-message-container="thread.bindMessageContainer"
      @update:input-value="thread.inputContent.value = $event"
      @send="thread.sendTextMessage()"
      @scroll="thread.handleScroll"
      @retry="thread.retrySendMessage"
      @request-clear="thread.showClearConfirm.value = true"
      @view-profile="openProfile"
      @unblock="thread.unblockCurrentTarget"
    />

    <DsConfirmDialog
      :open="thread.showClearConfirm.value"
      title="清空聊天记录"
      description="确认清空当前会话记录吗？该操作无法撤销。"
      confirm-label="确认清空"
      cancel-label="取消"
      @confirm="thread.clearMessages"
      @cancel="thread.showClearConfirm.value = false"
    />
  </div>
</template>

<script setup lang="ts">
import { watch } from "vue";
import { useRouter } from "vue-router";
import { DsConfirmDialog } from "@/design-system";
import DialogThreadPanel from "./DialogThreadPanel.vue";
import { useChatSessions } from "@/features/chat-session/useChatSessions";
import { useDialogThread } from "@/features/chat-message/useDialogThread";
import { showToast } from "@/shared/lib/toast";

const props = withDefaults(
  defineProps<{
    sessionId?: string | number;
    targetUserId?: string | number;
    targetUserName?: string;
    targetUserAvatar?: string;
    defaultContent?: string;
  }>(),
  {
    sessionId: "",
    targetUserId: "",
    targetUserName: "",
    targetUserAvatar: "",
    defaultContent: ""
  }
);

const router = useRouter();
const chatSessions = useChatSessions({
  pageSize: 10
});
const thread = useDialogThread();

const buildFallbackSession = () => ({
  id: props.sessionId,
  targetId: props.targetUserId,
  targetUserId: props.targetUserId,
  targetNickname: props.targetUserName || "未命名用户",
  targetAvatarUrl: props.targetUserAvatar || "/images/default-avatar.jpg",
  unreadCount: 0,
  isTop: 0,
  blocked: false,
  online: false,
  lastMsgContent: "",
  lastMsgType: "TEXT",
  lastMsgTime: ""
});

const initialize = async () => {
  if (!props.sessionId) return;

  const loadedSession =
    (await chatSessions.loadSessionById(props.sessionId)) ||
    buildFallbackSession();

  await chatSessions.selectSession(loadedSession);
  await thread.applySession(loadedSession, props.defaultContent || "");
};

const openProfile = async () => {
  if (!thread.session.value?.targetUserId) return;
  const canView = await thread.canViewTargetProfile();
  if (!canView) {
    showToast("暂无权限访问该用户主页");
    return;
  }
  await router.push(`/user/profile/${thread.session.value.targetUserId}`);
};

watch(
  () => [props.sessionId, props.targetUserId, props.targetUserName, props.targetUserAvatar, props.defaultContent],
  async () => {
    await initialize();
  },
  { immediate: true }
);
</script>

<style scoped>
.dialog-detail-scene {
  min-height: 100vh;
  background: var(--ds-color-bg-app);
}
</style>
