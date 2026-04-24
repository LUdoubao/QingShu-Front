<template>
  <div class="assistant-history-panel">
    <div class="assistant-history-panel__header">
      <h3>History</h3>
      <button type="button" @click="$emit('new-dialog')">
        <i class="iconfont icon-xinzeng"></i>
      </button>
    </div>

    <div class="assistant-history-panel__search">
      <input v-model="keyword" type="text" placeholder="Search conversations" />
    </div>

    <div class="assistant-history-panel__list">
      <button
        v-for="dialog in filteredDialogs"
        :key="dialog.dialogId"
        type="button"
        class="assistant-history-panel__item"
        :class="{ 'assistant-history-panel__item--active': String(dialog.dialogId) === String(selectedDialogId) }"
        @click="$emit('select-dialog', dialog.dialogId)"
      >
        <div class="assistant-history-panel__row">
          <strong>{{ dialog.title || "New conversation" }}</strong>
          <span>{{ formatTime(dialog.lastMessage?.sendTime) }}</span>
        </div>
        <p>{{ dialog.lastMessage?.content || "No messages yet" }}</p>
      </button>

      <div v-if="!filteredDialogs.length" class="assistant-history-panel__empty">
        <p>No matching conversations</p>
        <button type="button" @click="$emit('new-dialog')">Start a new conversation</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import type { AssistantDialogRecord } from "@/features/assistant-chat/useAssistantChatStore";

const props = defineProps<{
  dialogs: AssistantDialogRecord[];
  selectedDialogId: number | string | null;
}>();

defineEmits<{
  (event: "new-dialog"): void;
  (event: "select-dialog", dialogId: number | string): void;
}>();

const keyword = ref("");

const filteredDialogs = computed(() => {
  const searchKeyword = keyword.value.trim().toLowerCase();
  if (!searchKeyword) {
    return props.dialogs;
  }

  return props.dialogs.filter((dialog) => {
    const title = (dialog.title || "").toLowerCase();
    const message = (dialog.lastMessage?.content || "").toLowerCase();
    return title.includes(searchKeyword) || message.includes(searchKeyword);
  });
});

const formatTime = (value?: string) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
};
</script>

<style scoped>
.assistant-history-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  border-right: 1px solid #e2e8f0;
  background: white;
}

.assistant-history-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem;
  border-bottom: 1px solid #e2e8f0;
}

.assistant-history-panel__header h3 {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 600;
}

.assistant-history-panel__header button {
  border: none;
  border-radius: 0.5rem;
  background: #2563eb;
  color: white;
  padding: 0.375rem 0.5rem;
}

.assistant-history-panel__search {
  padding: 0.75rem;
  border-bottom: 1px solid #e2e8f0;
}

.assistant-history-panel__search input {
  width: 100%;
  border: 1px solid #cbd5e1;
  border-radius: 0.75rem;
  padding: 0.625rem 0.75rem;
  font-size: 0.875rem;
}

.assistant-history-panel__list {
  flex: 1;
  overflow-y: auto;
}

.assistant-history-panel__item {
  width: 100%;
  border: none;
  border-left: 4px solid transparent;
  background: transparent;
  padding: 0.875rem;
  text-align: left;
  border-bottom: 1px solid #f1f5f9;
}

.assistant-history-panel__item--active {
  border-left-color: #2563eb;
  background: #eff6ff;
}

.assistant-history-panel__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.assistant-history-panel__row strong {
  font-size: 0.875rem;
  line-height: 1.25rem;
}

.assistant-history-panel__row span,
.assistant-history-panel__item p {
  font-size: 0.75rem;
  color: #64748b;
}

.assistant-history-panel__item p {
  margin: 0.35rem 0 0;
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.assistant-history-panel__empty {
  padding: 1.25rem;
  text-align: center;
  color: #64748b;
}

.assistant-history-panel__empty button {
  margin-top: 0.75rem;
  border: none;
  border-radius: 0.75rem;
  background: #2563eb;
  color: white;
  padding: 0.625rem 0.875rem;
}
</style>
