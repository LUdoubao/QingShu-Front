<template>
  <div class="chat-workspace-scene">
    <AppTopNav />

    <main class="chat-workspace-scene__main">
      <div class="chat-workspace-scene__layout">
        <aside class="chat-workspace-scene__sidebar">
          <ChatSessionListPanel
            title="私信"
            description="整理你的最近会话"
            :loading="chatSessions.loading.value"
            :action-loading="chatSessions.actionLoading.value"
            :sessions="chatSessions.filteredSessions.value"
            :selected-session-id="chatSessions.selectedSessionId.value"
            :keyword="chatSessions.searchKeyword.value"
            :current-user-id="currentUserId"
            show-mark-all
            @update:keyword="chatSessions.searchKeyword.value = $event"
            @mark-all-read="handleMarkAllRead"
            @select="handleSelectSession"
            @toggle-top="chatSessions.toggleTop"
            @toggle-block="handleToggleBlock"
            @hide="handleHideSession"
            @delete="handleDeleteSession"
          />
        </aside>

        <section class="chat-workspace-scene__thread">
          <DialogThreadPanel
            :session="thread.session.value"
            :messages="thread.messages.value"
            :loading="thread.loading.value"
            :loading-more="thread.loadingMore.value"
            :input-value="thread.inputContent.value"
            :current-user-avatar="thread.currentUserAvatar.value"
            @bind-message-container="thread.bindMessageContainer"
            @update:input-value="thread.inputContent.value = $event"
            @send="thread.sendTextMessage()"
            @scroll="thread.handleScroll"
            @retry="thread.retrySendMessage"
            @request-clear="thread.showClearConfirm.value = true"
            @view-profile="openProfile"
            @unblock="thread.unblockCurrentTarget"
          />
        </section>
      </div>
    </main>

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
import { computed, watch } from "vue";
import { useRouter } from "vue-router";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import { DsConfirmDialog } from "@/design-system";
import ChatSessionListPanel from "./ChatSessionListPanel.vue";
import DialogThreadPanel from "./DialogThreadPanel.vue";
import { useChatSessions } from "@/features/chat-session/useChatSessions";
import { useDialogThread } from "@/features/chat-message/useDialogThread";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { showToast } from "@/shared/lib/toast";

const props = defineProps<{
  shareSessionId?: string | number | null;
  defaultContent?: string;
}>();

const router = useRouter();
const { user } = useAuthSession();
const currentUserId = computed(() => user.value?.id || null);

const chatSessions = useChatSessions({
  pageSize: 12
});
const thread = useDialogThread();

const initialize = async () => {
  const loadedSessions = await chatSessions.loadSessions();
  let activeSession =
    loadedSessions.find((item) => String(item.id) === String(props.shareSessionId || "")) || null;

  if (!activeSession && props.shareSessionId) {
    activeSession = await chatSessions.loadSessionById(props.shareSessionId);
  }

  if (!activeSession) {
    activeSession = loadedSessions[0] || null;
  }

  if (activeSession) {
    await chatSessions.selectSession(activeSession);
    await thread.applySession(activeSession, props.defaultContent || "");
  }
};

const handleSelectSession = async (session: any) => {
  await chatSessions.selectSession(session);
  await thread.applySession(session);
};

const handleToggleBlock = async (session: any) => {
  await chatSessions.setBlocked(session, !session.blocked);
  if (String(thread.session.value?.id) === String(session.id)) {
    thread.session.value = {
      ...thread.session.value,
      blocked: !session.blocked
    };
  }
};

const handleDeleteSession = async (session: any) => {
  const success = await chatSessions.removeSession(session, "delete");
  if (!success) return;

  if (String(thread.session.value?.id) === String(session.id)) {
    const fallbackSession = chatSessions.selectedSession.value;
    if (fallbackSession) {
      await chatSessions.selectSession(fallbackSession);
      await thread.applySession(fallbackSession);
    } else {
      await thread.applySession(null);
    }
  }
};

const handleHideSession = async (session: any) => {
  const success = await chatSessions.removeSession(session, "hide");
  if (!success) return;

  if (String(thread.session.value?.id) === String(session.id)) {
    const fallbackSession = chatSessions.selectedSession.value;
    if (fallbackSession) {
      await chatSessions.selectSession(fallbackSession);
      await thread.applySession(fallbackSession);
    } else {
      await thread.applySession(null);
    }
  }
};

const handleMarkAllRead = async () => {
  await chatSessions.markAllRead();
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
  () => props.shareSessionId,
  async () => {
    await initialize();
  },
  { immediate: true }
);
</script>

<style scoped>
.chat-workspace-scene {
  min-height: 100vh;
  background:
    radial-gradient(circle at top right, rgba(47, 103, 246, 0.08), transparent 24rem),
    var(--ds-color-bg-app);
}

.chat-workspace-scene__main {
  padding: 1.5rem 1rem 2rem;
}

.chat-workspace-scene__layout {
  display: grid;
  grid-template-columns: 22rem minmax(0, 1fr);
  gap: 1rem;
  max-width: 1280px;
  margin: 0 auto;
  min-height: calc(100vh - 6rem);
}

.chat-workspace-scene__sidebar,
.chat-workspace-scene__thread {
  min-height: 0;
  padding: 1rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-3xl);
  background: rgba(255, 255, 255, 0.84);
  box-shadow: var(--ds-shadow-md);
  backdrop-filter: blur(16px);
}

.chat-workspace-scene__thread {
  padding: 0;
  overflow: hidden;
}

@media (max-width: 1024px) {
  .chat-workspace-scene__layout {
    grid-template-columns: 1fr;
  }
}
</style>
