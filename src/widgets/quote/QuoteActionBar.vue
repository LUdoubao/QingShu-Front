<template>
  <div class="quote-action-bar">
    <button
      class="quote-action-bar__button"
      :class="{
        'quote-action-bar__button--active': quote?.isLiked,
        'quote-action-bar__button--busy': likeLoading
      }"
      :disabled="likeLoading"
      type="button"
      @click="$emit('like')"
    >
      <i class="iconfont" :class="likeLoading ? 'icon-loading quote-action-bar__spinner' : quote?.isLiked ? 'icon-dianzan1' : 'icon-dianzan'"></i>
      <span>{{ quote?.likeCount || 0 }}</span>
    </button>

    <FavoriteEntryButton
      :favorited="quote?.isFavorited"
      :count="quote?.favoriteCount || 0"
      :loading="favoriteLoading"
      @click="$emit('favorite')"
    />

    <button v-if="showComment" class="quote-action-bar__button" type="button" @click="$emit('comment')">
      <i class="iconfont icon-pinglun"></i>
      <span>{{ commentCount }}</span>
    </button>

    <button v-if="showShare" class="quote-action-bar__button" type="button" @click="$emit('share')">
      <i class="iconfont icon-a-xianxingfenxiang"></i>
      <span>分享</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import FavoriteEntryButton from "./FavoriteEntryButton.vue";

defineEmits(["like", "favorite", "comment", "share"]);

withDefaults(
  defineProps<{
    quote?: Record<string, any> | null;
    commentCount?: number | string;
    likeLoading?: boolean;
    favoriteLoading?: boolean;
    showComment?: boolean;
    showShare?: boolean;
  }>(),
  {
    quote: null,
    commentCount: 0,
    likeLoading: false,
    favoriteLoading: false,
    showComment: true,
    showShare: true
  }
);
</script>

<style scoped>
.quote-action-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.625rem;
}

.quote-action-bar__button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  min-height: 2.25rem;
  padding: 0 0.875rem;
  border: 1px solid color-mix(in srgb, var(--ds-color-border-default) 78%, white);
  border-radius: var(--ds-radius-pill);
  background: color-mix(in srgb, var(--ds-color-bg-surface) 96%, white);
  color: var(--ds-color-text-muted);
  font-size: 0.8125rem;
  font-weight: var(--ds-font-weight-medium);
  cursor: pointer;
  transition:
    transform var(--ds-motion-fast) var(--ds-ease-standard),
    background-color var(--ds-motion-fast) var(--ds-ease-standard),
    color var(--ds-motion-fast) var(--ds-ease-standard),
    border-color var(--ds-motion-fast) var(--ds-ease-standard);
}

.quote-action-bar__button:hover {
  transform: translateY(-1px);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 5%, white);
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 14%, var(--ds-color-border-default));
  color: var(--ds-color-text-secondary);
}

.quote-action-bar__button--active {
  color: var(--ds-color-brand-primary);
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 18%, var(--ds-color-border-default));
  background: color-mix(in srgb, var(--ds-color-brand-primary) 8%, white);
}

.quote-action-bar__button--busy,
.quote-action-bar__button:disabled {
  cursor: not-allowed;
  opacity: 0.7;
  transform: none;
}

.quote-action-bar__spinner {
  animation: quote-action-bar-spin 0.8s linear infinite;
}

@keyframes quote-action-bar-spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}
</style>
