<template>
  <section class="workspace-page-header">
    <div class="workspace-page-header__main">
      <p v-if="eyebrow" class="workspace-page-header__eyebrow">{{ eyebrow }}</p>
      <h1 class="workspace-page-header__title">{{ title }}</h1>
      <p v-if="description" class="workspace-page-header__description">{{ description }}</p>
    </div>
    <div v-if="$slots.action" class="workspace-page-header__action">
      <slot name="action" />
    </div>
  </section>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    eyebrow?: string;
    title: string;
    description?: string;
  }>(),
  {
    eyebrow: "",
    description: ""
  }
);
</script>

<style scoped>
.workspace-page-header {
  display: grid;
  gap: var(--ds-space-4);
  align-items: start;
  padding: clamp(1.25rem, 2vw, 1.75rem);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-3xl);
  background:
    linear-gradient(135deg, rgba(47, 103, 246, 0.09) 0%, rgba(255, 255, 255, 0.96) 58%, rgba(18, 62, 154, 0.05) 100%);
  box-shadow: var(--ds-shadow-md);
}

.workspace-page-header__main {
  display: grid;
  gap: var(--ds-space-2);
}

.workspace-page-header__eyebrow {
  margin: 0;
  color: var(--ds-color-brand-secondary);
  font-size: var(--ds-font-size-xs);
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.workspace-page-header__title {
  margin: 0;
  font-size: clamp(1.85rem, 2vw, 2.8rem);
  line-height: 1.06;
  color: var(--ds-color-text-primary);
}

.workspace-page-header__description {
  margin: 0;
  max-width: 46rem;
  color: var(--ds-color-text-secondary);
  line-height: var(--ds-line-height-lg);
}

.workspace-page-header__action {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-3);
}

@media (min-width: 768px) {
  .workspace-page-header {
    grid-template-columns: minmax(0, 1fr) auto;
  }

  .workspace-page-header__action {
    justify-content: flex-end;
    align-items: start;
  }
}
</style>
