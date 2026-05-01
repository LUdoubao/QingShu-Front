<template>
  <WorkspaceBaseTemplate v-bind="$props">
    <template v-if="$slots.sidebar" #sidebar>
      <slot name="sidebar" />
    </template>

    <template v-if="$slots.header" #header>
      <slot name="header" />
    </template>

    <section class="workspace-list-template">
      <div
        v-if="$slots.toolbar"
        class="workspace-list-template__toolbar"
        :class="{ 'workspace-list-template__toolbar--sticky': stickyToolbar }"
      >
        <slot name="toolbar" />
      </div>

      <div v-if="$slots.summary" class="workspace-list-template__summary">
        <slot name="summary" />
      </div>

      <div class="workspace-list-template__content">
        <slot />
      </div>

      <div v-if="$slots.footer" class="workspace-list-template__footer">
        <slot name="footer" />
      </div>
    </section>

    <template v-if="$slots.aside" #aside>
      <slot name="aside" />
    </template>

    <template v-if="$slots.stateAction" #stateAction>
      <slot name="stateAction" />
    </template>
  </WorkspaceBaseTemplate>
</template>

<script setup lang="ts">
import WorkspaceBaseTemplate from "./WorkspaceBaseTemplate.vue";

withDefaults(
  defineProps<{
    pageState?: "loading" | "empty" | "error" | "forbidden" | "disabled" | "ready";
    stateTitle?: string;
    stateDescription?: string;
    stickyToolbar?: boolean;
  }>(),
  {
    pageState: "ready",
    stateTitle: "",
    stateDescription: "",
    stickyToolbar: true
  }
);
</script>

<style scoped>
.workspace-list-template {
  display: grid;
  gap: var(--ds-space-5);
  max-width: 76rem;
  margin: 0 auto;
}

.workspace-list-template__toolbar,
.workspace-list-template__summary,
.workspace-list-template__footer {
  display: grid;
  gap: var(--ds-space-4);
}

.workspace-list-template__toolbar--sticky {
  position: sticky;
  top: var(--ds-top-nav-offset-compact);
  z-index: 8;
}

.workspace-list-template__content {
  display: grid;
  gap: var(--ds-space-5);
}
</style>
