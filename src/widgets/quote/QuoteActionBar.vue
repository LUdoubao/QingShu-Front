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

    <button class="quote-action-bar__button" type="button" @click="$emit('comment')">
      <i class="iconfont icon-pinglun"></i>
      <span>{{ commentCount }}</span>
    </button>

    <button class="quote-action-bar__button" type="button" @click="$emit('share')">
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
    favoriteLoading?: boolean;
  }>(),
  {
    quote: null,
    commentCount: 0,
    favoriteLoading: false
  }
);
</script>

<style scoped>
.quote-action-bar {
  display: flex;
  align-items: center;
  gap: var(--ds-space-5);
  padding-top: var(--ds-space-3);
  border-top: 1px solid var(--ds-color-border-default);
}

.quote-action-bar__button {
  display: inline-flex;
  align-items: center;
  gap: var(--ds-space-2);
  border: none;
  background: transparent;
  color: var(--ds-color-text-secondary);
  cursor: pointer;
}

.quote-action-bar__button--active {
  color: var(--ds-color-danger);
}
</style>
