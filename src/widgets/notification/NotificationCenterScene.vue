<template>
  <div class="notification-center-scene">
    <AppTopNav v-if="desktop" />

    <header v-else class="notification-center-scene__mobile-head">
      <button type="button" @click="router.back()">
        <i class="iconfont icon-fanhui1"></i>
      </button>
      <h1>通知</h1>
      <button type="button" :disabled="markingAll" @click="handleMarkAll">全部已读</button>
    </header>

    <main class="notification-center-scene__main">
      <section class="notification-center-scene__content">
        <header class="notification-center-scene__section-head">
          <div>
            <p class="notification-center-scene__eyebrow">消息中心</p>
            <h2>统一查看通知与会话更新</h2>
            <p>在一个界面里处理系统通知、互动提醒和最近会话。</p>
          </div>
          <DsButton
            v-if="desktop"
            label="全部已读"
            variant="secondary"
            :busy="markingAll"
            @click="handleMarkAll"
          />
        </header>

        <div class="notification-center-scene__tabs">
          <button
            v-for="category in notificationCenter.categories.value"
            :key="category.value"
            type="button"
            class="notification-center-scene__tab"
            :class="{ 'notification-center-scene__tab--active': notificationCenter.currentCategory.value === category.value }"
            @click="notificationCenter.selectCategory(category.value)"
          >
            <span>{{ category.label }}</span>
            <em v-if="category.count > 0">{{ category.count > 99 ? "99+" : category.count }}</em>
          </button>
        </div>

        <div v-if="notificationCenter.loading.value" class="notification-center-scene__loading">正在加载通知...</div>
        <DsEmptyState
          v-else-if="!notificationCenter.filteredNotifications.value.length"
          title="暂无通知"
          description="系统消息、点赞提醒和评论提醒会出现在这里。"
        />

        <div v-else class="notification-center-scene__groups">
          <section
            v-for="(group, dateKey) in notificationCenter.groupedNotifications.value"
            :key="dateKey"
            class="notification-center-scene__group"
          >
            <h3>{{ dateKey }}</h3>
            <button
              v-for="notification in group"
              :key="notification.id"
              type="button"
              class="notification-center-scene__card"
              :class="{ 'notification-center-scene__card--unread': notification.status === 'UNREAD' }"
              @click="notificationCenter.openNotification(notification)"
            >
              <div class="notification-center-scene__card-top">
                <strong>{{ notification.title }}</strong>
                <span>{{ formatTime(notification.createdTime) }}</span>
              </div>
              <p>{{ readContent(notification.content) }}</p>
            </button>
          </section>
        </div>

        <div v-if="notificationCenter.hasMore.value" class="notification-center-scene__more">
          <DsButton
            label="加载更多"
            variant="secondary"
            :busy="notificationCenter.loadingMore.value"
            @click="notificationCenter.loadMore"
          />
        </div>
      </section>

      <aside class="notification-center-scene__sidebar">
        <ChatSessionListPanel
          title="最近会话"
          description="通知和聊天共享同一套未读状态来源。"
          :loading="chatSessions.loading.value"
          :action-loading="chatSessions.actionLoading.value"
          :sessions="chatSessions.filteredSessions.value"
          :selected-session-id="chatSessions.selectedSessionId.value"
          :keyword="chatSessions.searchKeyword.value"
          :current-user-id="currentUserId"
          @update:keyword="chatSessions.searchKeyword.value = $event"
          @select="openChat"
          @toggle-top="chatSessions.toggleTop"
          @toggle-block="handleToggleBlock"
          @hide="chatSessions.removeSession($event, 'hide')"
          @delete="chatSessions.removeSession($event, 'delete')"
        />
      </aside>
    </main>

    <AppBottomNav v-if="!desktop" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { DsButton, DsEmptyState } from "@/design-system";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import AppBottomNav from "@/widgets/navigation/AppBottomNav.vue";
import ChatSessionListPanel from "@/widgets/chat/ChatSessionListPanel.vue";
import { useNotificationCenter } from "@/features/notification-center/useNotificationCenter";
import { useChatSessions } from "@/features/chat-session/useChatSessions";
import { useAuthSession } from "@/shared/auth/useAuthSession";

const props = defineProps<{
  desktop?: boolean;
}>();

const desktop = Boolean(props.desktop);
const router = useRouter();
const { user } = useAuthSession();
const currentUserId = computed(() => user.value?.id || null);
const markingAll = ref(false);

const notificationCenter = useNotificationCenter({
  pageSize: desktop ? 12 : 8
});
const chatSessions = useChatSessions({
  pageSize: desktop ? 8 : 6
});

const readContent = (content: any) => {
  if (!content) return "打开查看详情";
  if (typeof content === "string") return content;
  if (typeof content === "object") {
    return content.message || content.content || content.commentContent || "打开查看详情";
  }
  return "打开查看详情";
};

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

