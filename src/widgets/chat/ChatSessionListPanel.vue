<template>
  <section class="chat-session-panel">
    <header class="chat-session-panel__header">
      <div>
        <h2>{{ title }}</h2>
        <p v-if="description">{{ description }}</p>
      </div>
      <DsButton
        v-if="showMarkAll"
        label="Mark All"
        variant="secondary"
        size="sm"
        :busy="actionLoading"
        @click="$emit('mark-all-read')"
      />
    </header>

    <div class="chat-session-panel__search">
      <input
        :value="keyword"
        type="text"
        placeholder="Search conversations"
        @input="handleKeywordInput"
      />
    </div>

    <div v-if="loading" class="chat-session-panel__state">Loading...</div>
    <DsEmptyState
      v-else-if="!sessions.length"
      title="No Conversations"
      description="Recent direct messages will appear here."
    />

    <div v-else class="chat-session-panel__list">
      <article
        v-for="item in sessions"
        :key="item.id"
        class="chat-session-panel__item"
        :class="{ 'chat-session-panel__item--active': String(item.id) === String(selectedSessionId) }"
      >
        <button class="chat-session-panel__main" type="button" @click="$emit('select', item)">
          <img :src="item.targetAvatarUrl || fallbackAvatar" :alt="item.targetNickname || 'avatar'" />
          <div class="chat-session-panel__content">
            <div class="chat-session-panel__row">
              <strong>{{ item.targetNickname || "Unknown User" }}</strong>
              <span>{{ formatSessionTime(item.lastMsgTime) }}</span>
            </div>
            <div class="chat-session-panel__row">
              <p>{{ buildPreview(item) }}</p>
              <span v-if="item.unreadCount > 0" class="chat-session-panel__badge">
                {{ item.unreadCount > 99 ? "99+" : item.unreadCount }}
              </span>
            </div>
          </div>
        </button>

        <div class="chat-session-panel__actions">
          <button type="button" @click="toggleMenu(item.id)">...</button>
          <div v-if="menuSessionId === item.id" class="chat-session-panel__menu">
            <button type="button" @click="handleMenuAction('toggle-top', item)">
              {{ item.isTop === 1 ? "Unpin" : "Pin" }}
            </button>
            <button type="button" @click="handleMenuAction('toggle-block', item)">
              {{ item.blocked ? "Unblock" : "Block" }}
            </button>
            <button type="button" @click="handleMenuAction('hide', item)">Hide</button>
            <button type="button" class="chat-session-panel__menu-danger" @click="handleMenuAction('delete', item)">
              Delete
            </button>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { DsButton, DsEmptyState } from "@/design-system";

const props = withDefaults(
  defineProps<{
    title?: string;
    description?: string;
    loading?: boolean;
    actionLoading?: boolean;
    sessions: any[];
    selectedSessionId?: number | string | null;
    keyword?: string;
    currentUserId?: number | string | null;
    showMarkAll?: boolean;
  }>(),
  {
    title: "Messages",
    description: "",
    loading: false,
    actionLoading: false,
    selectedSessionId: null,
    keyword: "",
    currentUserId: null,
    showMarkAll: false
  }
);

const emit = defineEmits([
  "update:keyword",
  "select",
  "mark-all-read",
  "toggle-top",
  "toggle-block",
  "hide",
  "delete"
]);

const fallbackAvatar = "/images/default-avatar.jpg";
const menuSessionId = ref<number | string | null>(null);

const handleKeywordInput = (event: Event) => {
  emit("update:keyword", (event.target as HTMLInputElement)?.value || "");
};

const toggleMenu = (sessionId: number | string) => {
  menuSessionId.value = String(menuSessionId.value) === String(sessionId) ? null : sessionId;
};

const handleMenuAction = (action: "toggle-top" | "toggle-block" | "hide" | "delete", item: any) => {
  menuSessionId.value = null;
  emit(action, item);
};

const formatSessionTime = (value?: string) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();
  if (now.toDateString() === date.toDateString()) {
    return date.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
  }

  return `${date.getMonth() + 1}-${date.getDate()}`;
};

const buildPreview = (item: any) => {
  const prefix =
    item.isLastMsgOwner || String(item.lastMsgSenderId ?? "") === String(props.currentUserId ?? "") ? "Me: " : "";
  return `${prefix}${item.lastMsgContent || "No messages yet"}`;
};
</script>

<style scoped>
.chat-session-panel {
  display: grid;
  gap: 1rem;
}

.chat-session-panel__header,
.chat-session-panel__row,
.chat-session-panel__main {
  display: flex;
  align-items: center;
}

.chat-session-panel__header,
.chat-session-panel__row {
  justify-content: space-between;
  gap: 0.75rem;
}

.chat-session-panel__header h2 {
  margin: 0;
  font-size: 1rem;
  color: var(--ds-color-text-primary);
}

.chat-session-panel__header p {
  margin: 0.25rem 0 0;
  color: var(--ds-color-text-muted);
  font-size: 0.875rem;
}

.chat-session-panel__search input {
  width: 100%;
  min-height: 2.5rem;
  padding: 0 0.875rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: 999px;
  background: var(--ds-color-bg-muted);
}

.chat-session-panel__state {
  padding: 2rem 0;
  text-align: center;
  color: var(--ds-color-text-muted);
}

.chat-session-panel__list {
  display: grid;
  gap: 0.75rem;
}

.chat-session-panel__item {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 0.5rem;
  padding: 0.75rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: var(--ds-color-bg-surface);
}

.chat-session-panel__item--active {
  border-color: var(--ds-color-brand-primary);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 6%, white);
}

.chat-session-panel__main {
  gap: 0.75rem;
  width: 100%;
  border: none;
  background: transparent;
  text-align: left;
}

.chat-session-panel__main img {
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 999px;
  object-fit: cover;
}

.chat-session-panel__content {
  min-width: 0;
  flex: 1;
}

.chat-session-panel__row strong,
.chat-session-panel__row p {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chat-session-panel__row strong {
  color: var(--ds-color-text-primary);
}

.chat-session-panel__row span,
.chat-session-panel__row p {
  margin: 0;
  font-size: 0.8125rem;
  color: var(--ds-color-text-muted);
}

.chat-session-panel__badge {
  flex-shrink: 0;
  min-width: 1.375rem;
  height: 1.375rem;
  padding: 0 0.375rem;
  border-radius: 999px;
  background: var(--ds-color-danger);
  color: white;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.chat-session-panel__actions {
  position: relative;
}

.chat-session-panel__actions > button {
  min-width: 2rem;
  height: 2rem;
  border: none;
  border-radius: 999px;
  background: var(--ds-color-bg-muted);
  color: var(--ds-color-text-secondary);
}

.chat-session-panel__menu {
  position: absolute;
  right: 0;
  top: calc(100% + 0.25rem);
  display: grid;
  min-width: 8rem;
  padding: 0.25rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: 0.875rem;
  background: white;
  box-shadow: var(--ds-shadow-md);
  z-index: 10;
}

.chat-session-panel__menu button {
  padding: 0.625rem 0.75rem;
  border: none;
  border-radius: 0.625rem;
  background: transparent;
  text-align: left;
  color: var(--ds-color-text-secondary);
}

.chat-session-panel__menu-danger {
  color: var(--ds-color-danger) !important;
}
</style>
