<template>
  <section class="global-search-panel">
    <div v-if="showHistory" class="global-search-panel__section">
      <div class="global-search-panel__header">
        <h2 class="global-search-panel__title">搜索历史</h2>
        <button class="global-search-panel__clear-btn" @click="$emit('clear-history')">
          <i class="iconfont icon-shanchu"></i>
          <span>清空</span>
        </button>
      </div>

      <div v-if="history.length" class="global-search-panel__tags">
        <button
          v-for="item in history"
          :key="item.id || item.keyword"
          class="global-search-panel__tag"
          :title="item.keyword"
          @click="$emit('select-keyword', item.keyword)"
        >
          {{ item.keyword }}
        </button>
      </div>

      <div v-else class="global-search-panel__empty">暂无搜索历史</div>
    </div>

    <div v-else-if="showSuggestions" class="global-search-panel__section">
      <div v-if="loading" class="global-search-panel__loading">正在获取建议...</div>
      <div v-else-if="suggestions.length" class="global-search-panel__suggestions">
        <button
          v-for="item in suggestions"
          :key="`${item.type}-${item.content}`"
          class="global-search-panel__suggestion-item"
          @click="$emit('select-keyword', item.content)"
        >
          <div class="global-search-panel__suggestion-content">
            <span class="global-search-panel__type-tag" :class="getTagClass(item.type)">
              {{ item.typeText }}
            </span>
            <span class="global-search-panel__suggestion-text">
              <span
                v-for="(part, index) in item.highlightedContent"
                :key="index"
                :class="part.highlight ? 'global-search-panel__highlight' : ''"
              >
                {{ part.text }}
              </span>
            </span>
          </div>
          <i class="iconfont icon-youjiantou global-search-panel__arrow"></i>
        </button>
      </div>
      <div v-else class="global-search-panel__empty">暂无相关建议</div>
    </div>
  </section>
</template>

<script setup>
defineEmits(["clear-history", "select-keyword"]);

defineProps({
  showHistory: {
    type: Boolean,
    default: false
  },
  showSuggestions: {
    type: Boolean,
    default: false
  },
  loading: {
    type: Boolean,
    default: false
  },
  history: {
    type: Array,
    default: () => []
  },
  suggestions: {
    type: Array,
    default: () => []
  }
});

const getTagClass = (type) => {
  if (type === "quote") return "global-search-panel__type-tag--quote";
  if (type === "tag") return "global-search-panel__type-tag--tag";
  if (type === "category") return "global-search-panel__type-tag--category";
  return "global-search-panel__type-tag--default";
};
</script>

<style scoped>
.global-search-panel {
  display: grid;
  gap: 0;
}

.global-search-panel__section {
  padding: 1rem;
}

.global-search-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--ds-feed-border);
}

.global-search-panel__title {
  margin: 0;
  font-size: 0.875rem;
  font-weight: var(--ds-font-weight-semibold);
  color: var(--ds-color-text-primary);
}

.global-search-panel__clear-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.375rem 0.625rem;
  border: 1px solid transparent;
  border-radius: var(--ds-radius-md);
  background: transparent;
  color: var(--ds-color-text-muted);
  cursor: pointer;
  font-size: 0.75rem;
  font-weight: var(--ds-font-weight-medium);
  transition:
    background-color var(--ds-motion-fast) var(--ds-ease-standard),
    color var(--ds-motion-fast) var(--ds-ease-standard),
    border-color var(--ds-motion-fast) var(--ds-ease-standard);
}

.global-search-panel__clear-btn:hover {
  background: color-mix(in srgb, var(--ds-color-danger) 8%, white);
  color: var(--ds-color-danger);
  border-color: color-mix(in srgb, var(--ds-color-danger) 20%, transparent);
}

.global-search-panel__clear-btn i {
  font-size: 0.75rem;
}

.global-search-panel__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.global-search-panel__tag {
  max-width: 100%;
  min-height: 2rem;
  padding: 0 0.875rem;
  border: 1px solid color-mix(in srgb, var(--ds-feed-border) 80%, white);
  border-radius: var(--ds-radius-pill);
  background: color-mix(in srgb, var(--ds-color-bg-muted) 60%, white);
  color: var(--ds-color-text-secondary);
  cursor: pointer;
  font-size: 0.8125rem;
  font-weight: var(--ds-font-weight-medium);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition:
    background-color var(--ds-motion-fast) var(--ds-ease-standard),
    border-color var(--ds-motion-fast) var(--ds-ease-standard),
    color var(--ds-motion-fast) var(--ds-ease-standard),
    transform var(--ds-motion-fast) var(--ds-ease-standard);
}

.global-search-panel__tag:hover {
  background: color-mix(in srgb, var(--ds-color-brand-primary) 8%, white);
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 24%, var(--ds-color-border-default));
  color: var(--ds-color-brand-primary);
  transform: translateY(-1px);
}

.global-search-panel__tag:active {
  transform: translateY(0);
}

.global-search-panel__suggestions {
  display: grid;
  gap: 0;
}

.global-search-panel__suggestion-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 0.875rem 1rem;
  border: none;
  border-bottom: 1px solid var(--ds-feed-border);
  background: transparent;
  cursor: pointer;
  text-align: left;
  transition: background-color var(--ds-motion-fast) var(--ds-ease-standard);
}

.global-search-panel__suggestion-item:last-child {
  border-bottom: none;
}

.global-search-panel__suggestion-item:hover {
  background: color-mix(in srgb, var(--ds-color-brand-primary) 6%, white);
}

.global-search-panel__suggestion-content {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  min-width: 0;
  flex: 1;
}

.global-search-panel__type-tag {
  flex-shrink: 0;
  min-width: 3.5rem;
  padding: 0.25rem 0.625rem;
  border-radius: var(--ds-radius-pill);
  font-size: 0.6875rem;
  font-weight: var(--ds-font-weight-semibold);
  text-align: center;
}

.global-search-panel__type-tag--quote {
  background: color-mix(in srgb, var(--ds-color-danger) 10%, white);
  color: var(--ds-color-danger);
}

.global-search-panel__type-tag--tag {
  background: color-mix(in srgb, #0ea5e9 10%, white);
  color: #0ea5e9;
}

.global-search-panel__type-tag--category {
  background: color-mix(in srgb, #f59e0b 10%, white);
  color: #d97706;
}

.global-search-panel__type-tag--default {
  background: color-mix(in srgb, var(--ds-color-bg-muted) 80%, white);
  color: var(--ds-color-text-muted);
}

.global-search-panel__suggestion-text {
  min-width: 0;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.8125rem;
  color: var(--ds-color-text-primary);
}

.global-search-panel__highlight {
  font-weight: var(--ds-font-weight-semibold);
  color: var(--ds-color-danger);
}

.global-search-panel__arrow {
  flex-shrink: 0;
  margin-left: 0.5rem;
  color: var(--ds-color-text-muted);
  font-size: 0.875rem;
  transition: color var(--ds-motion-fast) var(--ds-ease-standard);
}

.global-search-panel__suggestion-item:hover .global-search-panel__arrow {
  color: var(--ds-color-brand-primary);
}

.global-search-panel__loading,
.global-search-panel__empty {
  padding: 2rem 1rem;
  text-align: center;
  color: var(--ds-color-text-muted);
  font-size: 0.8125rem;
}
</style>
