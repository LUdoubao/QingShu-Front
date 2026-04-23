<template>
  <label class="ds-select">
    <span v-if="label" class="ds-select__label">{{ label }}</span>
    <select
      class="ds-select__control"
      :class="{ 'ds-select__control--error': error }"
      :disabled="disabled || loading"
      :value="modelValue"
      @change="$emit('update:modelValue', $event.target.value)"
    >
      <slot />
    </select>
    <span v-if="hint" class="ds-select__hint">{{ hint }}</span>
  </label>
</template>

<script setup lang="ts">
defineEmits(["update:modelValue"]);

withDefaults(
  defineProps<{
    modelValue?: string | number;
    label?: string;
    hint?: string;
    loading?: boolean;
    disabled?: boolean;
    error?: boolean;
  }>(),
  {
    modelValue: "",
    label: "",
    hint: "",
    loading: false,
    disabled: false,
    error: false
  }
);
</script>

<style scoped>
.ds-select {
  display: grid;
  gap: var(--ds-space-2);
}

.ds-select__label,
.ds-select__hint {
  font-size: var(--ds-font-size-sm);
  color: var(--ds-color-text-secondary);
}

.ds-select__control {
  min-height: 2.75rem;
  padding: 0 var(--ds-space-4);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-lg);
  background: var(--ds-color-bg-surface);
  color: var(--ds-color-text-primary);
}

.ds-select__control--error {
  border-color: var(--ds-color-danger);
}
</style>
