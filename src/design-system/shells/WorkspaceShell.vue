<template>
  <div class="workspace-shell" :class="{ 'workspace-shell--single': !hasSidebar }" data-ui-theme="workspace">
    <aside v-if="$slots.sidebar" class="workspace-shell__sidebar">
      <slot name="sidebar" />
    </aside>
    <div class="workspace-shell__body">
      <slot v-if="$slots.header" name="header" />
      <main class="workspace-shell__main">
        <div class="workspace-shell__main-inner">
          <slot />
        </div>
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
  grid-template-columns: minmax(17rem, var(--ds-layout-sidebar-workspace)) 1fr;
  min-height: 100vh;
  background:
    radial-gradient(circle at top left, rgba(31, 111, 255, 0.06), transparent 22%),
    linear-gradient(180deg, #f8f9fc 0%, #f3f6fb 100%);
}

.workspace-shell--single {
  grid-template-columns: 1fr;
}

.workspace-shell__sidebar {
  position: sticky;
  top: 0;
  height: 100vh;
  overflow-y: auto;
  border-right: 1px solid var(--ds-color-border-default);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(246, 249, 253, 0.92) 100%);
  backdrop-filter: blur(18px);
}

.workspace-shell__body {
  display: grid;
  grid-template-rows: auto 1fr;
  min-width: 0;
}

.workspace-shell__main {
  min-width: 0;
  padding: var(--ds-space-6) var(--ds-space-6) var(--ds-space-10);
}

.workspace-shell__main-inner {
  max-width: var(--ds-layout-container-workspace);
  margin: 0 auto;
}

@media (max-width: 1024px) {
  .workspace-shell {
    grid-template-columns: 1fr;
  }

  .workspace-shell__sidebar {
    display: none;
  }

  .workspace-shell__main {
    padding-inline: var(--ds-layout-gutter-mobile);
  }
}
</style>
