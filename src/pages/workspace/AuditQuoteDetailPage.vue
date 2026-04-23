<template>
  <NotificationDetailScene :notification-id="notificationId" />
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import NotificationDetailScene from "@/widgets/notification/NotificationDetailScene.vue";

defineOptions({
  name: "AuditQuoteDetailPage"
});

const route = useRoute();
const notificationId = computed(() => String(route.params.id || ""));
</script>
