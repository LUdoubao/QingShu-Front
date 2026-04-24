<template>
  <NotificationFeedScene
    title="系统通知"
    notification-type="SYSTEM"
    :filter-options="filterOptions"
    message-manage-to="/settings/privacy"
    auto-read
  />
</template>

<script setup lang="ts">
import NotificationFeedScene from "@/widgets/notification/NotificationFeedScene.vue";

const filterOptions = [
  { label: "全部", value: "" },
  { label: "待审核", value: "VERIFY_QUOTE" },
  { label: "审核结果", value: "AUDIT_QUOTE" }
];
</script>
