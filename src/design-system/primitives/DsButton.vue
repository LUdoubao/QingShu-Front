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
    v-bind="linkAttrs"
  >
    <span class="ds-button__content">
      <slot name="prefix" />
      <span>{{ label }}</span>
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
  font-weight: 600;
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

.ds-button:focus-visible {
  outline: none;
  box-shadow: 0 0 0 4px var(--ds-color-focus-ring);
}

.ds-button--sm {
  min-height: 2rem;
  padding: 0 var(--ds-space-3);
  font-size: var(--ds-font-size-sm);
}

.ds-button--md {
  min-height: 2.5rem;
  padding: 0 var(--ds-space-4);
  font-size: var(--ds-font-size-md);
}

.ds-button--lg {
  min-height: 3rem;
  padding: 0 var(--ds-space-5);
  font-size: var(--ds-font-size-md);
}

.ds-button--block {
  width: 100%;
}

.ds-button--primary {
  background: var(--ds-color-brand-primary);
  color: var(--ds-color-text-inverse);
}

.ds-button--primary:hover {
  background: var(--ds-color-brand-primary-hover);
}

.ds-button--secondary {
  background: var(--ds-color-bg-surface);
  border-color: var(--ds-color-border-default);
  color: var(--ds-color-text-primary);
}

.ds-button--secondary:hover {
  border-color: var(--ds-color-border-strong);
  background: var(--ds-color-bg-muted);
}

.ds-button--ghost {
  background: transparent;
  color: var(--ds-color-brand-primary);
}

.ds-button--ghost:hover {
  background: var(--ds-color-bg-muted);
}

.ds-button--danger {
  background: var(--ds-color-danger);
  color: var(--ds-color-text-inverse);
}

.ds-button--danger:hover {
  filter: brightness(0.95);
}

.ds-button:disabled,
.ds-button--busy {
  opacity: 0.56;
  cursor: not-allowed;
  transform: none;
}

.ds-button__content {
  display: inline-flex;
  align-items: center;
  gap: var(--ds-space-2);
}
</style>
