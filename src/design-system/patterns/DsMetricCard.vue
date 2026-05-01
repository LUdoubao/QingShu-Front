<template>
  <DsCard class="ds-metric-card">
    <div class="ds-metric-card__head">
      <p class="ds-metric-card__label">{{ label }}</p>
      <slot name="badge" />
    </div>
    <div class="ds-metric-card__value">{{ value }}</div>
    <p v-if="meta" class="ds-metric-card__meta">{{ meta }}</p>
  </DsCard>
</template>

<script setup lang="ts">
import { DsCard } from "../primitives";

withDefaults(
  defineProps<{
    label: string;
    value: string | number;
    meta?: string;
  }>(),
  {
    meta: ""
  }
);
</script>

<style scoped>
.ds-metric-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
}

.ds-metric-card__label {
  margin: 0;
  font-size: var(--ds-font-size-sm);
  color: var(--ds-color-text-muted);
}

.ds-metric-card__value {
  font-size: clamp(1.75rem, 1.5rem + 0.8vw, 2.6rem);
  font-weight: 700;
  line-height: 1.05;
  color: var(--ds-color-text-primary);
}

.ds-metric-card__meta {
  margin: 0;
  font-size: var(--ds-font-size-sm);
  line-height: 1.6;
  color: var(--ds-color-text-secondary);
}
</style>
