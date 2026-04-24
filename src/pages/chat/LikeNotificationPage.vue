<template>
  <NotificationFeedScene
    title="点赞通知"
    notification-type="LIKE"
    :filter-options="filterOptions"
    message-manage-to="/settings/privacy"
    auto-read
  />
</template>

<script setup lang="ts">
import NotificationFeedScene from "@/widgets/notification/NotificationFeedScene.vue";

const filterOptions = [
  { label: "全部", value: "" },
  { label: "引文点赞", value: "LIKE_QUOTE" },
  { label: "评论点赞", value: "LIKE_COMMENT" }
];
</script>
