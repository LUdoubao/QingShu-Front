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
    radial-gradient(circle at top left, rgba(176, 123, 45, 0.08), transparent 32%),
    linear-gradient(180deg, #faf8f2 0%, #f5f1e7 100%);
}

.content-shell__header,
.content-shell__footer {
  box-sizing: border-box;
  padding: var(--ds-space-4) var(--ds-space-6);
}

.content-shell__main {
  box-sizing: border-box;
  width: min(100%, 1120px);
  margin: 0 auto;
  padding: var(--ds-space-6);
}

.content-shell__main--wide {
  width: min(100%, 1280px);
}
</style>
