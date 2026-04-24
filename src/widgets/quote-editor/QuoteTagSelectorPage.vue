<template>
  <div class="tag-selector-page">
    <AppTopNav v-if="!isMobile" class="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur" />

    <header v-else class="tag-selector-page__mobile-header">
      <button class="tag-selector-page__ghost-button" type="button" @click="handleClose">返回</button>
      <div class="tag-selector-page__mobile-title">选择标签</div>
      <DsButton label="完成" size="sm" @click="confirmSelection" />
    </header>

    <main class="tag-selector-page__main" :class="{ 'tag-selector-page__main--mobile': isMobile }">
      <div class="tag-selector-page__container">
        <section class="tag-selector-page__hero">
          <div>
            <p class="tag-selector-page__eyebrow">兼容选择页</p>
            <h1>标签选择</h1>
            <p>该页保留给旧链路回跳使用，内部已切到新的标签选择状态与数据接口。</p>
          </div>
          <div class="tag-selector-page__hero-meta">已选 {{ selected.length }}/3</div>
        </section>

        <DsCard title="筛选标签" description="输入关键词快速检索，必要时可直接创建新标签。">
          <div class="tag-selector-page__search-row">
            <div class="tag-selector-page__search">
              <input
                v-model="keyword"
                placeholder="搜索标签"
                type="text"
              >
              <button v-if="keyword" class="tag-selector-page__clear" type="button" @click="keyword = ''">清空</button>
            </div>
            <DsButton
              v-if="canCreateFromKeyword"
              :label="creating ? '创建中...' : `创建“${keyword.trim()}”`"
              variant="secondary"
              :busy="creating"
              @click="createFromKeyword"
            />
          </div>

          <div v-if="selected.length" class="tag-selector-page__selected">
            <button
              v-for="item in selected"
              :key="item.id"
              class="tag-selector-page__chip"
              type="button"
              @click="removeSelected(item.id)"
            >
              # {{ item.name }}
            </button>
          </div>

          <div v-if="loading" class="tag-selector-page__loading">
            <DsSkeleton height="3rem" />
            <DsSkeleton height="3rem" />
            <DsSkeleton height="3rem" />
          </div>

          <div v-else-if="options.length" class="tag-selector-page__list">
            <button
              v-for="option in options"
              :key="option.id"
              class="tag-selector-page__item"
              :class="{ 'tag-selector-page__item--active': isSelected(option.id) }"
              type="button"
              @click="toggleOption(option)"
            >
              <span>{{ option.name }}</span>
              <span>{{ isSelected(option.id) ? "已选" : "选择" }}</span>
            </button>
          </div>

          <DsEmptyState
            v-else
            title="暂无匹配标签"
            :description="keyword ? `没有找到和“${keyword}”相关的标签` : '换个关键词再试试。'"
          />

          <template #footer>
            <div class="tag-selector-page__footer">
              <DsButton label="取消" variant="secondary" @click="handleClose" />
              <DsButton label="确认并返回" @click="confirmSelection" />
            </div>
          </template>
        </DsCard>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { DsButton, DsCard, DsEmptyState, DsSkeleton } from "@/design-system";
import { createTagOption, fetchTagOptions, fetchTagOptionsByIds } from "@/entities/tag/api";
import { useQuoteOptionSelector } from "@/features/quote-editor/useQuoteOptionSelector";
import { useResponsiveDevice } from "@/shared/lib/device";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";

const route = useRoute();
const router = useRouter();
const { isMobile } = useResponsiveDevice();

const {
  keyword,
  options,
  selected,
  selectedIds,
  loading,
  creating,
  canCreateFromKeyword,
  removeSelected,
  isSelected,
  toggleOption,
  loadOptions,
  hydrateSelection,
  createFromKeyword
} = useQuoteOptionSelector({
  maxSelect: 3,
  optionLabel: "标签",
  fetchOptions: fetchTagOptions,
  fetchByIds: fetchTagOptionsByIds,
  createOption: createTagOption
});

let searchTimer: number | null = null;

const parseIds = (value: unknown) => {
  if (typeof value !== "string" || !value.trim()) return [];

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
};

const initialize = async () => {
  await loadOptions("");
  await hydrateSelection(parseIds(route.query.selectedTags));
};

