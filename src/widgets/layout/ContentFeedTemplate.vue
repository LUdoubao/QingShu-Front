<template>
  <ContentLandingTemplate v-bind="$props">
    <template v-if="$slots.header" #header>
      <slot name="header" />
    </template>
    <slot />
    <template v-if="$slots.footer" #footer>
      <slot name="footer" />
    </template>
    <template v-if="$slots.stateAction" #stateAction>
      <slot name="stateAction" />
    </template>
  </ContentLandingTemplate>
</template>

<script setup lang="ts">
import ContentLandingTemplate from "./ContentLandingTemplate.vue";

withDefaults(
  defineProps<{
    wide?: boolean;
    pageState?: "loading" | "empty" | "error" | "forbidden" | "disabled" | "ready";
    stateTitle?: string;
    stateDescription?: string;
  }>(),
  {
    wide: true,
    pageState: "ready",
    stateTitle: "",
    stateDescription: ""
  }
);
</script>
