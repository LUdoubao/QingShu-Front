<template>
  <div class="notification-detail-scene">
    <AppTopNav />

    <main class="notification-detail-scene__main">
      <div class="notification-detail-scene__header">
        <button type="button" class="notification-detail-scene__back" @click="router.back()">
          <i class="iconfont icon-fanhui1"></i>
          <span>返回</span>
        </button>

        <div class="notification-detail-scene__actions">
          <DsButton
            v-if="state.canOpenTarget.value"
            :label="state.detail.value?.primaryTargetLabel || '打开关联内容'"
            size="sm"
            @click="state.openPrimaryTarget"
          />
          <DsButton
            label="删除"
            variant="danger"
            size="sm"
            :busy="state.deleting.value"
            @click="state.removeNotification"
          />
        </div>
      </div>

      <div v-if="state.loading.value" class="notification-detail-scene__state">正在加载详情...</div>
      <DsEmptyState
        v-else-if="state.error.value"
        title="通知不可用"
        :description="state.error.value"
      >
        <template #action>
          <DsButton label="重试" @click="state.loadDetail" />
        </template>
      </DsEmptyState>

      <section v-else-if="state.detail.value" class="notification-detail-scene__card">
        <header class="notification-detail-scene__card-head">
          <div>
            <p class="notification-detail-scene__eyebrow">{{ state.detail.value.subtitle }}</p>
            <h1>{{ state.detail.value.title }}</h1>
            <p class="notification-detail-scene__time">{{ formatTime(state.detail.value.createdTime) }}</p>
          </div>
          <span
            class="notification-detail-scene__status"
            :class="{
              'notification-detail-scene__status--audit': state.isAuditNotification.value,
              'notification-detail-scene__status--read': state.detail.value.status === 'READ'
            }"
          >
            {{ state.detail.value.status }}
          </span>
        </header>

        <section class="notification-detail-scene__summary">
          <h2>摘要</h2>
          <p>{{ state.detail.value.summary }}</p>
          <p v-if="state.detail.value.description">{{ state.detail.value.description }}</p>
        </section>

        <section
          v-if="state.detail.value.content.quoteContent || state.detail.value.content.content"
          class="notification-detail-scene__quote"
        >
          <h2>内容</h2>
          <blockquote>
            {{ state.detail.value.content.quoteContent || state.detail.value.content.content }}
          </blockquote>
        </section>

        <section class="notification-detail-scene__fields">
          <h2>详情</h2>
          <div class="notification-detail-scene__field-grid">
            <article
              v-for="field in state.detail.value.fields"
              :key="`${field.label}-${field.value}`"
              class="notification-detail-scene__field"
            >
              <span>{{ field.label }}</span>
              <strong>{{ field.value }}</strong>
            </article>
          </div>
        </section>
      </section>
    </main>

    <AppBottomNav />
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import { DsButton, DsEmptyState } from "@/design-system";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import AppBottomNav from "@/widgets/navigation/AppBottomNav.vue";
import { useNotificationDetailState } from "@/features/notification-detail/useNotificationDetailState";

const props = defineProps<{
  notificationId: string | number;
}>();

const router = useRouter();
const state = useNotificationDetailState(computed(() => props.notificationId));

const formatTime = (value?: string) => {
  if (!value) return "未知时间";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "未知时间";
  return date.toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
};
</script>

<style scoped>
.notification-detail-scene {
  min-height: 100vh;
  background:
    radial-gradient(circle at top left, rgba(47, 103, 246, 0.08), transparent 24rem),
    var(--ds-color-bg-app);
}

.notification-detail-scene__main {
  max-width: 64rem;
  margin: 0 auto;
  padding: 1.75rem 1rem 6rem;
}

.notification-detail-scene__header,
.notification-detail-scene__actions,
.notification-detail-scene__card-head {
  display: flex;
  align-items: center;
}

.notification-detail-scene__header {
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.notification-detail-scene__back {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  border: none;
  background: transparent;
  color: var(--ds-color-text-secondary);
}

.notification-detail-scene__actions {
  gap: 0.75rem;
}

.notification-detail-scene__state {
  padding: 4rem 0;
  text-align: center;
  color: var(--ds-color-text-muted);
}

.notification-detail-scene__card {
  display: grid;
  gap: 1.5rem;
  padding: clamp(1.5rem, 2vw, 2rem);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-3xl);
  background: rgba(255, 255, 255, 0.84);
  box-shadow: var(--ds-shadow-md);
  backdrop-filter: blur(16px);
}

.notification-detail-scene__card-head {
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.notification-detail-scene__eyebrow,
.notification-detail-scene__time,
.notification-detail-scene__field span {
  margin: 0;
  color: var(--ds-color-text-muted);
}

.notification-detail-scene__eyebrow {
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.notification-detail-scene__card-head h1,
.notification-detail-scene__summary h2,
.notification-detail-scene__quote h2,
.notification-detail-scene__fields h2 {
  margin: 0;
}

.notification-detail-scene__card-head h1 {
  margin-top: 0.375rem;
  color: var(--ds-color-text-primary);
  font-size: 1.75rem;
}

.notification-detail-scene__time {
  margin-top: 0.5rem;
  font-size: 0.875rem;
}

.notification-detail-scene__status {
  padding: 0.5rem 0.75rem;
  border-radius: 999px;
  background: var(--ds-color-bg-muted);
  color: var(--ds-color-text-secondary);
  font-size: 0.75rem;
  text-transform: uppercase;
}

.notification-detail-scene__status--read {
  color: var(--ds-color-brand-secondary);
}

.notification-detail-scene__status--audit {
  background: color-mix(in srgb, var(--ds-color-danger) 12%, white);
  color: var(--ds-color-danger);
}

.notification-detail-scene__summary,
.notification-detail-scene__quote,
.notification-detail-scene__fields {
  display: grid;
  gap: 0.75rem;
}

.notification-detail-scene__summary p {
  margin: 0;
  line-height: 1.7;
  color: var(--ds-color-text-secondary);
}

.notification-detail-scene__quote blockquote {
  margin: 0;
  padding: 1.125rem 1.25rem;
  border-left: 4px solid var(--ds-color-brand-secondary);
  border-radius: var(--ds-radius-xl);
  background: var(--ds-color-bg-muted);
  color: var(--ds-color-text-primary);
  line-height: 1.7;
}

.notification-detail-scene__field-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 0.75rem;
}

.notification-detail-scene__field {
  display: grid;
  gap: 0.5rem;
  padding: 1rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: color-mix(in srgb, var(--ds-color-bg-muted) 72%, white);
}

.notification-detail-scene__field strong {
  color: var(--ds-color-text-primary);
  word-break: break-word;
}
</style>
