<template>
  <AppTopNav v-bind="$attrs" :visible="visible" />
</template>

<script setup lang="ts">
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";

withDefaults(
  defineProps<{
    visible?: boolean;
  }>(),
  {
    visible: true
  }
);
</script>
