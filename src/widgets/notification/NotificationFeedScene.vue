<template>
  <div class="notification-feed-scene">
    <AppTopNav class="sticky top-0 z-30 bg-white shadow-sm" />

    <main class="notification-feed-scene__main">
      <header class="notification-feed-scene__header">
        <button type="button" class="notification-feed-scene__back" @click="router.back()">
          <i class="iconfont icon-fanhui1"></i>
          <span>Back</span>
        </button>
        <h1>{{ title }}</h1>
        <button type="button" class="notification-feed-scene__manage" @click="router.push(messageManageTo)">
          Message Settings
        </button>
      </header>

      <div v-if="filterOptions.length" class="notification-feed-scene__filters">
        <button
          v-for="option in filterOptions"
          :key="option.value"
          type="button"
          class="notification-feed-scene__filter"
          :class="{ 'notification-feed-scene__filter--active': state.action.value === option.value }"
          @click="state.setAction(option.value)"
        >
          {{ option.label }}
        </button>
      </div>

      <div v-if="state.loading.value" class="notification-feed-scene__state">Loading...</div>
      <DsEmptyState
        v-else-if="!state.notifications.value.length"
        title="No Notifications"
        description="New updates will appear here."
      />

      <div v-else class="notification-feed-scene__list">
        <article
          v-for="notification in state.notifications.value"
          :key="notification.id"
          class="notification-feed-scene__card"
          :class="{ 'notification-feed-scene__card--unread': notification.status === 'UNREAD' }"
        >
          <button type="button" class="notification-feed-scene__card-button" @click="state.openNotification(notification)">
            <div class="notification-feed-scene__card-top">
              <div class="notification-feed-scene__title-wrap">
                <strong>{{ notification.title }}</strong>
                <span v-if="notification.status === 'UNREAD'" class="notification-feed-scene__unread-dot"></span>
              </div>
              <span>{{ formatTime(notification.createdTime) }}</span>
            </div>
            <p>{{ notification.preview || readPreview(notification.content) }}</p>
          </button>
        </article>
      </div>

      <div v-if="state.hasMore.value" class="notification-feed-scene__more">
        <DsButton
          label="Load More"
          variant="secondary"
          :busy="state.loadingMore.value"
          @click="state.loadMore"
        />
      </div>
    </main>

    <AppBottomNav />
  </div>
</template>

<script setup lang="ts">
import { DsButton, DsEmptyState } from "@/design-system";
import { useRouter } from "vue-router";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import AppBottomNav from "@/widgets/navigation/AppBottomNav.vue";
import { useNotificationFeedState } from "@/features/notification-feed/useNotificationFeedState";

const props = withDefaults(
  defineProps<{
    title: string;
    notificationType: string;
    filterOptions?: Array<{ label: string; value: string }>;
    initialAction?: string;
    messageManageTo?: string;
    autoRead?: boolean;
  }>(),
  {
    filterOptions: () => [],
    initialAction: "",
    messageManageTo: "/settings/privacy",
    autoRead: true
  }
);

const router = useRouter();
const state = useNotificationFeedState({
  notificationType: props.notificationType,
  initialAction: props.initialAction,
  autoRead: props.autoRead
});

const formatTime = (value?: string) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
};

const readPreview = (content: any) => {
  if (!content) return "Open to see details.";
  if (typeof content === "string") return content;
  return content.message || content.reason || content.commentContent || content.replyContent || content.content || "Open to see details.";
};
</script>

<style scoped>
.notification-feed-scene {
  min-height: 100vh;
  background: var(--ds-color-bg-app);
}

.notification-feed-scene__main {
  max-width: 860px;
  margin: 0 auto;
  padding: 1.5rem 1rem 5rem;
}

.notification-feed-scene__header,
.notification-feed-scene__filters,
.notification-feed-scene__card-top,
.notification-feed-scene__title-wrap {
  display: flex;
  align-items: center;
}

.notification-feed-scene__header {
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.notification-feed-scene__header h1,
.notification-feed-scene__card p {
  margin: 0;
}

.notification-feed-scene__back,
.notification-feed-scene__manage {
  border: none;
  background: transparent;
  color: var(--ds-color-text-secondary);
}

.notification-feed-scene__back {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.notification-feed-scene__filters {
  gap: 0.75rem;
  flex-wrap: wrap;
  margin-bottom: 1rem;
}

.notification-feed-scene__filter {
  padding: 0.625rem 0.875rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: 999px;
  background: white;
  color: var(--ds-color-text-secondary);
}

.notification-feed-scene__filter--active {
  border-color: var(--ds-color-brand-primary);
  color: var(--ds-color-brand-primary);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 8%, white);
}

.notification-feed-scene__state,
.notification-feed-scene__more {
  padding: 1rem 0;
  text-align: center;
  color: var(--ds-color-text-muted);
}

.notification-feed-scene__list {
  display: grid;
  gap: 0.75rem;
}

.notification-feed-scene__card {
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: white;
  box-shadow: var(--ds-shadow-sm);
}

.notification-feed-scene__card--unread {
  border-color: color-mix(in srgb, var(--ds-color-danger) 40%, var(--ds-color-border-default));
}

.notification-feed-scene__card-button {
  display: grid;
  gap: 0.75rem;
  width: 100%;
  padding: 1rem;
  border: none;
  background: transparent;
  text-align: left;
}

.notification-feed-scene__card-top {
  justify-content: space-between;
  gap: 0.75rem;
}

.notification-feed-scene__title-wrap {
  gap: 0.5rem;
}

.notification-feed-scene__card strong {
  color: var(--ds-color-text-primary);
}

.notification-feed-scene__card span,
.notification-feed-scene__card p {
  color: var(--ds-color-text-muted);
  font-size: 0.875rem;
}

.notification-feed-scene__unread-dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 999px;
  background: var(--ds-color-danger);
}
</style>
