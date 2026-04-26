<template>
  <DsCard class="quote-filter-panel" density="compact">
    <template #header>
      <div class="quote-filter-panel__head">
        <div>
          <h3 class="quote-filter-panel__title">标签筛选</h3>
          <p class="quote-filter-panel__description">用更少的标签，找到更贴近当下心境的文案。</p>
        </div>
        <button v-if="closable" class="quote-filter-panel__close" type="button" @click="$emit('close')">
          <i class="iconfont icon-guanbi"></i>
        </button>
      </div>
    </template>

    <DsInput
      :model-value="searchKeyword"
      label="搜索标签"
      placeholder="输入标签关键词"
      @update:modelValue="$emit('update:searchKeyword', $event)"
    />

    <div v-if="selectedTags.length" class="quote-filter-panel__selected">
      <div class="quote-filter-panel__selected-head">
        <span>已选 {{ selectedTags.length }}</span>
        <button class="quote-filter-panel__clear" type="button" @click="$emit('clearTags')">清空</button>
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

    <div class="quote-filter-panel__group">
      <div class="quote-filter-panel__group-title">可选标签</div>

      <div v-if="loading" class="quote-filter-panel__loading">正在加载标签...</div>
      <div v-else-if="!tags.length" class="quote-filter-panel__empty">没有匹配的标签，换个关键词试试。</div>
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
    </div>
  </DsCard>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { DsCard, DsInput } from "@/design-system";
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
  gap: 1rem;
  border-radius: 0;
  border-color: var(--ds-feed-border);
  /* 使用更强的背景色，确保在滚动时有良好的视觉层次 */
  background: color-mix(in srgb, var(--ds-feed-surface-strong) 98%, white);
  box-shadow: 
    0 4px 6px -1px rgba(15, 23, 42, 0.08),
    0 12px 24px -4px rgba(15, 23, 42, 0.12);
  backdrop-filter: blur(20px) saturate(160%);
  /* 确保在 sticky 定位时有足够的层级 */
  z-index: 10;
  /* 添加过渡效果，使固定定位更平滑 */
  transition: box-shadow 0.2s ease, transform 0.2s ease;
}

/* 当侧边栏滚动时，为筛选面板添加平滑滚动效果 */
.quote-filter-panel::-webkit-scrollbar {
  width: 4px;
}

.quote-filter-panel::-webkit-scrollbar-track {
  background: transparent;
}

.quote-filter-panel::-webkit-scrollbar-thumb {
  background: color-mix(in srgb, var(--ds-color-border-default) 50%, transparent);
  border-radius: 2px;
}

.quote-filter-panel::-webkit-scrollbar-thumb:hover {
  background: color-mix(in srgb, var(--ds-color-border-default) 70%, transparent);
}

/* 悬停时增强阴影，提供更好的视觉反馈 */
.quote-filter-panel:hover {
  box-shadow: 
    0 8px 12px -2px rgba(15, 23, 42, 0.1),
    0 16px 32px -6px rgba(15, 23, 42, 0.15);
  transform: translateY(-1px);
}

.quote-filter-panel__head,
.quote-filter-panel__selected-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
}

.quote-filter-panel__title {
  margin: 0;
  font-size: 0.95rem;
  color: var(--ds-color-text-primary);
}

.quote-filter-panel__description,
.quote-filter-panel__loading,
.quote-filter-panel__empty {
  margin: 0.25rem 0 0;
  color: var(--ds-color-text-muted);
  font-size: 0.78rem;
  line-height: 1.6;
}

.quote-filter-panel__close,
.quote-filter-panel__clear {
  border: none;
  background: transparent;
  color: var(--ds-color-brand-primary);
  cursor: pointer;
  font-size: 0.8125rem;
  font-weight: var(--ds-font-weight-medium);
}

.quote-filter-panel__group {
  display: grid;
  gap: 0.75rem;
}

.quote-filter-panel__group-title,
.quote-filter-panel__selected-head span {
  color: var(--ds-color-text-secondary);
  font-size: 0.78rem;
  font-weight: var(--ds-font-weight-semibold);
}

.quote-filter-panel__selected {
  display: grid;
  gap: 0.75rem;
  padding: 0.875rem;
  border-radius: 0;
  background: color-mix(in srgb, var(--ds-color-brand-primary) 5%, white);
  border: 1px solid color-mix(in srgb, var(--ds-feed-border-strong) 74%, white);
}

.quote-filter-panel__tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.quote-filter-panel__tag {
  display: inline-flex;
  align-items: center;
  min-height: 1.875rem;
  padding: 0 0.75rem;
  border: 1px solid color-mix(in srgb, var(--ds-feed-border) 92%, white);
  border-radius: var(--ds-radius-pill);
  background: color-mix(in srgb, var(--ds-feed-surface-strong) 98%, white);
  color: var(--ds-color-text-secondary);
  cursor: pointer;
  font-size: 0.78rem;
  transition:
    transform var(--ds-motion-fast) var(--ds-ease-standard),
    border-color var(--ds-motion-fast) var(--ds-ease-standard),
    background-color var(--ds-motion-fast) var(--ds-ease-standard),
    color var(--ds-motion-fast) var(--ds-ease-standard);
}

.quote-filter-panel__tag:hover {
  transform: translateY(-1px);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 4%, white);
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 14%, var(--ds-color-border-default));
}

.quote-filter-panel__tag--selected {
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 22%, var(--ds-color-border-default));
  background: color-mix(in srgb, var(--ds-color-brand-primary) 8%, white);
  color: var(--ds-color-brand-primary);
}

:deep(.ds-input__field) {
  min-height: 2.5rem;
  border-color: color-mix(in srgb, var(--ds-feed-border) 96%, white);
  border-radius: 0.875rem;
  background: color-mix(in srgb, var(--ds-feed-surface-strong) 96%, white);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.7);
}

:deep(.ds-input__label) {
  font-size: 0.78rem;
  color: var(--ds-color-text-secondary);
}
</style>
