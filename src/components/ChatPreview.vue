<template>
  <div class="chat-preview" @click.stop>
    <button class="chat-preview__trigger" type="button" @click="handleToggle">
      <i class="iconfont icon-sixin text-lg"></i>
      <span v-if="state.unreadChatCount.value > 0" class="chat-preview__badge">
        {{ state.unreadChatCount.value > 99 ? "99+" : state.unreadChatCount.value }}
      </span>
    </button>

    <div v-if="state.open.value" class="chat-preview__panel">
      <div class="chat-preview__head">
        <h3>Messages</h3>
        <button type="button" @click="state.close">Close</button>
      </div>

      <div class="chat-preview__body">
        <div v-if="state.loading.value" class="chat-preview__state">Loading...</div>
        <div v-else-if="!state.sessions.value.length" class="chat-preview__state">No recent messages.</div>

        <button
          v-for="chat in state.sessions.value"
          v-else
          :key="chat.id"
          type="button"
          class="chat-preview__item"
          @click="openChatDetail(chat)"
        >
          <img :src="chat.targetAvatarUrl" :alt="chat.targetNickname || 'avatar'" />
          <div class="chat-preview__content">
            <div class="chat-preview__row">
              <strong>{{ chat.targetNickname }}</strong>
              <span>{{ formatTime(chat.lastMsgTime) }}</span>
            </div>
            <p>{{ chat.lastMsgContent || "No messages yet." }}</p>
          </div>
          <span v-if="chat.unreadCount > 0" class="chat-preview__item-badge">
            {{ chat.unreadCount > 99 ? "99+" : chat.unreadCount }}
          </span>
        </button>
      </div>

      <div class="chat-preview__footer">
        <button type="button" @click="viewAllChats">View All</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useChatPreviewState } from "@/features/chat-preview/useChatPreviewState";

const emit = defineEmits(["open-chat", "new-chat", "view-all"]);

const state = useChatPreviewState();

const handleToggle = async () => {
  state.toggle();
  if (state.open.value) {
    await state.loadPreviewSessions();
  }
};

const openChatDetail = (chat: any) => {
  emit("open-chat", chat);
  state.close();
};

const viewAllChats = () => {
  emit("view-all");
  state.close();
};

const formatTime = (value?: string) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
};

defineExpose({
  closeChats: state.close
});
</script>

<style scoped>
.chat-preview {
  position: relative;
}

.chat-preview__trigger,
.chat-preview__head,
.chat-preview__row,
.chat-preview__item {
  display: flex;
  align-items: center;
}

.chat-preview__trigger {
  position: relative;
  min-width: 2.5rem;
  min-height: 2.5rem;
  justify-content: center;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: var(--ds-color-text-secondary);
}

.chat-preview__badge,
.chat-preview__item-badge {
  min-width: 1.25rem;
  height: 1.25rem;
  padding: 0 0.25rem;
  border-radius: 999px;
  background: var(--ds-color-danger);
  color: white;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
}

.chat-preview__badge {
  position: absolute;
  top: -0.25rem;
  right: -0.25rem;
}

.chat-preview__panel {
  position: absolute;
  right: 0;
  top: calc(100% + 0.5rem);
  width: 20rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: white;
  box-shadow: var(--ds-shadow-lg);
  overflow: hidden;
  z-index: 60;
}

.chat-preview__head,
.chat-preview__footer {
  justify-content: space-between;
  padding: 0.875rem 1rem;
  border-bottom: 1px solid var(--ds-color-border-default);
}

.chat-preview__head h3,
.chat-preview__body p {
  margin: 0;
}

.chat-preview__head button,
.chat-preview__footer button {
  border: none;
  background: transparent;
  color: var(--ds-color-text-secondary);
}

.chat-preview__body {
  max-height: 24rem;
  overflow-y: auto;
}

.chat-preview__state {
  padding: 1rem;
  text-align: center;
  color: var(--ds-color-text-muted);
}

.chat-preview__item {
  width: 100%;
  gap: 0.75rem;
  padding: 0.875rem 1rem;
  border: none;
  background: transparent;
  text-align: left;
}

.chat-preview__item img {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 999px;
  object-fit: cover;
}

.chat-preview__content {
  min-width: 0;
  flex: 1;
}

.chat-preview__row {
  justify-content: space-between;
  gap: 0.75rem;
}

.chat-preview__row strong,
.chat-preview__content p {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chat-preview__row strong {
  color: var(--ds-color-text-primary);
}

.chat-preview__row span,
.chat-preview__content p {
  color: var(--ds-color-text-muted);
  font-size: 0.8125rem;
}

.chat-preview__footer {
  border-top: 1px solid var(--ds-color-border-default);
  border-bottom: none;
}
</style>
