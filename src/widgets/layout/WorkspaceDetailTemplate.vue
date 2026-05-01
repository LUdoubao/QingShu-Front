<template>
  <WorkspaceBaseTemplate v-bind="$props">
    <template v-if="$slots.sidebar" #sidebar>
      <slot name="sidebar" />
    </template>

    <template v-if="$slots.header" #header>
      <slot name="header" />
    </template>

    <section class="workspace-detail-template">
      <div v-if="$slots.summary" class="workspace-detail-template__summary">
        <slot name="summary" />
      </div>

      <div class="workspace-detail-template__content">
        <slot />
      </div>

      <div v-if="$slots.footer" class="workspace-detail-template__footer">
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
  }>(),
  {
    pageState: "ready",
    stateTitle: "",
    stateDescription: ""
  }
);
</script>

<style scoped>
.workspace-detail-template {
  display: grid;
  gap: var(--ds-space-5);
  max-width: 68rem;
  margin: 0 auto;
}

.workspace-detail-template__summary,
.workspace-detail-template__footer {
  display: grid;
  gap: var(--ds-space-4);
}

.workspace-detail-template__content {
  display: grid;
  gap: var(--ds-space-5);
}
</style>
