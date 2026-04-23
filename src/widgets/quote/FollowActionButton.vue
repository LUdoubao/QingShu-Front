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
  min-height: 2.25rem;
  padding: 0 var(--ds-space-4);
  border: none;
  border-radius: var(--ds-radius-pill);
  background: var(--ds-color-brand-primary);
  color: var(--ds-color-text-inverse);
  font-size: var(--ds-font-size-sm);
  font-weight: 600;
  cursor: pointer;
}

.follow-action-button--active {
  background: var(--ds-color-bg-muted);
  color: var(--ds-color-text-secondary);
}
</style>
