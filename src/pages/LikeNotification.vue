<template>
  <NotificationFeedScene
    title="Like Notifications"
    notification-type="LIKE"
    :filter-options="filterOptions"
    message-manage-to="/settings/privacy"
    auto-read
  />
</template>

<script setup lang="ts">
import NotificationFeedScene from "@/widgets/notification/NotificationFeedScene.vue";

const filterOptions = [
  { label: "All", value: "" },
  { label: "Quote Likes", value: "LIKE_QUOTE" },
  { label: "Comment Likes", value: "LIKE_COMMENT" }
];
</script>
