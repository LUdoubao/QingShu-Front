<template>
  <NotificationFeedScene
    title="Comment Notifications"
    notification-type="COMMENT"
    :filter-options="filterOptions"
    message-manage-to="/settings/privacy"
    auto-read
  />
</template>

<script setup lang="ts">
import NotificationFeedScene from "@/widgets/notification/NotificationFeedScene.vue";

const filterOptions = [
  { label: "All", value: "" },
  { label: "Quote Comments", value: "QUOTE_COMMENT" },
  { label: "Replies", value: "REPLY_COMMENT" }
];
</script>
