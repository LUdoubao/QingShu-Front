<template>
  <ContentLandingTemplate v-bind="$props">
    <template v-if="$slots.header" #header>
      <slot name="header" />
    </template>
    <template v-if="$slots.hero" #hero>
      <slot name="hero" />
    </template>

    <section class="content-feed-template" :class="{ 'content-feed-template--stacked': !$slots.sidebar }">
      <aside v-if="$slots.sidebar" class="content-feed-template__sidebar">
        <div class="content-feed-template__sidebar-sticky">
          <slot name="sidebar" />
        </div>
      </aside>

      <div class="content-feed-template__main">
        <div v-if="$slots.summary" class="content-feed-template__summary">
          <slot name="summary" />
        </div>

        <div class="content-feed-template__content">
          <slot />
        </div>
      </div>
    </section>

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

<style scoped>
.content-feed-template {
  display: grid;
  gap: var(--ds-feed-content-gap);
  overflow: visible;
  transform: none;
}

.content-feed-template--stacked {
  grid-template-columns: minmax(0, 1fr);
}

.content-feed-template__main,
.content-feed-template__summary,
.content-feed-template__content {
  display: grid;
  gap: clamp(1rem, 2vw, 1.5rem);
  align-items: start;
  overflow: visible;
}

@media (min-width: 1024px) {
  .content-feed-template:not(.content-feed-template--stacked) {
    grid-template-columns: minmax(16rem, var(--ds-feed-sidebar-width)) minmax(0, var(--ds-feed-main-width));
    align-items: start;
    justify-content: center;
    min-height: 100%;
  }

  .content-feed-template__sidebar {
    min-width: 0;
    min-height: 0;
    align-self: start;
  }

  .content-feed-template__sidebar-sticky {
    position: sticky;
    top: calc(var(--ds-top-nav-height) + 1.25rem);
    max-height: calc(100vh - var(--ds-top-nav-height) - 2rem);
    overflow-y: auto;
    min-height: 0;
    z-index: 5;
    padding-right: 0.25rem;
  }
}
</style>
