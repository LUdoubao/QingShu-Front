<template>
  <NotificationFeedScene
    title="System Notifications"
    notification-type="SYSTEM"
    :filter-options="filterOptions"
    message-manage-to="/settings/privacy"
    auto-read
  />
</template>

<script setup lang="ts">
import NotificationFeedScene from "@/widgets/notification/NotificationFeedScene.vue";

const filterOptions = [
  { label: "All", value: "" },
  { label: "Verify", value: "VERIFY_QUOTE" },
  { label: "Audit", value: "AUDIT_QUOTE" }
];
</script>
