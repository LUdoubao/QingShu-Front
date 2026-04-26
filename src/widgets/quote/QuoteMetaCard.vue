<template>
  <div class="quote-meta-card">
    <div class="quote-meta-card__user">
      <img :src="quote?.userInfo?.avatarUrl || defaultAvatar" alt="用户头像" class="quote-meta-card__avatar" />
      <div class="quote-meta-card__text">
        <div class="quote-meta-card__name-row">
          <div class="quote-meta-card__identity">
            <div class="quote-meta-card__name">{{ quote?.userInfo?.nickname || "匿名用户" }}</div>
            <span v-if="author" class="quote-meta-card__badge">作者</span>
          </div>
        </div>
        <div class="quote-meta-card__meta">
          <span>{{ createdTime }}</span>
          <span class="quote-meta-card__meta-separator">·</span>
          <ViewCountBadge v-if="quote?.id" :content-id="quote.id" :from-list="fromList" :author="author" />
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
    fromList?: boolean;
  }>(),
  {
    quote: null,
    author: false,
    showFollow: false,
    followLoading: false,
    createdTime: "",
    defaultAvatar: "/images/default-avatar.jpg",
    fromList: false
  }
);
</script>

<style scoped>
.quote-meta-card {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.quote-meta-card__user {
  display: flex;
  align-items: flex-start;
  gap: 0.875rem;
  min-width: 0;
}

.quote-meta-card__avatar {
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 999px;
  object-fit: cover;
  box-shadow:
    0 0 0 1px color-mix(in srgb, var(--ds-feed-border) 92%, white),
    0 8px 18px rgba(15, 23, 42, 0.08);
}

.quote-meta-card__text {
  min-width: 0;
  padding-top: 0.125rem;
}

.quote-meta-card__name-row {
  min-width: 0;
}

.quote-meta-card__identity {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  min-width: 0;
  flex-wrap: wrap;
}

.quote-meta-card__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.95rem;
  font-weight: var(--ds-font-weight-semibold);
  color: var(--ds-color-text-primary);
}

.quote-meta-card__badge {
  min-height: 1.25rem;
  padding: 0 0.4rem;
  border-radius: var(--ds-radius-pill);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 8%, white);
  color: var(--ds-color-brand-primary);
  font-size: 0.6875rem;
  font-weight: var(--ds-font-weight-semibold);
  letter-spacing: 0.02em;
}

.quote-meta-card__meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.3rem;
  margin-top: 0.25rem;
  color: var(--ds-color-text-muted);
  font-size: 0.76rem;
}

.quote-meta-card__meta-separator {
  color: color-mix(in srgb, var(--ds-color-text-muted) 70%, white);
}

.quote-meta-card__actions {
  display: flex;
  align-items: flex-start;
  gap: 0.625rem;
  flex-shrink: 0;
}

@media (max-width: 767px) {
  .quote-meta-card__actions {
    padding-top: 0.125rem;
  }
}
</style>
