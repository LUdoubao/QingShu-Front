<template>
  <DsCard class="workspace-status-search-toolbar" variant="workspace" density="compact">
    <div class="workspace-status-search-toolbar__tabs">
      <DsTag
        v-for="item in statusItems"
        :key="item.key"
        class="workspace-status-search-toolbar__tab"
        :tone="item.key === activeStatus ? 'info' : 'neutral'"
        @click="$emit('changeStatus', item.key)"
      >
        <span>{{ item.label }}</span>
        <em v-if="item.count != null">{{ item.count }}</em>
      </DsTag>
    </div>

    <div class="workspace-status-search-toolbar__search">
      <DsSearchField
        :model-value="keyword"
        :placeholder="placeholder"
        size="lg"
        clearable
        leading-icon="⌕"
        action-text=""
        @update:model-value="$emit('update:keyword', $event)"
        @clear="$emit('clear')"
        @search="$emit('search')"
      >
        <template #suffix>
          <DsButton label="搜索" size="sm" @click="$emit('search')" />
        </template>
      </DsSearchField>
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
import { DsButton, DsCard, DsSearchField, DsTag } from "@/design-system";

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
  gap: var(--ds-space-2);
  cursor: pointer;
}

.workspace-status-search-toolbar__tab em {
  font-style: normal;
  opacity: 0.82;
}

.workspace-status-search-toolbar__search {
  display: grid;
  gap: var(--ds-space-3);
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
