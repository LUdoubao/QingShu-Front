<template>
  <label class="ds-input" :class="{ 'ds-input--invalid': invalid }">
    <span v-if="label" class="ds-input__label">{{ label }}</span>
    <span class="ds-input__field">
      <slot name="prefix" />
      <input
        :id="id"
        :value="modelValue"
        :type="type"
        :placeholder="placeholder"
        :autocomplete="autocomplete"
        :disabled="disabled"
        @input="onInput"
      >
      <slot name="suffix" />
    </span>
    <span v-if="hint" class="ds-input__hint">{{ hint }}</span>
    <span v-if="errorText" class="ds-input__error">{{ errorText }}</span>
  </label>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    id?: string;
    modelValue?: string;
    type?: string;
    label?: string;
    placeholder?: string;
    autocomplete?: string;
    hint?: string;
    errorText?: string;
    invalid?: boolean;
    disabled?: boolean;
  }>(),
  {
    id: "",
    modelValue: "",
    type: "text",
    label: "",
    placeholder: "",
    autocomplete: "",
    hint: "",
    errorText: "",
    invalid: false,
    disabled: false
  }
);

const emit = defineEmits<{
  (event: "update:modelValue", value: string): void;
}>();

function onInput(event: Event) {
  const target = event.target as HTMLInputElement;
  emit("update:modelValue", target.value);
}
</script>

<style scoped>
.ds-input {
  display: grid;
  gap: var(--ds-space-2);
  font-family: var(--ds-font-family-body);
}

.ds-input__label {
  font-size: var(--ds-font-size-sm);
  font-weight: var(--ds-font-weight-semibold);
  color: var(--ds-color-text-primary);
}

.ds-input__field {
  display: flex;
  align-items: center;
  gap: var(--ds-space-2);
  min-height: 3rem;
  padding: 0 var(--ds-space-4);
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.78);
  transition:
    border-color var(--ds-motion-normal) var(--ds-ease-standard),
    box-shadow var(--ds-motion-normal) var(--ds-ease-standard),
    background-color var(--ds-motion-normal) var(--ds-ease-standard);
}

.ds-input__field:hover {
  border-color: color-mix(in srgb, var(--ds-color-border-strong) 70%, var(--ds-color-border-default));
}

.ds-input__field:focus-within {
  border-color: var(--ds-color-brand-secondary);
  background: #ffffff;
  box-shadow: 0 0 0 4px var(--ds-color-focus-ring);
}

.ds-input__field input {
  width: 100%;
  border: 0;
  background: transparent;
  color: var(--ds-color-text-primary);
  font-size: var(--ds-font-size-md);
  outline: none;
}

.ds-input__field input::placeholder {
  color: var(--ds-color-text-muted);
}

.ds-input__field input:disabled {
  cursor: not-allowed;
}

.ds-input__hint,
.ds-input__error {
  font-size: var(--ds-font-size-sm);
}

.ds-input__hint {
  color: var(--ds-color-text-muted);
}

.ds-input__error {
  color: var(--ds-color-danger);
}

.ds-input--invalid .ds-input__field {
  border-color: var(--ds-color-danger);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--ds-color-danger) 12%, transparent);
}

.ds-input:has(input:disabled) .ds-input__field {
  background: var(--ds-color-bg-muted);
  color: var(--ds-color-text-muted);
}
</style>
