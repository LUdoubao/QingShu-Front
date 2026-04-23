<template>
  <teleport to="body">
    <div v-if="open" class="workspace-filter-drawer">
      <button class="workspace-filter-drawer__overlay" type="button" aria-label="关闭筛选抽屉" @click="$emit('close')" />
      <aside class="workspace-filter-drawer__panel">
        <header class="workspace-filter-drawer__header">
          <h3>{{ title }}</h3>
          <button type="button" @click="$emit('close')">×</button>
        </header>
        <div class="workspace-filter-drawer__body">
          <slot />
        </div>
      </aside>
    </div>
  </teleport>
</template>

<script setup lang="ts">
defineProps<{
  open?: boolean;
  title?: string;
}>();

defineEmits(["close"]);
</script>

<style scoped>
.workspace-filter-drawer {
  position: fixed;
  inset: 0;
  z-index: 1200;
}

.workspace-filter-drawer__overlay {
  position: absolute;
  inset: 0;
  border: none;
  background: rgba(15, 23, 42, 0.48);
}

.workspace-filter-drawer__panel {
  position: absolute;
  top: 0;
  right: 0;
  width: min(88vw, 22rem);
  height: 100%;
  display: grid;
  grid-template-rows: auto 1fr;
  background: var(--ds-color-bg-surface);
  box-shadow: var(--ds-shadow-lg);
}

.workspace-filter-drawer__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
  padding: var(--ds-space-4) var(--ds-space-5);
  border-bottom: 1px solid var(--ds-color-border-default);
}

.workspace-filter-drawer__header h3 {
  margin: 0;
  font-size: var(--ds-font-size-lg);
}

.workspace-filter-drawer__header button {
  border: none;
  background: transparent;
  color: var(--ds-color-text-secondary);
  font-size: 1.5rem;
  cursor: pointer;
}

.workspace-filter-drawer__body {
  overflow: auto;
  padding: var(--ds-space-4);
}
</style>
