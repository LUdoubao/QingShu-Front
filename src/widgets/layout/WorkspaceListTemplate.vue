<template>
  <WorkspaceOverviewTemplate v-bind="$props">
    <template v-if="$slots.sidebar" #sidebar>
      <slot name="sidebar" />
    </template>
    <template v-if="$slots.header" #header>
      <slot name="header" />
    </template>
    <slot />
    <template v-if="$slots.aside" #aside>
      <slot name="aside" />
    </template>
    <template v-if="$slots.stateAction" #stateAction>
      <slot name="stateAction" />
    </template>
  </WorkspaceOverviewTemplate>
</template>

<script setup lang="ts">
import WorkspaceOverviewTemplate from "./WorkspaceOverviewTemplate.vue";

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
