<template>
  <section class="dialog-thread-panel">
    <header v-if="session" class="dialog-thread-panel__header">
      <div class="dialog-thread-panel__header-main">
        <button v-if="showBack" class="dialog-thread-panel__icon" type="button" @click="$emit('back')">
          <i class="iconfont icon-fanhui1"></i>
        </button>
        <img :src="session.targetAvatarUrl || fallbackAvatar" :alt="session.targetNickname || 'avatar'" />
        <div>
          <h2>{{ session.targetNickname || "未知用户" }}</h2>
          <p>{{ session.online ? "在线" : "离线" }}</p>
        </div>
      </div>

      <div class="dialog-thread-panel__header-actions">
        <button class="dialog-thread-panel__icon" type="button" @click="$emit('view-profile')">
          <i class="iconfont icon-shoujihao"></i>
        </button>
        <button class="dialog-thread-panel__icon" type="button" @click="$emit('request-clear')">
          <i class="iconfont icon-shanchu"></i>
        </button>
      </div>
    </header>

    <div v-if="!session" class="dialog-thread-panel__empty">
      <DsEmptyState title="请选择一个会话" description="消息记录会显示在这里。" />
    </div>

    <template v-else-if="session.blocked">
      <div class="dialog-thread-panel__empty">
        <DsEmptyState title="当前用户已被屏蔽" description="解除屏蔽后才能继续聊天。">
          <template #action>
            <DsButton label="解除屏蔽" @click="$emit('unblock')" />
          </template>
        </DsEmptyState>
      </div>
    </template>

    <template v-else>
      <div :ref="handleMessageContainerRef" class="dialog-thread-panel__messages" @scroll="$emit('scroll')">
        <div v-if="loadingMore" class="dialog-thread-panel__loading">正在加载更早的消息...</div>
        <div v-if="loading" class="dialog-thread-panel__loading">正在加载聊天记录...</div>

        <article
          v-for="message in messages"
          :key="message.id"
          class="dialog-thread-panel__message"
          :class="{ 'dialog-thread-panel__message--self': message.selfSend }"
        >
          <img
            v-if="!message.selfSend"
            :src="session.targetAvatarUrl || fallbackAvatar"
            :alt="session.targetNickname || 'avatar'"
          />

          <div class="dialog-thread-panel__bubble-wrap">
            <div
              class="dialog-thread-panel__bubble"
              :class="{
                'dialog-thread-panel__bubble--self': message.selfSend,
                'dialog-thread-panel__bubble--failed': message.status === 'FAILED'
              }"
              @click="message.status === 'FAILED' && $emit('retry', message)"
            >
              {{ message.content || "[暂不支持的消息类型]" }}
            </div>
            <div class="dialog-thread-panel__meta">
              <span>{{ formatMessageTime(message.sendTime) }}</span>
              <button
                v-if="message.selfSend && message.status === 'FAILED'"
                type="button"
                @click="$emit('retry', message)"
              >
                重试
              </button>
            </div>
          </div>

          <img v-if="message.selfSend" :src="currentUserAvatar || fallbackAvatar" alt="my avatar" />
        </article>

        <div v-if="!loading && !messages.length" class="dialog-thread-panel__loading">还没有消息。</div>
      </div>

      <footer class="dialog-thread-panel__composer">
        <textarea
          :value="inputValue"
          rows="1"
          placeholder="输入消息后按回车发送"
          @input="handleInput"
          @keydown.enter.prevent="$emit('send')"
        ></textarea>
        <DsButton label="发送" :disabled="!inputValue.trim()" @click="$emit('send')" />
      </footer>
    </template>
  </section>
</template>

<script setup lang="ts">
import { DsButton, DsEmptyState } from "@/design-system";

withDefaults(
  defineProps<{
    session?: any | null;
    messages: any[];
    loading?: boolean;
    loadingMore?: boolean;
    inputValue?: string;
    currentUserAvatar?: string;
    showBack?: boolean;
  }>(),
  {
    session: null,
    loading: false,
    loadingMore: false,
    inputValue: "",
    currentUserAvatar: "/images/default-avatar.jpg",
    showBack: false
  }
);

