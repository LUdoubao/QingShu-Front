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
    radial-gradient(circle at top left, rgba(233, 79, 79, 0.1), transparent 30%),
    radial-gradient(circle at top right, rgba(31, 111, 255, 0.08), transparent 24%),
    linear-gradient(180deg, #fbfbfd 0%, #f5f7fb 54%, #f8f9fc 100%);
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
    var(--ds-space-12);
  overflow: visible;
  display: block;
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
    padding-top: var(--ds-space-4);
    padding-inline: var(--ds-layout-gutter-mobile);
    padding-bottom: calc(var(--ds-space-12) + env(safe-area-inset-bottom, 0px));
  }
}
</style>
