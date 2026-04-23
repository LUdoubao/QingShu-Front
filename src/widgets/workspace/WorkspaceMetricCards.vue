<template>
  <section class="workspace-metric-cards">
    <DsMetricCard v-for="item in items" :key="item.label" :label="item.label" :value="item.value" :meta="item.meta" />
  </section>
</template>

<script setup lang="ts">
import { DsMetricCard } from "@/design-system";

defineProps<{
  items: Array<{
    label: string;
    value: string | number;
    meta?: string;
  }>;
}>();
</script>

<style scoped>
.workspace-metric-cards {
  display: grid;
  gap: var(--ds-space-4);
}

@media (min-width: 640px) {
  .workspace-metric-cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1024px) {
  .workspace-metric-cards {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>