const emit = defineEmits([
  "back",
  "bind-message-container",
  "view-profile",
  "request-clear",
  "unblock",
  "scroll",
  "retry",
  "update:input-value",
  "send"
]);

const fallbackAvatar = "/images/default-avatar.jpg";

const formatMessageTime = (value?: string) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
};

const handleInput = (event: Event) => {
  emit("update:input-value", (event.target as HTMLTextAreaElement)?.value || "");
};

const handleMessageContainerRef = (element: Element | null) => {
  emit("bind-message-container", element instanceof HTMLElement ? element : null);
};
</script>

<style scoped>
.dialog-thread-panel {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  min-height: 100%;
  background: var(--ds-color-bg-surface);
}

.dialog-thread-panel__header,
.dialog-thread-panel__header-main,
.dialog-thread-panel__header-actions,
.dialog-thread-panel__composer,
.dialog-thread-panel__message {
  display: flex;
}

.dialog-thread-panel__header {
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--ds-color-border-default);
  background: color-mix(in srgb, var(--ds-color-bg-surface) 96%, white);
}

.dialog-thread-panel__header-main {
  align-items: center;
  gap: 0.75rem;
}

.dialog-thread-panel__header-main img,
.dialog-thread-panel__message img {
  width: 2.4rem;
  height: 2.4rem;
  border-radius: 999px;
  object-fit: cover;
}

.dialog-thread-panel__header h2,
.dialog-thread-panel__header p {
  margin: 0;
}

.dialog-thread-panel__header p {
  color: var(--ds-color-text-muted);
  font-size: 0.8125rem;
}

.dialog-thread-panel__header-actions {
  gap: 0.5rem;
}

.dialog-thread-panel__icon {
  min-width: 2.35rem;
  height: 2.35rem;
  border: none;
  border-radius: 999px;
  background: var(--ds-color-bg-muted);
  color: var(--ds-color-text-secondary);
}

.dialog-thread-panel__empty {
  display: grid;
  place-items: center;
  padding: 2rem;
}

.dialog-thread-panel__messages {
  overflow-y: auto;
  padding: 1rem 1.25rem;
  background: linear-gradient(180deg, #f7f9fd 0%, #f3f6fb 100%);
}

.dialog-thread-panel__message {
  align-items: flex-end;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.dialog-thread-panel__message--self {
  justify-content: flex-end;
}

.dialog-thread-panel__bubble-wrap {
  max-width: min(30rem, 78%);
}

.dialog-thread-panel__bubble {
  padding: 0.85rem 1rem;
  border-radius: 1.2rem 1.2rem 1.2rem 0.4rem;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: var(--ds-shadow-sm);
  color: var(--ds-color-text-primary);
  white-space: pre-wrap;
  word-break: break-word;
}

.dialog-thread-panel__bubble--self {
  border-radius: 1.2rem 1.2rem 0.4rem 1.2rem;
  background: linear-gradient(135deg, var(--ds-color-brand-secondary) 0%, #4f9dff 100%);
  color: var(--ds-color-text-inverse);
}

.dialog-thread-panel__bubble--failed {
  background: color-mix(in srgb, var(--ds-color-danger) 16%, white);
  color: var(--ds-color-text-primary);
}

.dialog-thread-panel__meta {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 0.375rem;
  font-size: 0.75rem;
  color: var(--ds-color-text-muted);
}

.dialog-thread-panel__meta button {
  border: none;
  background: transparent;
  color: var(--ds-color-danger);
}

.dialog-thread-panel__loading {
  padding: 1rem 0;
  text-align: center;
  color: var(--ds-color-text-muted);
}

.dialog-thread-panel__composer {
  align-items: flex-end;
  gap: 0.75rem;
  padding: 1rem 1.25rem;
  border-top: 1px solid var(--ds-color-border-default);
  background: color-mix(in srgb, var(--ds-color-bg-surface) 96%, white);
}

.dialog-thread-panel__composer textarea {
  flex: 1;
  min-height: 2.95rem;
  max-height: 8rem;
  padding: 0.85rem 1rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: 1.1rem;
  resize: vertical;
  background: rgba(255, 255, 255, 0.94);
}
</style>
