<template>
  <div class="ds-search-field">
    <DsInput
      :model-value="modelValue"
      :label="label"
      :placeholder="placeholder"
      :hint="hint"
      @update:model-value="(value) => emit('update:modelValue', value)"
    >
      <template #suffix>
        <button class="ds-search-field__action" type="button" @click="emit('search', modelValue)">
          {{ actionText }}
        </button>
      </template>
    </DsInput>
  </div>
</template>

<script setup lang="ts">
import { DsInput } from "../primitives";

withDefaults(
  defineProps<{
    modelValue?: string;
    label?: string;
    placeholder?: string;
    hint?: string;
    actionText?: string;
  }>(),
  {
    modelValue: "",
    label: "",
    placeholder: "Search",
    hint: "",
    actionText: "Search"
  }
);

const emit = defineEmits<{
  (event: "update:modelValue", value: string): void;
  (event: "search", value: string): void;
}>();
</script>

<style scoped>
.ds-search-field__action {
  border: 0;
  background: transparent;
  color: var(--ds-color-brand-primary);
  font-size: var(--ds-font-size-sm);
  font-weight: 700;
  cursor: pointer;
}
</style>
