<template>
  <section
    class="ds-card"
    :class="[
      `ds-card--${variant}`,
      `ds-card--${density}`,
      { 'ds-card--interactive': interactive }
    ]"
  >
    <header v-if="$slots.header || title" class="ds-card__header">
      <div class="ds-card__header-copy">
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
    variant?: "content" | "workspace";
    density?: "comfortable" | "compact";
  }>(),
  {
    title: "",
    description: "",
    interactive: false,
    variant: "content",
    density: "comfortable"
  }
);
</script>

<style scoped>
.ds-card {
  display: grid;
  gap: var(--ds-space-4);
  color: var(--ds-color-text-primary);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-2xl);
  background: var(--ds-color-bg-surface);
  box-shadow: var(--ds-shadow-sm);
  backdrop-filter: blur(18px) saturate(140%);
  transition:
    transform var(--ds-motion-normal) var(--ds-ease-standard),
    box-shadow var(--ds-motion-normal) var(--ds-ease-standard),
    border-color var(--ds-motion-normal) var(--ds-ease-standard),
    background-color var(--ds-motion-normal) var(--ds-ease-standard);
}

.ds-card--content {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(248, 250, 255, 0.94) 100%);
}

.ds-card--workspace {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(245, 248, 253, 0.96) 100%);
}

.ds-card--comfortable {
  padding: var(--ds-space-6);
}

.ds-card--compact {
  gap: var(--ds-space-3);
  padding: var(--ds-space-5);
}

.ds-card--interactive {
  cursor: pointer;
}

.ds-card--interactive:hover {
  transform: translateY(-3px);
  border-color: var(--ds-color-border-strong);
  box-shadow: var(--ds-shadow-md);
}

.ds-card:focus-within {
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 22%, var(--ds-color-border-default));
  box-shadow: 0 0 0 4px var(--ds-color-focus-ring), var(--ds-shadow-sm);
}

.ds-card__header,
.ds-card__footer {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--ds-space-4);
}

.ds-card--compact .ds-card__header,
.ds-card--compact .ds-card__footer {
  gap: var(--ds-space-3);
}

.ds-card__header-copy,
.ds-card__body {
  min-width: 0;
}

.ds-card__title {
  margin: 0;
  font-size: clamp(1rem, 0.9rem + 0.3vw, 1.25rem);
  font-weight: var(--ds-font-weight-semibold);
  letter-spacing: var(--ds-letter-spacing-tight);
}

.ds-card__description {
  margin: var(--ds-space-1) 0 0;
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
  line-height: var(--ds-line-height-md);
}
</style>
