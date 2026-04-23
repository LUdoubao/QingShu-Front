<template>
  <WorkspaceShell>
    <template v-if="$slots.sidebar" #sidebar>
      <slot name="sidebar" />
    </template>
    <template v-if="$slots.header" #header>
      <slot name="header" />
    </template>
    <PageStateBlock v-if="pageState !== 'ready'" :state="pageState" :title="stateTitle" :description="stateDescription">
      <template v-if="$slots.stateAction" #action>
        <slot name="stateAction" />
      </template>
    </PageStateBlock>
    <slot v-else />
    <template v-if="$slots.aside" #aside>
      <slot name="aside" />
    </template>
  </WorkspaceShell>
</template>

<script setup lang="ts">
import { WorkspaceShell } from "@/design-system";
import PageStateBlock from "./PageStateBlock.vue";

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
