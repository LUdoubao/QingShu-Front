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
        {{ type === "password" ? "Show" : "Hide" }}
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
  gap: 0.5rem;
}

.auth-field__label {
  color: rgba(226, 232, 240, 0.92);
  font-size: 0.875rem;
  font-weight: 600;
}

.auth-field__label--light {
  color: var(--ds-color-text-primary);
}

.auth-field__control {
  position: relative;
}

.auth-field__control input {
  width: 100%;
  min-height: 3rem;
  padding: 0 0.875rem;
  border: 1px solid rgba(148, 163, 184, 0.28);
  border-radius: 0.875rem;
}

.auth-field__control input::placeholder {
  color: rgba(148, 163, 184, 0.78);
}

.auth-field__control input:focus {
  outline: none;
  border-color: rgba(56, 189, 248, 0.72);
  box-shadow: 0 0 0 4px rgba(56, 189, 248, 0.14);
}

.auth-field__input--dark {
  background: rgba(255, 255, 255, 0.06);
  color: #f8fafc;
}

.auth-field__input--light {
  background: white;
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
  color: rgba(226, 232, 240, 0.78);
  font-size: 0.8125rem;
}

.auth-field__hint,
.auth-field__error {
  font-size: 0.75rem;
}

.auth-field__hint {
  color: rgba(148, 163, 184, 0.88);
}

.auth-field__error {
  color: #fca5a5;
}
</style>
