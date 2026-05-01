<template>
  <div class="workspace-quote-filter-sidebar">
    <DsCard title="分类筛选" description="按分类缩小结果范围。">
      <div class="workspace-quote-filter-sidebar__block">
        <input
          :value="categoryKeyword"
          type="text"
          placeholder="搜索分类"
          @input="$emit('update:categoryKeyword', $event.target.value)"
        />

        <div class="workspace-quote-filter-sidebar__options">
          <button
            v-for="category in categories"
            :key="category.id"
            class="workspace-quote-filter-sidebar__chip"
            :class="{ 'workspace-quote-filter-sidebar__chip--active': String(selectedCategoryId) === String(category.id) }"
            type="button"
            @click="$emit('toggleCategory', category.id)"
          >
            {{ category.name }}
          </button>
        </div>

          <p v-if="categoryLoading" class="workspace-quote-filter-sidebar__hint">分类加载中…</p>
        <p v-else-if="!categories.length" class="workspace-quote-filter-sidebar__hint">暂无可选分类。</p>

        <div v-if="selectedCategoryId != null" class="workspace-quote-filter-sidebar__selected">
          <span>已选分类</span>
          <DsButton label="清空" variant="ghost" size="sm" @click="$emit('clearCategory')" />
        </div>
      </div>
    </DsCard>

    <DsCard title="标签筛选" description="可多选标签组合缩小结果范围。">
      <div class="workspace-quote-filter-sidebar__block">
        <input
          :value="tagKeyword"
          type="text"
          placeholder="搜索标签"
          @input="$emit('update:tagKeyword', $event.target.value)"
        />

        <div class="workspace-quote-filter-sidebar__options">
          <button
            v-for="tag in tags"
            :key="tag.id"
            class="workspace-quote-filter-sidebar__chip"
            :class="{ 'workspace-quote-filter-sidebar__chip--active': selectedTagSet.has(String(tag.id)) }"
            type="button"
            @click="$emit('toggleTag', tag.id)"
          >
            # {{ tag.name }}
          </button>
        </div>

          <p v-if="tagLoading" class="workspace-quote-filter-sidebar__hint">标签加载中…</p>
        <p v-else-if="!tags.length" class="workspace-quote-filter-sidebar__hint">暂无可选标签。</p>

        <div v-if="selectedTagIds.length" class="workspace-quote-filter-sidebar__selected">
          <span>已选 {{ selectedTagIds.length }} 个标签</span>
          <DsButton label="清空" variant="ghost" size="sm" @click="$emit('clearTags')" />
        </div>
      </div>
    </DsCard>

    <DsButton label="重置全部筛选" variant="secondary" block @click="$emit('clearAll')" />
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { DsButton, DsCard } from "@/design-system";
import type { QuoteCategoryOptionModel, QuoteTagModel } from "@/entities/quote/model";

const props = defineProps<{
  categories: QuoteCategoryOptionModel[];
  tags: QuoteTagModel[];
  categoryKeyword: string;
  tagKeyword: string;
  selectedCategoryId?: number | string | null;
  selectedTagIds: Array<number | string>;
  categoryLoading?: boolean;
  tagLoading?: boolean;
}>();

defineEmits<{
  (event: "update:categoryKeyword", value: string): void;
  (event: "update:tagKeyword", value: string): void;
  (event: "toggleCategory", value: number | string): void;
  (event: "toggleTag", value: number | string): void;
  (event: "clearCategory"): void;
  (event: "clearTags"): void;
  (event: "clearAll"): void;
}>();

const selectedTagSet = computed(() => new Set(props.selectedTagIds.map((item) => String(item))));
</script>

<style scoped>
.workspace-quote-filter-sidebar {
  display: grid;
  gap: var(--ds-space-4);
}

.workspace-quote-filter-sidebar__block {
  display: grid;
  gap: var(--ds-space-3);
}

.workspace-quote-filter-sidebar__block input {
  width: 100%;
  min-height: 2.75rem;
  padding: 0 var(--ds-space-4);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-pill);
  background: rgba(255, 255, 255, 0.84);
}

.workspace-quote-filter-sidebar__options {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-2);
}

.workspace-quote-filter-sidebar__chip {
  min-height: 2rem;
  padding: 0 var(--ds-space-3);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-pill);
  background: var(--ds-color-bg-surface);
  color: var(--ds-color-text-secondary);
  cursor: pointer;
}

.workspace-quote-filter-sidebar__chip--active {
  border-color: color-mix(in srgb, var(--ds-color-brand-secondary) 32%, white);
  background: color-mix(in srgb, var(--ds-color-brand-secondary) 10%, white);
  color: var(--ds-color-brand-secondary);
}

.workspace-quote-filter-sidebar__hint,
.workspace-quote-filter-sidebar__selected span {
  margin: 0;
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}

.workspace-quote-filter-sidebar__selected {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
}
</style>
