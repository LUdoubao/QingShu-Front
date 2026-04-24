<template>
  <div v-if="visible">
    <AssistantFloatingButton />
    <AssistantChatWindow />
  </div>
</template>

<script setup lang="ts">
import { watch } from "vue";
import AssistantFloatingButton from "./AssistantFloatingButton.vue";
import AssistantChatWindow from "./AssistantChatWindow.vue";
import { useAssistantChatStore } from "@/features/assistant-chat/useAssistantChatStore";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { useAssistantVisibility } from "@/features/assistant/useAssistantVisibility";

const assistantStore = useAssistantChatStore();
const { user, authenticated } = useAuthSession();
const { visible } = useAssistantVisibility();

watch(
  () => user.value,
  (nextUser) => {
    if (nextUser?.id) {
      void assistantStore.setUserInfo(nextUser);
    }
  },
  { immediate: true, deep: true }
);

watch(
  () => visible.value,
  (allowed) => {
    if (!allowed) {
      assistantStore.hideWindow();
      assistantStore.disconnectSocket(true);
    }
  },
  { immediate: true }
);

watch(
  () => authenticated.value,
  (authed) => {
    if (!authed) {
      assistantStore.resetState();
    }
  },
  { immediate: true }
);
</script>
