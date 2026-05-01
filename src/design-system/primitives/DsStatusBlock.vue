<template>
  <div class="ds-status-block" :class="`ds-status-block--${tone}`">
    <div class="ds-status-block__icon">
      <slot name="icon">{{ icon }}</slot>
    </div>
    <div class="ds-status-block__content">
      <h3 class="ds-status-block__title">{{ title }}</h3>
      <p v-if="description" class="ds-status-block__description">{{ description }}</p>
      <div v-if="$slots.action" class="ds-status-block__action">
        <slot name="action" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
type StatusTone = "neutral" | "info" | "success" | "warning" | "danger";

withDefaults(
  defineProps<{
    title: string;
    description?: string;
    icon?: string;
    tone?: StatusTone;
  }>(),
  {
    description: "",
    icon: "!",
    tone: "neutral"
  }
);
</script>

<style scoped>
.ds-status-block {
  display: flex;
  gap: var(--ds-space-4);
  padding: clamp(1.25rem, 2vw, 1.75rem);
  border-radius: var(--ds-radius-2xl);
  border: 1px solid var(--ds-color-border-default);
  background: var(--ds-color-bg-surface);
}

.ds-status-block__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 999px;
  font-weight: 700;
}

.ds-status-block__title {
  margin: 0;
  font-size: clamp(1rem, 0.9rem + 0.3vw, 1.2rem);
  font-weight: 700;
}

.ds-status-block__description {
  margin: var(--ds-space-1) 0 0;
  color: var(--ds-color-text-secondary);
  line-height: var(--ds-line-height-md);
}

.ds-status-block__action {
  margin-top: var(--ds-space-4);
}

.ds-status-block--neutral {
  background: color-mix(in srgb, var(--ds-color-bg-muted) 44%, white);
  color: var(--ds-color-text-primary);
}

.ds-status-block--neutral .ds-status-block__icon {
  background: rgba(255, 255, 255, 0.78);
  color: var(--ds-color-text-secondary);
}

.ds-status-block--info {
  background: color-mix(in srgb, var(--ds-color-brand-secondary) 9%, white);
}

.ds-status-block--info .ds-status-block__icon {
  background: color-mix(in srgb, var(--ds-color-brand-secondary) 16%, white);
  color: var(--ds-color-brand-secondary);
}

.ds-status-block--success {
  background: color-mix(in srgb, var(--ds-color-success) 9%, white);
}

.ds-status-block--success .ds-status-block__icon {
  background: color-mix(in srgb, var(--ds-color-success) 16%, white);
  color: var(--ds-color-success);
}

.ds-status-block--warning {
  background: color-mix(in srgb, var(--ds-color-warning) 10%, white);
}

.ds-status-block--warning .ds-status-block__icon {
  background: color-mix(in srgb, var(--ds-color-warning) 18%, white);
  color: var(--ds-color-warning);
}

.ds-status-block--danger {
  background: color-mix(in srgb, var(--ds-color-danger) 8%, white);
}

.ds-status-block--danger .ds-status-block__icon {
  background: color-mix(in srgb, var(--ds-color-danger) 16%, white);
  color: var(--ds-color-danger);
}
</style>
