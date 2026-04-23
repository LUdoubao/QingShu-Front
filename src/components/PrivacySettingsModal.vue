<template>
  <PrivacySettingsScene
    modal
    :model-value="modelValue"
    @update:modelValue="$emit('update:modelValue', $event)"
    @close="$emit('update:modelValue', false)"
  />
</template>

<script setup lang="ts">
import PrivacySettingsScene from "@/widgets/settings/PrivacySettingsScene.vue";

defineProps<{
  modelValue: boolean;
}>();

defineEmits(["update:modelValue"]);
</script>
