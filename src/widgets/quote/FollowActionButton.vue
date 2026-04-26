<template>
  <button
    v-if="visible"
    class="follow-action-button"
    :class="{ 'follow-action-button--active': following }"
    :disabled="loading"
    type="button"
    @click="$emit('click')"
  >
    <span v-if="loading">处理中...</span>
    <span v-else>{{ following ? activeLabel : idleLabel }}</span>
  </button>
</template>

<script setup lang="ts">
defineEmits(["click"]);

withDefaults(
  defineProps<{
    visible?: boolean;
    following?: boolean;
    loading?: boolean;
    idleLabel?: string;
    activeLabel?: string;
  }>(),
  {
    visible: true,
    following: false,
    loading: false,
    idleLabel: "关注",
    activeLabel: "已关注"
  }
);
</script>

<style scoped>
.follow-action-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  min-height: 2.125rem;
  padding: 0 0.875rem;
  border: 1px solid color-mix(in srgb, var(--ds-color-brand-primary) 20%, white);
  border-radius: var(--ds-radius-pill);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 8%, white);
  color: var(--ds-color-brand-primary);
  font-size: 0.8125rem;
  font-weight: var(--ds-font-weight-semibold);
  cursor: pointer;
  transition:
    transform var(--ds-motion-fast) var(--ds-ease-standard),
    background-color var(--ds-motion-fast) var(--ds-ease-standard),
    border-color var(--ds-motion-fast) var(--ds-ease-standard),
    color var(--ds-motion-fast) var(--ds-ease-standard);
}

.follow-action-button:hover {
  transform: translateY(-1px);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 12%, white);
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 30%, white);
}

.follow-action-button--active {
  border-color: color-mix(in srgb, var(--ds-color-border-default) 92%, white);
  background: color-mix(in srgb, var(--ds-color-bg-surface) 98%, white);
  color: var(--ds-color-text-muted);
}

.follow-action-button--active:hover {
  background: color-mix(in srgb, var(--ds-color-bg-muted) 48%, white);
}

.follow-action-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
}
</style>
