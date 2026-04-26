<template>
  <button
    class="favorite-entry-button"
    :class="{
      'favorite-entry-button--active': favorited,
      'favorite-entry-button--loading': loading
    }"
    :disabled="loading"
    type="button"
    @click="$emit('click')"
  >
    <i
      class="iconfont"
      :class="loading ? 'icon-loading favorite-entry-button__spinner' : favorited ? 'icon-shoucang1' : 'icon-shoucang'"
    ></i>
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
  justify-content: center;
  gap: 0.375rem;
  min-height: 2.25rem;
  padding: 0 0.875rem;
  border: 1px solid color-mix(in srgb, var(--ds-color-border-default) 76%, white);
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

.favorite-entry-button:hover {
  transform: translateY(-1px);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 5%, white);
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 14%, var(--ds-color-border-default));
  color: var(--ds-color-text-secondary);
}

.favorite-entry-button--active {
  color: var(--ds-color-brand-secondary);
  border-color: color-mix(in srgb, var(--ds-color-brand-secondary) 20%, var(--ds-color-border-default));
  background: color-mix(in srgb, var(--ds-color-brand-secondary) 8%, white);
}

.favorite-entry-button--loading,
.favorite-entry-button:disabled {
  cursor: not-allowed;
  opacity: 0.7;
  transform: none;
}

.favorite-entry-button__spinner {
  animation: favorite-entry-spin 0.8s linear infinite;
}

@keyframes favorite-entry-spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}
</style>
