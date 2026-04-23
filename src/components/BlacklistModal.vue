<template>
  <BlacklistScene
    modal
    :model-value="modelValue"
    @update:modelValue="$emit('update:modelValue', $event)"
    @close="$emit('update:modelValue', false)"
  />
</template>

<script setup lang="ts">
import BlacklistScene from "@/widgets/settings/BlacklistScene.vue";

defineProps<{
  modelValue: boolean;
}>();

defineEmits(["update:modelValue"]);
</script>
