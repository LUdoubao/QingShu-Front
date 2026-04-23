<template>
  <SettingsScene
    modal
    :model-value="modelValue"
    @update:modelValue="$emit('update:modelValue', $event)"
    @close="$emit('update:modelValue', false)"
  />
</template>

<script setup lang="ts">
import SettingsScene from "@/widgets/settings/SettingsScene.vue";

defineProps<{
  modelValue: boolean;
}>();

defineEmits(["update:modelValue"]);
</script>
