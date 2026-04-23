<template>
  <div class="ds-empty-state">
    <div class="ds-empty-state__icon">
      <slot name="icon">{{ icon }}</slot>
    </div>
    <h3 class="ds-empty-state__title">{{ title }}</h3>
    <p v-if="description" class="ds-empty-state__description">{{ description }}</p>
    <div v-if="$slots.action" class="ds-empty-state__action">
      <slot name="action" />
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string;
    description?: string;
    icon?: string;
  }>(),
  {
    description: "",
    icon: "○"
  }
);
</script>

<style scoped>
.ds-empty-state {
  display: grid;
  justify-items: center;
  gap: var(--ds-space-3);
  padding: var(--ds-space-8);
  text-align: center;
  border: 1px dashed var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: var(--ds-color-bg-surface);
}

.ds-empty-state__icon {
  display: grid;
  place-items: center;
  width: 3rem;
  height: 3rem;
  border-radius: 999px;
  background: var(--ds-color-bg-muted);
}

.ds-empty-state__title {
  margin: 0;
  font-size: var(--ds-font-size-lg);
  color: var(--ds-color-text-primary);
}

.ds-empty-state__description {
  margin: 0;
  color: var(--ds-color-text-muted);
}
</style>
