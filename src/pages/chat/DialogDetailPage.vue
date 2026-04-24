<template>
  <DialogDetailScene
    :session-id="sessionId"
    :target-user-id="targetUserId"
    :target-user-name="targetUserName"
    :target-user-avatar="targetUserAvatar"
    :default-content="defaultContent"
  />
</template>

<script setup lang="ts">
import DialogDetailScene from "@/widgets/chat/DialogDetailScene.vue";

withDefaults(
  defineProps<{
    sessionId?: string | number;
    targetUserId?: string | number;
    targetUserName?: string;
    targetUserAvatar?: string;
    defaultContent?: string;
  }>(),
  {
    sessionId: "",
    targetUserId: "",
    targetUserName: "",
    targetUserAvatar: "",
    defaultContent: ""
  }
);
</script>
