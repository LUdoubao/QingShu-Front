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
    icon: "◌"
  }
);
</script>

<style scoped>
.ds-empty-state {
  display: grid;
  justify-items: center;
  gap: var(--ds-space-3);
  padding: clamp(2rem, 4vw, 3rem);
  text-align: center;
  border: 1px dashed color-mix(in srgb, var(--ds-color-border-default) 88%, white);
  border-radius: var(--ds-radius-2xl);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(247, 249, 253, 0.96) 100%);
}

.ds-empty-state__icon {
  display: grid;
  place-items: center;
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--ds-color-brand-secondary) 12%, white);
  color: var(--ds-color-brand-secondary);
  font-size: 1.25rem;
  font-weight: 700;
}

.ds-empty-state__title {
  margin: 0;
  font-size: clamp(1rem, 0.9rem + 0.3vw, 1.2rem);
  color: var(--ds-color-text-primary);
}

.ds-empty-state__description {
  margin: 0;
  max-width: 32rem;
  color: var(--ds-color-text-muted);
  line-height: var(--ds-line-height-lg);
}
</style>
