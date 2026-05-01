<template>
  <div v-if="state !== 'ready'" class="page-state-block">
    <div v-if="state === 'loading'" class="page-state-block__skeleton">
      <DsSkeleton height="1.25rem" width="36%" />
      <DsSkeleton height="1rem" width="100%" />
      <DsSkeleton height="1rem" width="82%" />
      <DsSkeleton height="12rem" width="100%" />
    </div>
    <DsEmptyState v-else-if="state === 'empty'" :title="title" :description="description">
      <template v-if="$slots.action" #action>
        <slot name="action" />
      </template>
    </DsEmptyState>
    <DsStatusBlock v-else :title="title" :description="description" :tone="tone">
      <template v-if="$slots.action" #action>
        <slot name="action" />
      </template>
    </DsStatusBlock>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { DsEmptyState, DsSkeleton, DsStatusBlock } from "@/design-system";

type PageState = "loading" | "empty" | "error" | "forbidden" | "disabled" | "ready";

const props = withDefaults(
  defineProps<{
    state?: PageState;
    title?: string;
    description?: string;
  }>(),
  {
    state: "ready",
    title: "",
    description: ""
  }
);

const tone = computed(() => {
  if (props.state === "error") return "danger";
  if (props.state === "forbidden") return "warning";
  return "neutral";
});
</script>

<style scoped>
.page-state-block {
  width: min(100%, 56rem);
  margin: 0 auto;
}

.page-state-block__skeleton {
  display: grid;
  gap: var(--ds-space-3);
}
</style>
