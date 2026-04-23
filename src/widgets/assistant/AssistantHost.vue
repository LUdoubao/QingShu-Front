<template>
  <div v-if="visible">
    <AssistantIcon />
    <ChatWindow />
  </div>
</template>

<script setup lang="ts">
import { watch } from "vue";
import AssistantIcon from "@/components/assistant/AssistantIcon.vue";
import ChatWindow from "@/components/assistant/ChatWindow.vue";
import { useAssistantStore } from "@/store/assistantStore";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { useAssistantVisibility } from "@/features/assistant/useAssistantVisibility";

const assistantStore = useAssistantStore();
const { user, authenticated } = useAuthSession();
const { visible } = useAssistantVisibility();

watch(
  () => user.value,
  (nextUser) => {
    if (nextUser?.id) {
      assistantStore.setUserInfo(nextUser);
    }
  },
  { immediate: true, deep: true }
);

watch(
  () => visible.value,
  (allowed) => {
    if (!allowed) {
      assistantStore.isVisible = false;
      assistantStore.isMinimized = false;
    }
  },
  { immediate: true }
);

watch(
  () => authenticated.value,
  (authed) => {
    if (!authed) {
      assistantStore.isVisible = false;
      assistantStore.isMinimized = false;
    }
  },
  { immediate: true }
);
</script>
