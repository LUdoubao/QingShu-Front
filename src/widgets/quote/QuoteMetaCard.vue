<template>
  <div class="quote-meta-card">
    <div class="quote-meta-card__user">
      <img :src="quote?.userInfo?.avatarUrl || defaultAvatar" alt="作者头像" class="quote-meta-card__avatar" />
      <div class="quote-meta-card__text">
        <div class="quote-meta-card__name-row">
          <div class="quote-meta-card__name">{{ quote?.userInfo?.nickname || "未知用户" }}</div>
          <span v-if="author" class="quote-meta-card__badge">作者</span>
        </div>
        <div class="quote-meta-card__meta">
          <span>{{ createdTime }}</span>
          <span class="quote-meta-card__meta-separator">·</span>
          <ViewCountBadge v-if="quote?.id" :content-id="quote.id" :from-list="false" :author="author" />
        </div>
      </div>
    </div>

    <div class="quote-meta-card__actions">
      <slot name="report" />
      <FollowActionButton
        :visible="Boolean(showFollow)"
        :following="Boolean(quote?.follow)"
        :loading="followLoading"
        @click="$emit('follow')"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import ViewCountBadge from "./ViewCountBadge.vue";
import FollowActionButton from "./FollowActionButton.vue";

defineEmits(["follow"]);

withDefaults(
  defineProps<{
    quote?: Record<string, any> | null;
    author?: boolean;
    showFollow?: boolean;
    followLoading?: boolean;
    createdTime?: string;
    defaultAvatar?: string;
  }>(),
  {
    quote: null,
    author: false,
    showFollow: false,
    followLoading: false,
    createdTime: "",
    defaultAvatar: "/images/default-avatar.jpg"
  }
);
</script>

<style scoped>
.quote-meta-card {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--ds-space-4);
}

.quote-meta-card__user {
  display: flex;
  align-items: flex-start;
  gap: var(--ds-space-3);
  min-width: 0;
}

.quote-meta-card__avatar {
  width: 3rem;
  height: 3rem;
  border-radius: 999px;
  object-fit: cover;
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--ds-color-bg-app) 72%, white);
}

.quote-meta-card__text {
  min-width: 0;
}

.quote-meta-card__name-row {
  display: flex;
  align-items: center;
  gap: var(--ds-space-2);
}

.quote-meta-card__name {
  font-size: var(--ds-font-size-md);
  font-weight: var(--ds-font-weight-semibold);
  color: var(--ds-color-text-primary);
}

.quote-meta-card__badge {
  min-height: 1.625rem;
  padding: 0 var(--ds-space-2);
  border-radius: var(--ds-radius-pill);
  background: color-mix(in srgb, var(--ds-color-brand-secondary) 12%, white);
  color: var(--ds-color-brand-secondary);
  font-size: var(--ds-font-size-xs);
}

.quote-meta-card__meta {
  display: flex;
  align-items: center;
  gap: var(--ds-space-2);
  margin-top: var(--ds-space-1);
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}

.quote-meta-card__meta-separator {
  color: var(--ds-color-border-strong);
}

.quote-meta-card__actions {
  display: flex;
  align-items: center;
  gap: var(--ds-space-2);
  flex-shrink: 0;
}
</style>
