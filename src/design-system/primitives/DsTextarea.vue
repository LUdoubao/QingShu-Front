<template>
  <label class="ds-textarea">
    <span v-if="label" class="ds-textarea__label">{{ label }}</span>
    <textarea
      class="ds-textarea__control"
      :class="{ 'ds-textarea__control--error': error }"
      :placeholder="placeholder"
      :disabled="disabled || loading"
      :value="modelValue"
      v-bind="$attrs"
      @input="$emit('update:modelValue', $event.target.value)"
    />
    <span v-if="hint" class="ds-textarea__hint">{{ hint }}</span>
  </label>
</template>

<script setup lang="ts">
defineEmits(["update:modelValue"]);

withDefaults(
  defineProps<{
    modelValue?: string;
    label?: string;
    placeholder?: string;
    hint?: string;
    loading?: boolean;
    disabled?: boolean;
    error?: boolean;
  }>(),
  {
    modelValue: "",
    label: "",
    placeholder: "",
    hint: "",
    loading: false,
    disabled: false,
    error: false
  }
);
</script>

<style scoped>
.ds-textarea {
  display: grid;
  gap: var(--ds-space-2);
}

.ds-textarea__label {
  font-size: var(--ds-font-size-sm);
  font-weight: var(--ds-font-weight-semibold);
  color: var(--ds-color-text-primary);
}

.ds-textarea__hint {
  font-size: var(--ds-font-size-sm);
  color: var(--ds-color-text-muted);
}

.ds-textarea__control {
  min-height: 8.5rem;
  width: 100%;
  padding: var(--ds-space-4);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: rgba(255, 255, 255, 0.9);
  color: var(--ds-color-text-primary);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.78);
  resize: vertical;
  transition:
    border-color var(--ds-motion-fast) var(--ds-ease-standard),
    box-shadow var(--ds-motion-fast) var(--ds-ease-standard);
}

.ds-textarea__control:focus-visible {
  outline: none;
  border-color: var(--ds-color-brand-secondary);
  box-shadow: 0 0 0 4px var(--ds-color-focus-ring);
}

.ds-textarea__control--error {
  border-color: var(--ds-color-danger);
}
</style>
