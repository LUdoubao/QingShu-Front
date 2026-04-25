<template>
  <div v-if="assistantStore.isVisible" class="assistant-chat-window" :class="{ 'assistant-chat-window--mobile': isMobile }">
    <header class="assistant-chat-window__header">
      <div>
        <p class="assistant-chat-window__eyebrow">Assistant</p>
        <h2>QingShu AI</h2>
      </div>

      <div class="assistant-chat-window__actions">
        <button type="button" @click="toggleHistoryPanel">
          <i class="iconfont icon-lishijilu"></i>
        </button>
        <button v-if="!isMobile" type="button" @click="assistantStore.setIsMinimized(true)">
          <i class="iconfont icon-zuixiaohua"></i>
        </button>
        <button type="button" @click="closeWindow">
          <i class="iconfont icon-guanbi"></i>
        </button>
      </div>
    </header>

    <div class="assistant-chat-window__body">
      <aside v-if="showHistoryPanel" class="assistant-chat-window__history">
        <AssistantHistoryPanel
          :dialogs="assistantStore.dialogs"
          :selected-dialog-id="assistantStore.selectedDialogId"
          @new-dialog="createNewDialog"
          @select-dialog="selectDialog"
        />
      </aside>

      <section class="assistant-chat-window__main">
        <AssistantMessageList :messages="assistantStore.messages" :is-typing="isTyping" />

        <div class="assistant-chat-window__composer">
          <AssistantMessageInput
            :disabled="isTyping"
            :ai-type="assistantStore.aiType"
            @ai-type-changed="assistantStore.setAiType"
            @send-message="handleSendMessage"
          />
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useAssistantChatStore } from "@/features/assistant-chat/useAssistantChatStore";
import AssistantHistoryPanel from "./AssistantHistoryPanel.vue";
import AssistantMessageInput from "./AssistantMessageInput.vue";
import AssistantMessageList from "./AssistantMessageList.vue";

const assistantStore = useAssistantChatStore();
const isMobile = ref(window.innerWidth < 768);
const showHistoryPanel = ref(!isMobile.value);
const isTyping = ref(false);

const syncDeviceState = () => {
  isMobile.value = window.innerWidth < 768;
  if (isMobile.value) {
    showHistoryPanel.value = false;
  }
};

const closeWindow = () => {
  assistantStore.hideWindow();
  assistantStore.disconnectSocket(true);
};

const toggleHistoryPanel = () => {
  showHistoryPanel.value = !showHistoryPanel.value;
};

const selectDialog = async (dialogId: number | string) => {
  await assistantStore.selectDialog(dialogId);
  if (isMobile.value) {
    showHistoryPanel.value = false;
  }
};

const createNewDialog = async () => {
  await assistantStore.createNewDialog();
  if (isMobile.value) {
    showHistoryPanel.value = false;
  }
};

const handleSendMessage = async (content: string) => {
  assistantStore.addMessage({
    content,
    dialogId: assistantStore.selectedDialogId,
    senderType: 0,
    sendTime: new Date().toISOString()
  });

  isTyping.value = true;
  try {
    await assistantStore.sendMessage(content);
  } catch (error) {
    console.error("assistant send failed", error);
    assistantStore.addMessage({
      content: "Sending failed. Please try again.",
      dialogId: assistantStore.selectedDialogId,
      senderType: 1,
      sendTime: new Date().toISOString()
    });
  } finally {
    isTyping.value = false;
  }
};

watch(
  () => assistantStore.isVisible,
  (visible) => {
    if (visible) {
      void assistantStore.initWebSocket();
      nextTick(() => {
        if (!isMobile.value) {
          showHistoryPanel.value = true;
        }
      });
      return;
    }

    assistantStore.disconnectSocket(true);
  },
  { immediate: true }
);

onMounted(() => {
  window.addEventListener("resize", syncDeviceState);
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", syncDeviceState);
});
</script>

<style scoped>
.assistant-chat-window {
  position: fixed;
  right: 1rem;
  bottom: 1rem;
  z-index: 60;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  width: min(56rem, calc(100vw - 2rem));
  height: min(42rem, calc(100vh - 7rem));
  overflow: hidden;
  border-radius: 1.5rem;
  border: 1px solid color-mix(in srgb, var(--ds-color-border-default) 88%, white);
  background: var(--ds-color-bg-surface);
  box-shadow: var(--ds-shadow-lg);
}

.assistant-chat-window--mobile {
  right: 0;
  bottom: 0;
  width: 100vw;
  height: 90vh;
  border-radius: 1.5rem 1.5rem 0 0;
}

.assistant-chat-window__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 1.25rem;
  background: linear-gradient(135deg, var(--ds-color-brand-primary), var(--ds-color-brand-secondary));
  color: var(--ds-color-text-inverse);
}

.assistant-chat-window__eyebrow {
  margin: 0;
  font-size: 0.75rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  opacity: 0.78;
}

.assistant-chat-window__header h2 {
  margin: 0.15rem 0 0;
  font-size: 1.125rem;
  font-weight: 600;
}

.assistant-chat-window__actions {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.assistant-chat-window__actions button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border: none;
  border-radius: 999px;
  background: color-mix(in srgb, var(--ds-color-bg-surface) 18%, transparent);
  color: var(--ds-color-text-inverse);
}

.assistant-chat-window__body {
  display: grid;
  grid-template-columns: 17rem minmax(0, 1fr);
  min-height: 0;
}

.assistant-chat-window--mobile .assistant-chat-window__body {
  grid-template-columns: 1fr;
}

.assistant-chat-window__history {
  min-height: 0;
}

.assistant-chat-window__main {
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  min-height: 0;
}

.assistant-chat-window__composer {
  border-top: 1px solid var(--ds-color-border-default);
  background: var(--ds-color-bg-surface);
  padding: 1rem;
}
</style>
