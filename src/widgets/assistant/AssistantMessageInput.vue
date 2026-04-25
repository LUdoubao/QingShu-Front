<template>
  <div class="assistant-message-input">
    <label class="assistant-message-input__type">
      <span>AI</span>
      <select v-model="localAiType" @change="emit('ai-type-changed', localAiType)">
        <option value="Baidu">Baidu</option>
        <option value="deepSeek">deepSeek</option>
      </select>
    </label>

    <textarea
      v-model="messageContent"
      :disabled="disabled"
      placeholder="Ask anything. Press Enter to send and Shift+Enter for a new line."
      @keydown.enter.exact.prevent="handleSend"
    ></textarea>

    <button type="button" :disabled="disabled || !messageContent.trim()" @click="handleSend">
      <i class="iconfont icon-fasong"></i>
      <span>Send</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";

const props = withDefaults(
  defineProps<{
    disabled?: boolean;
    aiType?: string;
  }>(),
  {
    disabled: false,
    aiType: "Baidu"
  }
);

const emit = defineEmits<{
  (event: "send-message", value: string): void;
  (event: "ai-type-changed", value: string): void;
}>();

const messageContent = ref("");
const localAiType = ref(props.aiType);

watch(
  () => props.aiType,
  (nextValue) => {
    localAiType.value = nextValue || "Baidu";
  }
);

const handleSend = () => {
  const nextMessage = messageContent.value.trim();
  if (!nextMessage) {
    return;
  }

  emit("send-message", nextMessage);
  messageContent.value = "";
};
</script>

<style scoped>
.assistant-message-input {
  display: grid;
  gap: 0.75rem;
}

.assistant-message-input__type {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--ds-color-text-secondary);
  font-size: 0.875rem;
}

.assistant-message-input__type select {
  border: 1px solid var(--ds-color-border-default);
  border-radius: 0.625rem;
  padding: 0.375rem 0.625rem;
  background: var(--ds-color-bg-surface);
  color: var(--ds-color-text-primary);
}

.assistant-message-input textarea {
  width: 100%;
  min-height: 6rem;
  resize: vertical;
  border: 1px solid var(--ds-color-border-default);
  border-radius: 0.875rem;
  padding: 0.875rem 1rem;
  font: inherit;
  line-height: 1.5;
  background: var(--ds-color-bg-surface);
  color: var(--ds-color-text-primary);
}

.assistant-message-input button {
  justify-self: end;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  border: none;
  border-radius: 0.875rem;
  background: var(--ds-color-brand-primary);
  color: var(--ds-color-text-inverse);
  padding: 0.75rem 1rem;
}

.assistant-message-input button:disabled,
.assistant-message-input textarea:disabled {
  opacity: 0.6;
}
</style>
