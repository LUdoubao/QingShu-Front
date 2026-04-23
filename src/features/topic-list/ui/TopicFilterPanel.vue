<template>
  <DsCard class="topic-filter-panel">
    <template #header>
      <div class="topic-filter-panel__head">
        <div>
          <h3 class="topic-filter-panel__title">话题筛选</h3>
          <p class="topic-filter-panel__description">按关键词和官方推荐条件筛选你想浏览的话题。</p>
        </div>
        <button v-if="closable" class="topic-filter-panel__close" type="button" @click="$emit('close')">
          <i class="iconfont icon-guanbi"></i>
        </button>
      </div>
    </template>

    <div class="topic-filter-panel__section">
      <DsInput
        :model-value="keyword"
        label="关键词"
        placeholder="搜索话题名称或描述"
        @update:modelValue="$emit('update:keyword', $event)"
      />
      <div class="topic-filter-panel__actions">
        <DsButton label="搜索" size="sm" @click="$emit('search')" />
        <DsButton label="清空" size="sm" variant="secondary" @click="$emit('clearKeyword')" />
      </div>
    </div>

    <div class="topic-filter-panel__section">
      <div class="topic-filter-panel__section-head">
        <h4>推荐筛选</h4>
      </div>
      <div class="topic-filter-panel__chips">
        <button
          class="topic-filter-panel__chip"
          :class="{ 'topic-filter-panel__chip--active': activeRecommend === -1 }"
          type="button"
          @click="$emit('switchRecommend', -1)"
        >
          全部
        </button>
        <button
          class="topic-filter-panel__chip"
          :class="{ 'topic-filter-panel__chip--active': activeRecommend === 1 }"
          type="button"
          @click="$emit('switchRecommend', 1)"
        >
          官方推荐
        </button>
      </div>
    </div>
  </DsCard>
</template>

<script setup lang="ts">
import { DsButton, DsCard, DsInput } from "@/design-system";

withDefaults(
  defineProps<{
    keyword?: string;
    activeRecommend?: -1 | 1;
    closable?: boolean;
  }>(),
  {
    keyword: "",
    activeRecommend: -1,
    closable: false
  }
);

defineEmits(["update:keyword", "search", "clearKeyword", "switchRecommend", "close"]);
</script>

<style scoped>
.topic-filter-panel {
  gap: var(--ds-space-4);
}

.topic-filter-panel__head,
.topic-filter-panel__actions {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--ds-space-3);
}

.topic-filter-panel__title,
.topic-filter-panel__section-head h4 {
  margin: 0;
  color: var(--ds-color-text-primary);
}

.topic-filter-panel__description {
  margin: var(--ds-space-1) 0 0;
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
  line-height: 1.6;
}

.topic-filter-panel__close {
  border: none;
  background: transparent;
  color: var(--ds-color-brand-primary);
  cursor: pointer;
}

.topic-filter-panel__section {
  display: grid;
  gap: var(--ds-space-3);
}

.topic-filter-panel__actions {
  align-items: center;
}

.topic-filter-panel__chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-2);
}

.topic-filter-panel__chip {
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

.topic-filter-panel__chip--active {
  border-color: var(--ds-color-brand-primary);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 8%, white);
  color: var(--ds-color-brand-primary);
}
</style>
