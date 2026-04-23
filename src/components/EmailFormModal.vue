<template>
  <DsModal :open="modelValue" title="Update Email" @close="$emit('update:modelValue', false)">
    <EmailUpdateScene show-cancel @success="$emit('update:modelValue', false)" @cancel="$emit('update:modelValue', false)" />
  </DsModal>
</template>

<script setup lang="ts">
import { DsModal } from "@/design-system";
import EmailUpdateScene from "@/widgets/auth/EmailUpdateScene.vue";

defineProps<{
  modelValue: boolean;
}>();

defineEmits(["update:modelValue"]);
</script>
