<template>
  <teleport to="body">
    <div v-if="open" class="ds-modal">
      <div class="ds-modal__overlay" @click="$emit('close')" />
      <div class="ds-modal__panel">
        <header class="ds-modal__header">
          <div class="ds-modal__header-copy">
            <h3 class="ds-modal__title">{{ title }}</h3>
          </div>
          <button class="ds-modal__close" type="button" aria-label="关闭" @click="$emit('close')">×</button>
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
  backdrop-filter: blur(10px);
}

.ds-modal__panel {
  position: relative;
  z-index: 1;
  width: min(100%, 40rem);
  max-height: min(88vh, 52rem);
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  border-radius: var(--ds-radius-2xl);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(247, 249, 253, 0.96) 100%);
  box-shadow: var(--ds-shadow-lg);
  overflow: hidden;
}

.ds-modal__header,
.ds-modal__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-4);
  padding: var(--ds-space-5) var(--ds-space-6);
  border-bottom: 1px solid var(--ds-color-border-default);
}

.ds-modal__footer {
  border-bottom: none;
  border-top: 1px solid var(--ds-color-border-default);
}

.ds-modal__title {
  margin: 0;
  font-size: clamp(1rem, 0.9rem + 0.3vw, 1.2rem);
  font-weight: var(--ds-font-weight-semibold);
}

.ds-modal__close {
  width: 2.25rem;
  height: 2.25rem;
  border: none;
  border-radius: 999px;
  background: color-mix(in srgb, var(--ds-color-bg-muted) 80%, white);
  color: var(--ds-color-text-secondary);
  font-size: 1.25rem;
  cursor: pointer;
}

.ds-modal__body {
  min-height: 0;
  overflow-y: auto;
  padding: var(--ds-space-6);
}
</style>
