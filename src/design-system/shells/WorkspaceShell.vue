<template>
  <div class="workspace-shell" :class="{ 'workspace-shell--single': !hasSidebar }" data-ui-theme="workspace">
    <aside v-if="$slots.sidebar" class="workspace-shell__sidebar">
      <slot name="sidebar" />
    </aside>
    <div class="workspace-shell__body">
      <header v-if="$slots.header" class="workspace-shell__header">
        <slot name="header" />
      </header>
      <main class="workspace-shell__main">
        <slot />
      </main>
      <aside v-if="$slots.aside" class="workspace-shell__aside">
        <slot name="aside" />
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, useSlots } from "vue";

const slots = useSlots();
const hasSidebar = computed(() => Boolean(slots.sidebar));
</script>

<style scoped>
.workspace-shell {
  display: grid;
  grid-template-columns: 16rem 1fr;
  min-height: 100vh;
  background: var(--ds-color-bg-app);
}

.workspace-shell--single {
  grid-template-columns: 1fr;
}

.workspace-shell__sidebar {
  border-right: 1px solid var(--ds-color-border-default);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 5%, white);
}

.workspace-shell__body {
  display: grid;
  grid-template-rows: auto 1fr;
  min-width: 0;
}

.workspace-shell__header {
  position: sticky;
  top: 0;
  z-index: 10;
  border-bottom: 1px solid var(--ds-color-border-default);
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(12px);
}

.workspace-shell__main {
  min-width: 0;
  padding: var(--ds-space-6);
}

@media (max-width: 1024px) {
  .workspace-shell {
    grid-template-columns: 1fr;
  }

  .workspace-shell__sidebar {
    display: none;
  }
}
</style>
