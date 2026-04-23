<template>
  <DsCard class="workspace-status-search-toolbar">
    <div class="workspace-status-search-toolbar__tabs">
      <button
        v-for="item in statusItems"
        :key="item.key"
        class="workspace-status-search-toolbar__tab"
        :class="{ 'workspace-status-search-toolbar__tab--active': item.key === activeStatus }"
        type="button"
        @click="$emit('changeStatus', item.key)"
      >
        <span>{{ item.label }}</span>
        <em v-if="item.count != null">{{ item.count }}</em>
      </button>
    </div>

    <div class="workspace-status-search-toolbar__search">
      <input
        :value="keyword"
        :placeholder="placeholder"
        type="text"
        @input="$emit('update:keyword', $event.target.value)"
        @keydown.enter="$emit('search')"
      />
      <div class="workspace-status-search-toolbar__actions">
        <DsButton
          v-if="keyword"
          label="清空"
          variant="ghost"
          size="sm"
          @click="$emit('clear')"
        />
        <DsButton label="搜索" size="sm" @click="$emit('search')" />
      </div>
    </div>
  </DsCard>
</template>

<script setup lang="ts">
import { DsButton, DsCard } from "@/design-system";

withDefaults(
  defineProps<{
    statusItems: Array<{
      key: string;
      label: string;
      count?: number;
    }>;
    activeStatus: string;
    keyword: string;
    placeholder?: string;
  }>(),
  {
    placeholder: "请输入搜索关键字"
  }
);

defineEmits<{
  (event: "changeStatus", value: string): void;
  (event: "update:keyword", value: string): void;
  (event: "search"): void;
  (event: "clear"): void;
}>();
</script>

<style scoped>
.workspace-status-search-toolbar {
  display: grid;
  gap: var(--ds-space-4);
}

.workspace-status-search-toolbar__tabs,
.workspace-status-search-toolbar__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-2);
}

.workspace-status-search-toolbar__tab {
  display: inline-flex;
  align-items: center;
  gap: var(--ds-space-2);
  min-height: 2.25rem;
  padding: 0 var(--ds-space-3);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-pill);
  background: var(--ds-color-bg-surface);
  color: var(--ds-color-text-secondary);
  cursor: pointer;
}

.workspace-status-search-toolbar__tab--active {
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 32%, white);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 10%, white);
  color: var(--ds-color-brand-primary);
}

.workspace-status-search-toolbar__tab em {
  font-style: normal;
  opacity: 0.82;
}

.workspace-status-search-toolbar__search {
  display: grid;
  gap: var(--ds-space-3);
}

.workspace-status-search-toolbar__search input {
  width: 100%;
  min-height: 2.75rem;
  padding: 0 var(--ds-space-4);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-pill);
  background: var(--ds-color-bg-muted);
  color: var(--ds-color-text-primary);
}

@media (min-width: 768px) {
  .workspace-status-search-toolbar__search {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
  }

  .workspace-status-search-toolbar__actions {
    justify-content: flex-end;
  }
}
</style>
