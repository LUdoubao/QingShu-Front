<template>
  <div ref="messageContainer" class="assistant-message-list">
    <div v-if="!messages.length" class="assistant-message-list__welcome">
      <div class="assistant-message-list__avatar assistant-message-list__avatar--assistant">
        <i class="iconfont icon-jiqiren"></i>
      </div>
      <div class="assistant-message-list__bubble assistant-message-list__bubble--assistant">
        Hello. I am the QingShu assistant. Ask me anything about the current quote flow.
      </div>
    </div>

    <div
      v-for="message in messages"
      :key="message.id"
      class="assistant-message-list__row"
      :class="{ 'assistant-message-list__row--self': message.senderType === 0 }"
    >
      <div
        v-if="message.senderType !== 0"
        class="assistant-message-list__avatar assistant-message-list__avatar--assistant"
      >
        <i class="iconfont" :class="message.senderType === 2 ? 'icon-admin' : 'icon-jiqiren'"></i>
      </div>

      <div class="assistant-message-list__content">
        <div
          class="assistant-message-list__bubble"
          :class="{
            'assistant-message-list__bubble--self': message.senderType === 0,
            'assistant-message-list__bubble--assistant': message.senderType !== 0
          }"
        >
          {{ message.content }}
        </div>
        <div class="assistant-message-list__time">{{ formatTime(message.sendTime) }}</div>
      </div>

      <img
        v-if="message.senderType === 0"
        class="assistant-message-list__avatar assistant-message-list__avatar--self"
        :src="userAvatar"
        alt="User avatar"
      />
    </div>

    <div v-if="isTyping" class="assistant-message-list__row">
      <div class="assistant-message-list__avatar assistant-message-list__avatar--assistant">
        <i class="iconfont icon-jiqiren"></i>
      </div>
      <div class="assistant-message-list__typing">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import type { AssistantMessageRecord } from "@/features/assistant-chat/useAssistantChatStore";

const props = withDefaults(
  defineProps<{
    messages: AssistantMessageRecord[];
    isTyping?: boolean;
  }>(),
  {
    isTyping: false
  }
);

const { user } = useAuthSession();
const messageContainer = ref<HTMLElement | null>(null);

const userAvatar = computed(() => user.value?.avatarUrl || "/images/default-avatar.jpg");

const scrollToBottom = () => {
  nextTick(() => {
    if (messageContainer.value) {
      messageContainer.value.scrollTop = messageContainer.value.scrollHeight;
    }
  });
};

const formatTime = (value?: string) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
};

watch(
  () => props.messages,
  () => {
    scrollToBottom();
  },
  { deep: true, immediate: true }
);

watch(
  () => props.isTyping,
  () => {
    scrollToBottom();
  }
);
</script>

<style scoped>
.assistant-message-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  height: 100%;
  overflow-y: auto;
  padding: 1rem;
  background: var(--ds-color-bg-app);
}

.assistant-message-list__welcome,
.assistant-message-list__row {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
}

.assistant-message-list__row--self {
  justify-content: flex-end;
}

.assistant-message-list__content {
  max-width: min(80%, 36rem);
}

.assistant-message-list__avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 999px;
  flex-shrink: 0;
}

.assistant-message-list__avatar--assistant {
  background: linear-gradient(135deg, var(--ds-color-brand-primary), var(--ds-color-brand-secondary));
  color: var(--ds-color-text-inverse);
}

.assistant-message-list__avatar--self {
  object-fit: cover;
}

.assistant-message-list__bubble {
  border-radius: 1.125rem;
  padding: 0.85rem 1rem;
  font-size: 0.9375rem;
  line-height: 1.55;
  white-space: pre-wrap;
}

.assistant-message-list__bubble--assistant {
  background: var(--ds-color-bg-surface);
  border: 1px solid var(--ds-color-border-default);
  color: var(--ds-color-text-primary);
}

.assistant-message-list__bubble--self {
  background: color-mix(in srgb, var(--ds-color-brand-primary) 10%, white);
  color: var(--ds-color-text-primary);
}

.assistant-message-list__time {
  margin-top: 0.375rem;
  color: var(--ds-color-text-muted);
  font-size: 0.75rem;
}

.assistant-message-list__typing {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: var(--ds-color-bg-surface);
  border: 1px solid var(--ds-color-border-default);
  border-radius: 999px;
  padding: 0.85rem 1rem;
}

.assistant-message-list__typing span {
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 999px;
  background: var(--ds-color-text-muted);
  animation: assistant-bounce 1.2s infinite ease-in-out;
}

.assistant-message-list__typing span:nth-child(2) {
  animation-delay: 0.15s;
}

.assistant-message-list__typing span:nth-child(3) {
  animation-delay: 0.3s;
}

@keyframes assistant-bounce {
  0%,
  80%,
  100% {
    transform: translateY(0);
    opacity: 0.45;
  }
  40% {
    transform: translateY(-0.2rem);
    opacity: 1;
  }
}
</style>
