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
  /* 确保 sticky 定位的父容器没有 overflow 限制 */
  overflow: visible;
  /* 确保不会创建新的层叠上下文，影响 sticky 定位 */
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
  /* 确保子元素的 sticky 定位能够正常工作 */
  align-items: start;
  overflow: visible;
}

@media (min-width: 1024px) {
  .content-feed-template:not(.content-feed-template--stacked) {
    grid-template-columns: minmax(14.5rem, var(--ds-feed-sidebar-width)) minmax(0, var(--ds-feed-main-width));
    align-items: start;
    justify-content: center;
    /* 确保父容器有足够的高度让 sticky 生效 */
    min-height: 100%;
  }

  .content-feed-template__sidebar {
    min-width: 0;
    min-height: 0;
    align-self: start;
  }

  .content-feed-template__sidebar-sticky {
    position: sticky;
    top: calc(var(--ds-top-nav-height) + 1rem);
    max-height: calc(100vh - var(--ds-top-nav-height) - 2rem);
    overflow-y: auto;
    /* 确保 sticky 元素能够正确工作 */
    min-height: 0;
    /* 增强视觉层次，确保在滚动时有明显的分隔 */
    z-index: 5;
    /* 添加内边距，确保内容不会紧贴边缘 */
    padding-right: 0.5rem;
  }
}
</style>
