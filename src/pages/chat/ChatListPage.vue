<template>
  <ChatWorkspaceScene :share-session-id="shareSessionId" :default-content="defaultContent" />
</template>

<script setup lang="ts">
import ChatWorkspaceScene from "@/widgets/chat/ChatWorkspaceScene.vue";

withDefaults(
  defineProps<{
    shareSessionId?: string | number | null;
    defaultContent?: string;
  }>(),
  {
    shareSessionId: null,
    defaultContent: ""
  }
);
</script>
