<template>
  <DsModal :open="modelValue" title="Change Password" @close="$emit('update:modelValue', false)">
    <PasswordChangeScene show-cancel @cancel="$emit('update:modelValue', false)" />
  </DsModal>
</template>

<script setup lang="ts">
import { DsModal } from "@/design-system";
import PasswordChangeScene from "@/widgets/auth/PasswordChangeScene.vue";

defineProps<{
  modelValue: boolean;
}>();

defineEmits(["update:modelValue"]);
</script>
