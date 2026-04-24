<template>
  <DsModal :open="open" :title="title" @close="$emit('close')">
    <div class="selector-dialog">
      <div class="selector-dialog__toolbar">
        <div class="selector-dialog__search">
          <input
            v-model="keyword"
            :placeholder="placeholder"
            type="text"
          >
          <button v-if="keyword" class="selector-dialog__clear" type="button" @click="keyword = ''">清空</button>
        </div>
        <span class="selector-dialog__meta">已选 {{ selected.length }}/{{ maxSelect }}</span>
      </div>

      <div v-if="canCreateFromKeyword" class="selector-dialog__create">
        <DsButton
          :label="creating ? `创建${optionLabel}中...` : `创建${optionLabel}“${keyword.trim()}”`"
          variant="secondary"
          size="sm"
          :busy="creating"
          @click="createFromKeyword"
        />
      </div>

      <div v-if="loading" class="selector-dialog__loading">
        <DsSkeleton height="3rem" />
        <DsSkeleton height="3rem" />
        <DsSkeleton height="3rem" />
      </div>

      <div v-else-if="options.length" class="selector-dialog__list">
        <button
          v-for="option in options"
          :key="option.id"
          class="selector-dialog__item"
          :class="{ 'selector-dialog__item--active': isSelected(option.id) }"
          type="button"
          @click="toggleOption(option)"
        >
          <span class="selector-dialog__item-name">{{ option.name }}</span>
          <span class="selector-dialog__item-mark">{{ isSelected(option.id) ? "已选" : "选择" }}</span>
        </button>
      </div>

      <DsEmptyState
        v-else
        :title="`暂无${optionLabel}`"
        :description="keyword ? `没有找到和“${keyword}”相关的${optionLabel}` : `换个关键词试试，或者稍后再来。`"
      />
    </div>

    <template #footer>
      <div class="selector-dialog__footer">
        <DsButton label="取消" variant="secondary" @click="$emit('close')" />
        <DsButton :label="`确认${optionLabel}`" @click="confirmSelection" />
      </div>
    </template>
  </DsModal>
</template>

<script setup lang="ts">
import { onBeforeUnmount, watch } from "vue";
import { DsButton, DsEmptyState, DsModal, DsSkeleton } from "@/design-system";
import type { QuoteTagModel } from "@/entities/quote/model";
import { useQuoteOptionSelector } from "@/features/quote-editor/useQuoteOptionSelector";

const props = withDefaults(
  defineProps<{
    open?: boolean;
    title?: string;
    optionLabel?: string;
    placeholder?: string;
    maxSelect?: number;
    initialSelection?: QuoteTagModel[];
    initialIds?: Array<number | string>;
    fetchOptions: (keyword?: string) => Promise<QuoteTagModel[]>;
    fetchByIds?: (ids: Array<number | string>) => Promise<QuoteTagModel[]>;
    createOption?: (name: string) => Promise<QuoteTagModel>;
  }>(),
  {
    open: false,
    title: "",
    optionLabel: "选项",
    placeholder: "",
    maxSelect: 1,
    initialSelection: () => [],
    initialIds: () => []
  }
);

const emit = defineEmits<{
  (event: "close"): void;
  (event: "confirm", value: QuoteTagModel[]): void;
}>();

const {
  keyword,
  options,
  selected,
  loading,
  creating,
  canCreateFromKeyword,
  setSelected,
  isSelected,
  toggleOption,
  loadOptions,
  hydrateSelection,
  createFromKeyword
} = useQuoteOptionSelector({
  maxSelect: props.maxSelect,
  optionLabel: props.optionLabel,
  fetchOptions: props.fetchOptions,
  fetchByIds: props.fetchByIds,
  createOption: props.createOption
});

let searchTimer: number | null = null;

const initialize = async () => {
  keyword.value = "";
  await loadOptions("");

  if (props.initialSelection.length) {
    setSelected(props.initialSelection);
    return;
  }

  await hydrateSelection(props.initialIds);
};

const confirmSelection = () => {
  emit("confirm", selected.value);
  emit("close");
};

watch(
  () => props.open,
  (open) => {
    if (open) {
      void initialize();
      return;
    }

    if (searchTimer) {
      window.clearTimeout(searchTimer);
      searchTimer = null;
    }
  }
);

watch(keyword, (nextKeyword) => {
  if (!props.open) return;

  if (searchTimer) {
    window.clearTimeout(searchTimer);
  }

  searchTimer = window.setTimeout(() => {
    void loadOptions(nextKeyword);
  }, 250);
});

onBeforeUnmount(() => {
  if (searchTimer) {
    window.clearTimeout(searchTimer);
  }
});
</script>

<style scoped>
.selector-dialog {
  display: grid;
  gap: var(--ds-space-4);
}

.selector-dialog__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
}

.selector-dialog__search {
  display: flex;
  align-items: center;
  flex: 1 1 16rem;
  min-height: 2.875rem;
  padding: 0 var(--ds-space-3);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-pill);
  background: var(--ds-color-bg-muted);
}

.selector-dialog__search input {
  width: 100%;
  border: none;
  background: transparent;
  color: var(--ds-color-text-primary);
  outline: none;
}

.selector-dialog__clear {
  border: none;
  background: transparent;
  color: var(--ds-color-brand-primary);
  cursor: pointer;
  white-space: nowrap;
}

.selector-dialog__meta {
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}

.selector-dialog__create,
.selector-dialog__loading {
  display: grid;
  gap: var(--ds-space-3);
}

.selector-dialog__list {
  display: grid;
  gap: var(--ds-space-3);
  max-height: 22rem;
  overflow: auto;
  padding-right: var(--ds-space-1);
}

.selector-dialog__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
  padding: var(--ds-space-3) var(--ds-space-4);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-lg);
  background: var(--ds-color-bg-surface);
  cursor: pointer;
  text-align: left;
}

.selector-dialog__item--active {
  border-color: var(--ds-color-brand-primary);
  box-shadow: 0 0 0 1px var(--ds-color-brand-primary);
}

.selector-dialog__item-name {
  color: var(--ds-color-text-primary);
  font-weight: 600;
}

.selector-dialog__item-mark {
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}

.selector-dialog__item--active .selector-dialog__item-mark {
  color: var(--ds-color-brand-primary);
}

.selector-dialog__footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--ds-space-3);
  width: 100%;
}
</style>
