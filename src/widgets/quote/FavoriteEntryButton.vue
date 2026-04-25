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

.favorite-entry-button:hover {
  background: color-mix(in srgb, var(--ds-color-bg-muted) 88%, white);
  border-color: color-mix(in srgb, var(--ds-color-border-default) 84%, white);
}

.favorite-entry-button--active {
  color: var(--ds-color-brand-secondary);
  background: color-mix(in srgb, var(--ds-color-brand-secondary) 8%, white);
}
</style>
