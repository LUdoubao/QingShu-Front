<template>
  <NotificationFeedScene
    title="评论通知"
    notification-type="COMMENT"
    :filter-options="filterOptions"
    message-manage-to="/settings/privacy"
    auto-read
  />
</template>

<script setup lang="ts">
import NotificationFeedScene from "@/widgets/notification/NotificationFeedScene.vue";

const filterOptions = [
  { label: "全部", value: "" },
  { label: "引文评论", value: "QUOTE_COMMENT" },
  { label: "评论回复", value: "REPLY_COMMENT" }
];
</script>
