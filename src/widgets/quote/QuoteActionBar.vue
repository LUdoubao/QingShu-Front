<template>
  <div class="quote-action-bar">
    <button class="quote-action-bar__button" :class="{ 'quote-action-bar__button--active': quote?.isLiked }" type="button" @click="$emit('like')">
      <i class="iconfont" :class="quote?.isLiked ? 'icon-dianzan1' : 'icon-dianzan'"></i>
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
      <span>Share</span>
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
    favoriteLoading?: boolean;
    showComment?: boolean;
    showShare?: boolean;
  }>(),
  {
    quote: null,
    commentCount: 0,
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
  gap: var(--ds-space-3);
  padding-top: var(--ds-space-3);
  border-top: 1px solid color-mix(in srgb, var(--ds-color-border-default) 88%, white);
}

.quote-action-bar__button {
  display: inline-flex;
  align-items: center;
  gap: var(--ds-space-2);
  min-height: 2.25rem;
  padding: 0 var(--ds-space-3);
  border: 1px solid transparent;
  border-radius: var(--ds-radius-pill);
  background: transparent;
  color: var(--ds-color-text-secondary);
  cursor: pointer;
  transition:
    background-color var(--ds-motion-fast) var(--ds-ease-standard),
    color var(--ds-motion-fast) var(--ds-ease-standard),
    border-color var(--ds-motion-fast) var(--ds-ease-standard);
}

.quote-action-bar__button:hover {
  background: color-mix(in srgb, var(--ds-color-bg-muted) 88%, white);
  border-color: color-mix(in srgb, var(--ds-color-border-default) 84%, white);
}

.quote-action-bar__button--active {
  color: var(--ds-color-danger);
  background: color-mix(in srgb, var(--ds-color-danger) 8%, white);
}
</style>
