<template>
  <DsModal :open="open" :title="title" @close="$emit('close')">
    <p class="workspace-confirm-modal__description">{{ description }}</p>
    <template #footer>
      <div class="workspace-confirm-modal__footer">
        <DsButton label="取消" variant="secondary" @click="$emit('close')" />
        <DsButton :label="confirmLabel" :variant="confirmVariant" :busy="busy" @click="$emit('confirm')" />
      </div>
    </template>
  </DsModal>
</template>

<script setup lang="ts">
import { DsButton, DsModal } from "@/design-system";

withDefaults(
  defineProps<{
    open?: boolean;
    title: string;
    description: string;
    confirmLabel?: string;
    confirmVariant?: "primary" | "secondary" | "ghost" | "danger";
    busy?: boolean;
  }>(),
  {
    open: false,
    confirmLabel: "确认",
    confirmVariant: "primary",
    busy: false
  }
);

defineEmits(["close", "confirm"]);
</script>

<style scoped>
.workspace-confirm-modal__description {
  margin: 0;
  color: var(--ds-color-text-secondary);
  line-height: var(--ds-line-height-lg);
}

.workspace-confirm-modal__footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--ds-space-3);
  width: 100%;
}
</style>
