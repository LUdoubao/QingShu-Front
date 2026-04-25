<template>
  <section class="ds-card" :class="{ 'ds-card--interactive': interactive }">
    <header v-if="$slots.header || title" class="ds-card__header">
      <div>
        <h3 v-if="title" class="ds-card__title">{{ title }}</h3>
        <p v-if="description" class="ds-card__description">{{ description }}</p>
      </div>
      <slot name="header" />
    </header>
    <div class="ds-card__body">
      <slot />
    </div>
    <footer v-if="$slots.footer" class="ds-card__footer">
      <slot name="footer" />
    </footer>
  </section>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string;
    description?: string;
    interactive?: boolean;
  }>(),
  {
    title: "",
    description: "",
    interactive: false
  }
);
</script>

<style scoped>
.ds-card {
  display: grid;
  gap: var(--ds-space-4);
  padding: var(--ds-space-5);
  background: var(--ds-color-bg-surface);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  box-shadow: var(--ds-shadow-sm);
  color: var(--ds-color-text-primary);
  transition:
    transform var(--ds-motion-normal) var(--ds-ease-standard),
    box-shadow var(--ds-motion-normal) var(--ds-ease-standard),
    border-color var(--ds-motion-normal) var(--ds-ease-standard);
}

.ds-card--interactive:hover {
  transform: translateY(-2px);
  box-shadow: var(--ds-shadow-md);
  border-color: var(--ds-color-border-strong);
}

.ds-card:focus-within {
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 30%, var(--ds-color-border-default));
  box-shadow: 0 0 0 4px var(--ds-color-focus-ring);
}

.ds-card__header,
.ds-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-4);
}

.ds-card__title {
  margin: 0;
  font-size: var(--ds-font-size-lg);
  font-weight: var(--ds-font-weight-bold);
  letter-spacing: var(--ds-letter-spacing-tight);
}

.ds-card__description {
  margin: var(--ds-space-1) 0 0;
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
  line-height: var(--ds-line-height-md);
}

.ds-card__body {
  min-width: 0;
}
</style>
