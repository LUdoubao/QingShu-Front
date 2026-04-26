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
    <template v-else>
      <section v-if="$slots.hero" class="content-landing-template__hero">
        <slot name="hero" />
      </section>
      <section class="content-landing-template__body">
        <slot />
      </section>
    </template>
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

<style scoped>
.content-landing-template__hero,
.content-landing-template__body {
  display: grid;
  gap: var(--ds-space-6);
  /* 确保不阻止子元素的 sticky 定位 */
  overflow: visible;
  /* 确保 Grid 子元素可以正确进行 sticky 定位 */
  align-items: start;
  /* 确保有足够的高度让 sticky 生效 */
  min-height: 100%;
}
</style>
