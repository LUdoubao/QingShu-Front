<template>
  <teleport to="body">
    <div v-if="open" class="ds-modal">
      <div class="ds-modal__overlay" @click="$emit('close')" />
      <div class="ds-modal__panel">
        <header class="ds-modal__header">
          <h3 class="ds-modal__title">{{ title }}</h3>
          <button class="ds-modal__close" type="button" @click="$emit('close')">×</button>
        </header>
        <div class="ds-modal__body">
          <slot />
        </div>
        <footer v-if="$slots.footer" class="ds-modal__footer">
          <slot name="footer" />
        </footer>
      </div>
    </div>
  </teleport>
</template>

<script setup lang="ts">
defineEmits(["close"]);

withDefaults(
  defineProps<{
    open?: boolean;
    title?: string;
  }>(),
  {
    open: false,
    title: ""
  }
);
</script>

<style scoped>
.ds-modal {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  place-items: center;
  padding: var(--ds-space-4);
}

.ds-modal__overlay {
  position: absolute;
  inset: 0;
  background: var(--ds-color-bg-overlay);
}

.ds-modal__panel {
  position: relative;
  z-index: 1;
  width: min(100%, 36rem);
  border-radius: var(--ds-radius-xl);
  background: var(--ds-color-bg-surface);
  box-shadow: var(--ds-shadow-lg);
  overflow: hidden;
}

.ds-modal__header,
.ds-modal__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-4);
  padding: var(--ds-space-4) var(--ds-space-5);
  border-bottom: 1px solid var(--ds-color-border-default);
}

.ds-modal__footer {
  border-bottom: none;
  border-top: 1px solid var(--ds-color-border-default);
}

.ds-modal__title {
  margin: 0;
  font-size: var(--ds-font-size-lg);
}

.ds-modal__close {
  border: none;
  background: transparent;
  font-size: 1.5rem;
  cursor: pointer;
}

.ds-modal__body {
  padding: var(--ds-space-5);
}
</style>