const handleClose = async () => {
  await router.back();
};

const confirmSelection = async () => {
  const quoteId = route.query.quoteId;
  const targetPath = typeof quoteId === "string" && quoteId ? `/quotes/edit/${quoteId}` : "/quotes/create";

  await router.replace({
    path: targetPath,
    query: {
      tags: JSON.stringify(selectedIds.value)
    }
  });
};

watch(keyword, (nextKeyword) => {
  if (searchTimer) {
    window.clearTimeout(searchTimer);
  }

  searchTimer = window.setTimeout(() => {
    void loadOptions(nextKeyword);
  }, 250);
});

onMounted(() => {
  void initialize();
});

onBeforeUnmount(() => {
  if (searchTimer) {
    window.clearTimeout(searchTimer);
  }
});
</script>

<style scoped>
.tag-selector-page {
  min-height: 100vh;
  background: var(--ds-color-bg-app);
}

.tag-selector-page__mobile-header {
  position: sticky;
  top: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
  padding: var(--ds-space-3) var(--ds-space-4);
  border-bottom: 1px solid var(--ds-color-border-default);
  background: color-mix(in srgb, var(--ds-color-bg-surface) 95%, white);
}

.tag-selector-page__ghost-button {
  border: none;
  background: transparent;
  color: var(--ds-color-text-secondary);
  cursor: pointer;
}

.tag-selector-page__mobile-title {
  font-weight: 700;
  color: var(--ds-color-text-primary);
}

.tag-selector-page__main {
  padding: var(--ds-space-6) var(--ds-space-4);
}

.tag-selector-page__main--mobile {
  padding-top: var(--ds-space-4);
}

.tag-selector-page__container {
  width: min(100%, 56rem);
  margin: 0 auto;
}

.tag-selector-page__hero {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: var(--ds-space-4);
  margin-bottom: var(--ds-space-5);
  padding: var(--ds-space-5);
  border-radius: var(--ds-radius-2xl);
  background: linear-gradient(135deg, color-mix(in srgb, var(--ds-color-brand-primary) 88%, white), #0f172a);
  color: var(--ds-color-text-inverse);
}

.tag-selector-page__hero h1 {
  margin: var(--ds-space-2) 0 0;
  font-size: clamp(1.875rem, 4vw, 2.5rem);
}

.tag-selector-page__hero p {
  margin: var(--ds-space-2) 0 0;
  max-width: 34rem;
  color: color-mix(in srgb, var(--ds-color-text-inverse) 82%, white);
  line-height: 1.7;
}

.tag-selector-page__eyebrow,
.tag-selector-page__hero-meta {
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  padding: 0 var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  background: rgba(255, 255, 255, 0.16);
  font-size: var(--ds-font-size-sm);
}

.tag-selector-page__search-row {
  display: grid;
  gap: var(--ds-space-3);
}

.tag-selector-page__search {
  display: flex;
  align-items: center;
  min-height: 2.875rem;
  padding: 0 var(--ds-space-3);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-pill);
  background: var(--ds-color-bg-muted);
}

.tag-selector-page__search input {
  width: 100%;
  border: none;
  background: transparent;
  outline: none;
  color: var(--ds-color-text-primary);
}

.tag-selector-page__clear {
  border: none;
  background: transparent;
  color: var(--ds-color-brand-primary);
  cursor: pointer;
}

.tag-selector-page__selected {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-2);
  margin-top: var(--ds-space-4);
}

.tag-selector-page__chip {
  border: 1px solid color-mix(in srgb, var(--ds-color-brand-primary) 20%, white);
  border-radius: var(--ds-radius-pill);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 10%, white);
  color: var(--ds-color-brand-primary);
  padding: var(--ds-space-1) var(--ds-space-3);
  cursor: pointer;
}

.tag-selector-page__loading,
.tag-selector-page__list {
  display: grid;
  gap: var(--ds-space-3);
  margin-top: var(--ds-space-4);
}

.tag-selector-page__item {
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

.tag-selector-page__item--active {
  border-color: var(--ds-color-brand-primary);
  box-shadow: 0 0 0 1px var(--ds-color-brand-primary);
  color: var(--ds-color-brand-primary);
}

.tag-selector-page__footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--ds-space-3);
  width: 100%;
}
</style>
