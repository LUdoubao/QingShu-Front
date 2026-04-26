<template>
  <div class="content-shell" data-ui-theme="content">
    <header v-if="$slots.header" class="content-shell__header">
      <slot name="header" />
    </header>
    <main class="content-shell__main" :class="{ 'content-shell__main--wide': wide }">
      <slot />
    </main>
    <footer v-if="$slots.footer" class="content-shell__footer">
      <slot name="footer" />
    </footer>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    wide?: boolean;
  }>(),
  {
    wide: false
  }
);
</script>

<style scoped>
.content-shell {
  min-height: 100vh;
  background:
    radial-gradient(circle at top left, color-mix(in srgb, var(--ds-color-brand-secondary) 14%, transparent), transparent 34%),
    radial-gradient(circle at top right, color-mix(in srgb, var(--ds-color-brand-primary) 10%, transparent), transparent 28%),
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--ds-color-bg-app) 82%, white) 0%,
      var(--ds-color-bg-app) 100%
    );
}

.content-shell__header,
.content-shell__footer {
  box-sizing: border-box;
  padding:
    var(--ds-space-4)
    clamp(var(--ds-layout-gutter-mobile), 3vw, var(--ds-layout-gutter-desktop));
}

.content-shell__main {
  box-sizing: border-box;
  width: min(100%, var(--ds-layout-container-content));
  margin: 0 auto;
  padding:
    var(--ds-space-6)
    clamp(var(--ds-layout-gutter-mobile), 3vw, var(--ds-layout-gutter-desktop))
    var(--ds-space-10);
  /* 确保不阻止子元素的 sticky 定位 */
  overflow: visible;
  /* 确保 Grid/Flex 子元素可以正确进行 sticky 定位 */
  display: block;
  /* 确保有足够的高度让 sticky 生效 */
  min-height: 100%;
}

.content-shell__main--wide {
  width: min(100%, var(--ds-layout-container-content-wide));
}

@media (max-width: 767px) {
  .content-shell__header,
  .content-shell__footer {
    padding-inline: var(--ds-layout-gutter-mobile);
  }

  .content-shell__main {
    padding-inline: var(--ds-layout-gutter-mobile);
    padding-bottom: var(--ds-space-8);
  }
}
</style>
