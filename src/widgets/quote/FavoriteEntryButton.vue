<template>
  <button
    class="favorite-entry-button"
    :class="{ 'favorite-entry-button--active': favorited }"
    :disabled="loading"
    type="button"
    @click="$emit('click')"
  >
    <i class="iconfont" :class="favorited ? 'icon-shoucang1' : 'icon-shoucang'"></i>
    <span>{{ count }}</span>
  </button>
</template>

<script setup lang="ts">
defineEmits(["click"]);

withDefaults(
  defineProps<{
    favorited?: boolean;
    count?: number | string;
    loading?: boolean;
  }>(),
  {
    favorited: false,
    count: 0,
    loading: false
  }
);
</script>

<style scoped>
.favorite-entry-button {
  display: inline-flex;
  align-items: center;
  gap: var(--ds-space-2);
  border: none;
  background: transparent;
  color: var(--ds-color-text-secondary);
  cursor: pointer;
}

.favorite-entry-button--active {
  color: var(--ds-color-brand-secondary);
}
</style>