const handleMarkAll = async () => {
  markingAll.value = true;
  try {
    await Promise.all([notificationCenter.markAllRead(), chatSessions.markAllSessionsRead()]);
    await notificationCenter.refreshUnreadSummary();
  } finally {
    markingAll.value = false;
  }
};

const openChat = async (session: any) => {
  if (!session) return;
  await router.push({
    path: desktop ? "/chats" : "/chat/detail",
    query: {
      sessionId: session.id,
      targetUserId: session.targetUserId || session.targetId,
      targetUserName: session.targetNickname,
      targetUserAvatar: session.targetAvatarUrl,
      ...(desktop ? { shareSessionId: session.id } : {})
    }
  });
};

const handleToggleBlock = async (session: any) => {
  await chatSessions.setBlocked(session, !session.blocked);
};
</script>

<style scoped>
.notification-center-scene {
  min-height: 100vh;
  background:
    radial-gradient(circle at top left, rgba(47, 103, 246, 0.08), transparent 26rem),
    var(--ds-color-bg-app);
}

.notification-center-scene__mobile-head {
  position: sticky;
  top: 0;
  z-index: 20;
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 0.75rem;
  padding: 0.875rem 1rem;
  border-bottom: 1px solid var(--ds-color-border-default);
  background: rgba(248, 251, 255, 0.9);
  backdrop-filter: blur(16px);
}

.notification-center-scene__mobile-head h1 {
  margin: 0;
  text-align: center;
  font-size: 1rem;
}

.notification-center-scene__mobile-head button {
  border: none;
  background: transparent;
  color: var(--ds-color-text-secondary);
}

.notification-center-scene__main {
  display: grid;
  gap: 1rem;
  max-width: 1280px;
  margin: 0 auto;
  padding: 1.5rem 1rem 6rem;
}

.notification-center-scene__content,
.notification-center-scene__sidebar {
  padding: 1.125rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-3xl);
  background: rgba(255, 255, 255, 0.84);
  box-shadow: var(--ds-shadow-md);
  backdrop-filter: blur(16px);
}

.notification-center-scene__section-head,
.notification-center-scene__card-top,
.notification-center-scene__tab {
  display: flex;
  align-items: center;
}

.notification-center-scene__section-head {
  justify-content: space-between;
  gap: 1rem;
}

.notification-center-scene__eyebrow {
  margin: 0;
  color: var(--ds-color-brand-secondary);
  font-size: 0.75rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.notification-center-scene__section-head h2,
.notification-center-scene__section-head p,
.notification-center-scene__group h3,
.notification-center-scene__card p {
  margin: 0;
}

.notification-center-scene__section-head h2 {
  margin-top: 0.4rem;
}

.notification-center-scene__section-head p {
  margin-top: 0.4rem;
  color: var(--ds-color-text-muted);
}

.notification-center-scene__tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin: 1rem 0 1.25rem;
}

.notification-center-scene__tab {
  gap: 0.5rem;
  padding: 0.625rem 0.95rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: 999px;
  background: color-mix(in srgb, var(--ds-color-bg-muted) 72%, white);
  color: var(--ds-color-text-secondary);
}

.notification-center-scene__tab--active {
  border-color: var(--ds-color-brand-secondary);
  color: var(--ds-color-brand-secondary);
  background: color-mix(in srgb, var(--ds-color-brand-secondary) 8%, white);
}

.notification-center-scene__tab em {
  min-width: 1.25rem;
  padding: 0 0.25rem;
  border-radius: 999px;
  background: var(--ds-color-danger);
  color: var(--ds-color-text-inverse);
  font-style: normal;
  font-size: 0.75rem;
}

.notification-center-scene__loading,
.notification-center-scene__more {
  padding: 1rem 0;
  text-align: center;
  color: var(--ds-color-text-muted);
}

.notification-center-scene__groups {
  display: grid;
  gap: 1.25rem;
}

.notification-center-scene__group {
  display: grid;
  gap: 0.75rem;
}

.notification-center-scene__group h3 {
  color: var(--ds-color-text-muted);
  font-size: 0.875rem;
}

.notification-center-scene__card {
  display: grid;
  gap: 0.5rem;
  width: 100%;
  padding: 1.1rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-2xl);
  background: rgba(255, 255, 255, 0.88);
  text-align: left;
}

.notification-center-scene__card--unread {
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 28%, var(--ds-color-border-default));
  background: color-mix(in srgb, var(--ds-color-brand-primary) 5%, white);
}

.notification-center-scene__card-top {
  justify-content: space-between;
  gap: 1rem;
}

.notification-center-scene__card strong {
  color: var(--ds-color-text-primary);
}

.notification-center-scene__card span,
.notification-center-scene__card p {
  color: var(--ds-color-text-muted);
  font-size: 0.875rem;
}

@media (min-width: 1024px) {
  .notification-center-scene__main {
    grid-template-columns: minmax(0, 1fr) 22rem;
    padding-bottom: 1.5rem;
  }

  .notification-center-scene__sidebar {
    position: sticky;
    top: var(--ds-top-nav-offset);
    align-self: start;
  }
}
</style>
