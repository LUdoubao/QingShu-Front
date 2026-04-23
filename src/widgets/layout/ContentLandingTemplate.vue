<template>
  <ContentShell :wide="wide">
    <template v-if="$slots.header" #header>
      <slot name="header" />
    </template>
    <PageStateBlock v-if="pageState !== 'ready'" :state="pageState" :title="stateTitle" :description="stateDescription">
      <template v-if="$slots.stateAction" #action>
        <slot name="stateAction" />
      </template>
    </PageStateBlock>
    <slot v-else />
    <template v-if="$slots.footer" #footer>
      <slot name="footer" />
    </template>
  </ContentShell>
</template>

<script setup lang="ts">
import { ContentShell } from "@/design-system";
import PageStateBlock from "./PageStateBlock.vue";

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
