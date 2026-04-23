<template>
  <DsCard class="workspace-pagination">
    <p class="workspace-pagination__summary">
      共 {{ total }} 条记录，第 {{ current }} / {{ pages }} 页
    </p>
    <div class="workspace-pagination__actions">
      <DsButton label="上一页" variant="secondary" size="sm" :disabled="current <= 1" @click="$emit('change', current - 1)" />
      <DsButton label="下一页" variant="secondary" size="sm" :disabled="current >= pages" @click="$emit('change', current + 1)" />
    </div>
  </DsCard>
</template>

<script setup lang="ts">
import { DsButton, DsCard } from "@/design-system";

defineProps<{
  current: number;
  pages: number;
  total: number;
}>();

defineEmits<{
  (event: "change", page: number): void;
}>();
</script>

<style scoped>
.workspace-pagination {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
}

.workspace-pagination__summary {
  margin: 0;
  color: var(--ds-color-text-secondary);
}

.workspace-pagination__actions {
  display: flex;
  gap: var(--ds-space-2);
}
</style>
