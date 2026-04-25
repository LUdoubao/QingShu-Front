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
  gap: var(--ds-space-2);
  min-height: 2.25rem;
  padding: 0 var(--ds-space-4);
  border: 1px solid transparent;
  border-radius: var(--ds-radius-pill);
  background: var(--ds-color-brand-primary);
  color: var(--ds-color-text-inverse);
  font-size: var(--ds-font-size-sm);
  font-weight: var(--ds-font-weight-semibold);
  cursor: pointer;
  transition:
    background-color var(--ds-motion-fast) var(--ds-ease-standard),
    border-color var(--ds-motion-fast) var(--ds-ease-standard),
    color var(--ds-motion-fast) var(--ds-ease-standard),
    transform var(--ds-motion-fast) var(--ds-ease-standard);
}

.follow-action-button:hover {
  transform: translateY(-1px);
  background: var(--ds-color-brand-primary-hover);
}

.follow-action-button--active {
  border-color: color-mix(in srgb, var(--ds-color-border-default) 88%, white);
  background: color-mix(in srgb, var(--ds-color-bg-muted) 92%, white);
  color: var(--ds-color-text-secondary);
}

.follow-action-button--active:hover {
  background: color-mix(in srgb, var(--ds-color-bg-muted) 78%, white);
}

.follow-action-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}
</style>
