<template>
  <span class="ds-tag" :class="[`ds-tag--${tone}`, `ds-tag--${size}`]">
    <slot>{{ label }}</slot>
  </span>
</template>

<script setup lang="ts">
type TagTone = "neutral" | "brand" | "info" | "success" | "warning" | "danger";
type TagSize = "sm" | "md";

withDefaults(
  defineProps<{
    label?: string;
    tone?: TagTone;
    size?: TagSize;
  }>(),
  {
    label: "",
    tone: "neutral",
    size: "md"
  }
);
</script>

<style scoped>
.ds-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--ds-radius-pill);
  padding: 0 var(--ds-space-3);
  font-weight: var(--ds-font-weight-semibold);
  letter-spacing: var(--ds-letter-spacing-base);
  border: 1px solid transparent;
}

.ds-tag--sm {
  min-height: 1.625rem;
  font-size: var(--ds-font-size-xs);
}

.ds-tag--md {
  min-height: 2rem;
  font-size: var(--ds-font-size-sm);
}

.ds-tag--neutral {
  background: color-mix(in srgb, var(--ds-color-bg-muted) 70%, white);
  border-color: color-mix(in srgb, var(--ds-color-border-default) 72%, white);
  color: var(--ds-color-text-secondary);
}

.ds-tag--brand {
  background: color-mix(in srgb, var(--ds-color-brand-primary) 12%, white);
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 18%, white);
  color: var(--ds-color-brand-primary);
}

.ds-tag--info {
  background: color-mix(in srgb, var(--ds-color-brand-secondary) 12%, white);
  border-color: color-mix(in srgb, var(--ds-color-brand-secondary) 18%, white);
  color: var(--ds-color-brand-secondary);
}

.ds-tag--success {
  background: color-mix(in srgb, var(--ds-color-success) 12%, white);
  border-color: color-mix(in srgb, var(--ds-color-success) 18%, white);
  color: var(--ds-color-success);
}

.ds-tag--warning {
  background: color-mix(in srgb, var(--ds-color-warning) 12%, white);
  border-color: color-mix(in srgb, var(--ds-color-warning) 18%, white);
  color: var(--ds-color-warning);
}

.ds-tag--danger {
  background: color-mix(in srgb, var(--ds-color-danger) 12%, white);
  border-color: color-mix(in srgb, var(--ds-color-danger) 18%, white);
  color: var(--ds-color-danger);
}
</style>
