<template>
  <component
    :is="tagName"
    class="ds-button"
    :class="[
      `ds-button--${variant}`,
      `ds-button--${size}`,
      { 'ds-button--block': block, 'ds-button--busy': busy }
    ]"
    :disabled="isDisabled"
    :aria-busy="busy ? 'true' : undefined"
    v-bind="linkAttrs"
  >
    <span class="ds-button__content">
      <span v-if="busy" class="ds-button__spinner" aria-hidden="true"></span>
      <slot name="prefix" />
      <span class="ds-button__label">{{ label }}</span>
      <slot />
      <slot name="suffix" />
    </span>
  </component>
</template>

<script setup lang="ts">
import { computed } from "vue";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

const props = withDefaults(
  defineProps<{
    label?: string;
    variant?: ButtonVariant;
    size?: ButtonSize;
    block?: boolean;
    disabled?: boolean;
    busy?: boolean;
    href?: string;
  }>(),
  {
    label: "",
    variant: "primary",
    size: "md",
    block: false,
    disabled: false,
    busy: false,
    href: ""
  }
);

const tagName = computed(() => (props.href ? "a" : "button"));
const isDisabled = computed(() => props.disabled || props.busy);
const linkAttrs = computed(() => (props.href ? { href: props.href } : { type: "button" }));
</script>

<style scoped>
.ds-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--ds-space-2);
  border-radius: var(--ds-radius-pill);
  border: 1px solid transparent;
  font-family: var(--ds-font-family-body);
  font-weight: var(--ds-font-weight-semibold);
  letter-spacing: var(--ds-letter-spacing-base);
  cursor: pointer;
  transition:
    background-color var(--ds-motion-normal) var(--ds-ease-standard),
    color var(--ds-motion-normal) var(--ds-ease-standard),
    border-color var(--ds-motion-normal) var(--ds-ease-standard),
    transform var(--ds-motion-fast) var(--ds-ease-standard),
    box-shadow var(--ds-motion-fast) var(--ds-ease-standard);
}

.ds-button:hover {
  transform: translateY(-1px);
}

.ds-button:active {
  transform: translateY(0);
}

.ds-button:focus-visible {
  outline: none;
  box-shadow: 0 0 0 4px var(--ds-color-focus-ring);
}

.ds-button--sm {
  min-height: 2.25rem;
  padding: 0 0.95rem;
  font-size: var(--ds-font-size-sm);
}

.ds-button--md {
  min-height: 2.75rem;
  padding: 0 1.15rem;
  font-size: var(--ds-font-size-md);
}

.ds-button--lg {
  min-height: 3.25rem;
  padding: 0 1.35rem;
  font-size: var(--ds-font-size-md);
}

.ds-button--block {
  width: 100%;
}

.ds-button--primary {
  background: linear-gradient(135deg, var(--ds-color-brand-primary) 0%, #ff6b6b 100%);
  color: var(--ds-color-text-inverse);
  box-shadow: 0 14px 32px color-mix(in srgb, var(--ds-color-brand-primary) 24%, transparent);
}

.ds-button--primary:hover {
  background: linear-gradient(135deg, var(--ds-color-brand-primary-hover) 0%, #ef5b5b 100%);
}

.ds-button--secondary {
  background: rgba(255, 255, 255, 0.84);
  border-color: var(--ds-color-border-default);
  color: var(--ds-color-text-primary);
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
}

.ds-button--secondary:hover {
  border-color: var(--ds-color-border-strong);
  background: color-mix(in srgb, var(--ds-color-bg-muted) 72%, white);
}

.ds-button--ghost {
  background: transparent;
  color: var(--ds-color-brand-secondary);
  border-color: color-mix(in srgb, var(--ds-color-brand-secondary) 16%, transparent);
}

.ds-button--ghost:hover {
  background: color-mix(in srgb, var(--ds-color-brand-secondary) 8%, white);
}

.ds-button--danger {
  background: linear-gradient(135deg, var(--ds-color-danger) 0%, #ef6666 100%);
  color: var(--ds-color-text-inverse);
  box-shadow: 0 12px 28px color-mix(in srgb, var(--ds-color-danger) 22%, transparent);
}

.ds-button--danger:hover {
  filter: brightness(0.96);
}

.ds-button:disabled,
.ds-button--busy {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.ds-button__content {
  display: inline-flex;
  align-items: center;
  gap: var(--ds-space-2);
}

.ds-button__label {
  white-space: nowrap;
}

.ds-button__spinner {
  width: 0.875rem;
  height: 0.875rem;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 999px;
  animation: ds-button-spin 0.7s linear infinite;
}

@keyframes ds-button-spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}
</style>
