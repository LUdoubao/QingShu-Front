<template>
  <DsModal :open="open" :title="title" @close="$emit('cancel')">
    <p class="ds-confirm-dialog__description">{{ description }}</p>
    <template #footer>
      <div class="ds-confirm-dialog__footer">
        <DsButton :label="cancelLabel" variant="secondary" @click="$emit('cancel')" />
        <DsButton :label="confirmLabel" :variant="confirmVariant" :busy="busy" @click="$emit('confirm')" />
      </div>
    </template>
  </DsModal>
</template>

<script setup lang="ts">
import { DsButton, DsModal } from "@/design-system/primitives";

withDefaults(
  defineProps<{
    open?: boolean;
    title?: string;
    description?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    confirmVariant?: "primary" | "secondary" | "ghost" | "danger";
    busy?: boolean;
  }>(),
  {
    open: false,
    title: "",
    description: "",
    confirmLabel: "确认",
    cancelLabel: "取消",
    confirmVariant: "danger",
    busy: false
  }
);

defineEmits(["confirm", "cancel"]);
</script>

<style scoped>
.ds-confirm-dialog__description {
  margin: 0;
  color: var(--ds-color-text-secondary);
  line-height: 1.7;
}

.ds-confirm-dialog__footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--ds-space-3);
  width: 100%;
}
</style>
