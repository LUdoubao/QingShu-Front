<template>
  <div class="ds-skeleton" :style="{ height, width }" />
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    width?: string;
    height?: string;
  }>(),
  {
    width: "100%",
    height: "1rem"
  }
);
</script>

<style scoped>
.ds-skeleton {
  border-radius: var(--ds-radius-md);
  background: linear-gradient(90deg, var(--ds-color-bg-muted) 25%, color-mix(in srgb, var(--ds-color-bg-muted) 70%, white) 50%, var(--ds-color-bg-muted) 75%);
  background-size: 200% 100%;
  animation: ds-skeleton-loading 1.4s infinite;
}

@keyframes ds-skeleton-loading {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>
