<template>
  <label class="auth-field">
    <span class="auth-field__label" :class="{ 'auth-field__label--light': tone === 'light' }">{{ label }}</span>
    <div class="auth-field__control">
      <input
        :value="modelValue"
        :type="type"
        :placeholder="placeholder"
        :autocomplete="autocomplete"
        :disabled="disabled"
        :class="tone === 'light' ? 'auth-field__input--light' : 'auth-field__input--dark'"
        @input="handleInput"
      />
      <button v-if="toggleable" type="button" class="auth-field__toggle" @click="$emit('toggle-visibility')">
        {{ type === "password" ? "显示" : "隐藏" }}
      </button>
      <slot name="suffix" />
    </div>
    <span v-if="hint" class="auth-field__hint">{{ hint }}</span>
    <span v-if="error" class="auth-field__error">{{ error }}</span>
  </label>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string;
    modelValue: string;
    type?: string;
    placeholder?: string;
    autocomplete?: string;
    hint?: string;
    error?: string;
    disabled?: boolean;
    toggleable?: boolean;
    tone?: "dark" | "light";
  }>(),
  {
    type: "text",
    placeholder: "",
    autocomplete: "",
    hint: "",
    error: "",
    disabled: false,
    toggleable: false,
    tone: "dark"
  }
);

const emit = defineEmits(["update:modelValue", "toggle-visibility"]);

const handleInput = (event: Event) => {
  emit("update:modelValue", (event.target as HTMLInputElement)?.value || "");
};
</script>

<style scoped>
.auth-field {
  display: grid;
  gap: var(--ds-space-2);
}

.auth-field__label {
  color: var(--ds-color-text-primary);
  font-size: var(--ds-font-size-sm);
  font-weight: var(--ds-font-weight-semibold);
}

.auth-field__label--light {
  color: var(--ds-color-text-primary);
}

.auth-field__control {
  position: relative;
}

.auth-field__control input {
  width: 100%;
  min-height: 2.875rem;
  padding: 0 var(--ds-space-4);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-lg);
  font: inherit;
  transition:
    border-color var(--ds-motion-normal) var(--ds-ease-standard),
    box-shadow var(--ds-motion-normal) var(--ds-ease-standard),
    background-color var(--ds-motion-normal) var(--ds-ease-standard);
}

.auth-field__control input::placeholder {
  color: var(--ds-color-text-muted);
}

.auth-field__control input:focus {
  outline: none;
  border-color: var(--ds-color-brand-primary);
  box-shadow: 0 0 0 4px var(--ds-color-focus-ring);
}

.auth-field__input--dark {
  background: color-mix(in srgb, var(--ds-color-bg-elevated) 96%, white);
  color: var(--ds-color-text-primary);
}

.auth-field__input--light {
  background: var(--ds-color-bg-surface);
  color: var(--ds-color-text-primary);
  border-color: var(--ds-color-border-default);
}

.auth-field__toggle {
  position: absolute;
  top: 50%;
  right: 0.875rem;
  transform: translateY(-50%);
  border: none;
  background: transparent;
  color: var(--ds-color-text-secondary);
  font-size: 0.8125rem;
}

.auth-field__hint,
.auth-field__error {
  font-size: var(--ds-font-size-xs);
}

.auth-field__hint {
  color: var(--ds-color-text-muted);
}

.auth-field__error {
  color: var(--ds-color-danger);
}
</style>
