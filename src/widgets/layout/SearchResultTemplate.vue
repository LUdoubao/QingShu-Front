<template>
  <ContentFeedTemplate v-bind="$props">
    <template v-if="$slots.header" #header>
      <slot name="header" />
    </template>
    <template v-if="$slots.hero" #hero>
      <slot name="hero" />
    </template>
    <template v-if="$slots.sidebar" #sidebar>
      <slot name="sidebar" />
    </template>
    <template v-if="$slots.summary" #summary>
      <slot name="summary" />
    </template>
    <slot />
    <template v-if="$slots.footer" #footer>
      <slot name="footer" />
    </template>
    <template v-if="$slots.stateAction" #stateAction>
      <slot name="stateAction" />
    </template>
  </ContentFeedTemplate>
</template>

<script setup lang="ts">
import ContentFeedTemplate from "./ContentFeedTemplate.vue";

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

<style scoped>
@media (max-width: 767px) {
  :deep(.content-feed-template__main) {
    padding-top: 5rem;
  }
}
</style>
