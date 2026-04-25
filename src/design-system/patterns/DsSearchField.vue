<template>
  <div class="ds-search-field">
    <DsInput
      :model-value="modelValue"
      :label="label"
      :placeholder="placeholder"
      :hint="hint"
      :class="[`ds-search-field__input--${size}`]"
      @update:model-value="(value) => emit('update:modelValue', value)"
    >
      <template v-if="$slots.leading" #prefix>
        <slot name="leading" />
      </template>
      <template v-else-if="leadingIcon" #prefix>
        <span class="ds-search-field__icon" aria-hidden="true">{{ leadingIcon }}</span>
      </template>

      <template v-if="showSuffix" #suffix>
        <div class="ds-search-field__suffix">
          <button v-if="clearable && modelValue" class="ds-search-field__clear" type="button" @click="handleClear">×</button>
          <slot v-if="$slots.suffix" name="suffix" />
          <button v-else-if="actionText" class="ds-search-field__action" type="button" @click="emit('search', modelValue)">
            {{ actionText }}
          </button>
        </div>
      </template>
    </DsInput>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { DsInput } from "../primitives";

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    label?: string;
    placeholder?: string;
    hint?: string;
    actionText?: string;
    size?: "sm" | "md" | "lg";
    clearable?: boolean;
    leadingIcon?: string;
  }>(),
  {
    modelValue: "",
    label: "",
    placeholder: "Search",
    hint: "",
    actionText: "Search",
    size: "md",
    clearable: false,
    leadingIcon: ""
  }
);

const emit = defineEmits<{
  (event: "update:modelValue", value: string): void;
  (event: "search", value: string): void;
  (event: "clear"): void;
}>();

const slots = defineSlots<{
  leading?: () => any;
  suffix?: () => any;
}>();

const showSuffix = computed(() => Boolean((props.clearable && props.modelValue) || slots.suffix || props.actionText));

const handleClear = () => {
  emit("update:modelValue", "");
  emit("clear");
};
</script>

<style scoped>
.ds-search-field__icon {
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}

.ds-search-field__suffix {
  display: inline-flex;
  align-items: center;
  gap: var(--ds-space-2);
}

.ds-search-field__action {
  border: 0;
  background: transparent;
  color: var(--ds-color-brand-primary);
  font-size: var(--ds-font-size-sm);
  font-weight: 700;
  cursor: pointer;
}

.ds-search-field__clear {
  border: 0;
  background: transparent;
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-lg);
  line-height: 1;
  cursor: pointer;
}

:deep(.ds-search-field__input--sm .ds-input__field) {
  min-height: 2.5rem;
}

:deep(.ds-search-field__input--lg .ds-input__field) {
  min-height: 3rem;
}
</style>
