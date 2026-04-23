<template>
  <DsCard class="quote-filter-panel">
    <template #header>
      <div class="quote-filter-panel__head">
        <div>
          <h3 class="quote-filter-panel__title">Tag filter</h3>
          <p class="quote-filter-panel__description">Narrow the feed with tags that match the current topic.</p>
        </div>
        <button v-if="closable" class="quote-filter-panel__close" type="button" @click="$emit('close')">
          <i class="iconfont icon-guanbi"></i>
        </button>
      </div>
    </template>

    <DsInput
      :model-value="searchKeyword"
      label="Search tags"
      placeholder="Type a tag name"
      @update:modelValue="$emit('update:searchKeyword', $event)"
    />

    <div v-if="selectedTags.length" class="quote-filter-panel__selected">
      <div class="quote-filter-panel__selected-head">
        <span>Selected {{ selectedTags.length }}</span>
        <button class="quote-filter-panel__clear" type="button" @click="$emit('clearTags')">Clear</button>
      </div>
      <div class="quote-filter-panel__tag-list">
        <button
          v-for="tag in selectedTags"
          :key="`selected-${tag.id}`"
          class="quote-filter-panel__tag quote-filter-panel__tag--selected"
          type="button"
          @click="$emit('toggleTag', tag)"
        >
          # {{ tag.name }}
        </button>
      </div>
    </div>

    <div v-if="loading" class="quote-filter-panel__loading">Loading tags...</div>
    <DsEmptyState
      v-else-if="!tags.length"
      title="No tags found"
      description="Try a different keyword or clear the current search."
    />
    <div v-else class="quote-filter-panel__tag-list">
      <button
        v-for="tag in tags"
        :key="tag.id"
        class="quote-filter-panel__tag"
        :class="{ 'quote-filter-panel__tag--selected': selectedTagMap.has(String(tag.id)) }"
        type="button"
        @click="$emit('toggleTag', tag)"
      >
        # {{ tag.name }}
      </button>
    </div>
  </DsCard>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { DsCard, DsEmptyState, DsInput } from "@/design-system";
import type { QuoteTagModel } from "@/entities/quote/model";

const props = withDefaults(
  defineProps<{
    searchKeyword?: string;
    tags?: QuoteTagModel[];
    selectedTags?: QuoteTagModel[];
    loading?: boolean;
    closable?: boolean;
  }>(),
  {
    searchKeyword: "",
    tags: () => [],
    selectedTags: () => [],
    loading: false,
    closable: false
  }
);

defineEmits(["update:searchKeyword", "toggleTag", "clearTags", "close"]);

const selectedTagMap = computed(() => new Set(props.selectedTags.map((tag) => String(tag.id))));
</script>

<style scoped>
.quote-filter-panel {
  gap: var(--ds-space-4);
}

.quote-filter-panel__head,
.quote-filter-panel__selected-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--ds-space-3);
}

.quote-filter-panel__title {
  margin: 0;
  font-size: var(--ds-font-size-lg);
  color: var(--ds-color-text-primary);
}

.quote-filter-panel__description,
.quote-filter-panel__loading {
  margin: var(--ds-space-1) 0 0;
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}

.quote-filter-panel__close,
.quote-filter-panel__clear {
  border: none;
  background: transparent;
  color: var(--ds-color-brand-primary);
  cursor: pointer;
  font-size: var(--ds-font-size-sm);
}

.quote-filter-panel__selected {
  display: grid;
  gap: var(--ds-space-3);
  padding: var(--ds-space-3);
  border-radius: var(--ds-radius-lg);
  background: var(--ds-color-bg-muted);
}

.quote-filter-panel__tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-2);
}

.quote-filter-panel__tag {
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  padding: 0 var(--ds-space-3);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-pill);
  background: var(--ds-color-bg-surface);
  color: var(--ds-color-text-secondary);
  cursor: pointer;
  transition:
    border-color var(--ds-motion-fast) var(--ds-ease-standard),
    background-color var(--ds-motion-fast) var(--ds-ease-standard),
    color var(--ds-motion-fast) var(--ds-ease-standard);
}

.quote-filter-panel__tag--selected {
  border-color: var(--ds-color-brand-primary);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 8%, white);
  color: var(--ds-color-brand-primary);
}
</style>
