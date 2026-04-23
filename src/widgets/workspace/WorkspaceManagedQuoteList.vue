<template>
  <div class="workspace-managed-quote-list">
    <div v-if="loading" class="workspace-managed-quote-list__loading">
      <DsSkeleton height="12rem" width="100%" />
      <DsSkeleton height="12rem" width="100%" />
    </div>

    <DsEmptyState
      v-else-if="!records.length"
      :title="emptyTitle"
      :description="emptyDescription"
    >
      <template v-if="showEmptyAction" #action>
        <DsButton label="清空筛选" variant="secondary" @click="$emit('clearFilters')" />
      </template>
    </DsEmptyState>

    <template v-else>
      <article
        v-for="quote in records"
        :key="quote.id"
        class="workspace-managed-quote-list__item"
      >
        <div class="workspace-managed-quote-list__head">
          <div class="workspace-managed-quote-list__status-wrap">
            <span class="workspace-managed-quote-list__status" :class="statusClass(quote.status)">
              {{ statusLabel(quote.status) }}
            </span>
            <span v-if="quote.categoryName" class="workspace-managed-quote-list__category">{{ quote.categoryName }}</span>
          </div>
          <time class="workspace-managed-quote-list__time">{{ formatRecordTime(quote.createdTime) }}</time>
        </div>

        <h3 class="workspace-managed-quote-list__title">{{ quote.title || "未命名内容" }}</h3>

        <p class="workspace-managed-quote-list__content">
          {{ quote.content || "暂无内容摘要" }}
        </p>

        <p class="workspace-managed-quote-list__meta">
          <span v-if="quote.author">作者：{{ quote.author }}</span>
          <span v-if="quote.source">来源：《{{ quote.source }}》</span>
          <span v-if="quote.original">原创内容</span>
        </p>

        <div v-if="quote.tags.length" class="workspace-managed-quote-list__tags">
          <span v-for="tag in quote.tags" :key="tag.id"># {{ tag.name }}</span>
        </div>

        <div class="workspace-managed-quote-list__stats">
          <span>浏览 {{ formatMetric(quote.viewCount) }}</span>
          <span>点赞 {{ formatMetric(quote.likeCount) }}</span>
          <span>评论 {{ formatMetric(quote.commentCount) }}</span>
        </div>

        <div class="workspace-managed-quote-list__actions">
          <template v-for="action in getActions(quote)" :key="`${quote.id}-${action.type}`">
            <DsButton
              :label="action.label"
              :variant="action.variant"
              size="sm"
              :busy="isBusy(quote.id, action.type)"
              @click="emit(action.event, quote.id)"
            />
          </template>
        </div>
      </article>
    </template>
  </div>
</template>

<script setup lang="ts">
import { DsButton, DsEmptyState, DsSkeleton } from "@/design-system";
import type { WorkspaceManagedQuoteModel } from "@/entities/quote/model";
import { formatDate } from "@/shared/lib/time";

type ManagedQuoteMode = "article" | "manager";
type ActionType = "edit" | "detail" | "analytics" | "delete" | "offline" | "online";

const props = withDefaults(
  defineProps<{
    records: WorkspaceManagedQuoteModel[];
    mode?: ManagedQuoteMode;
    loading?: boolean;
    emptyTitle?: string;
    emptyDescription?: string;
    pendingActionId?: number | string | null;
    pendingActionType?: string;
    showEmptyAction?: boolean;
  }>(),
  {
    mode: "article",
    loading: false,
    emptyTitle: "暂无内容",
    emptyDescription: "当前筛选条件下没有找到可展示的内容。",
    pendingActionId: null,
    pendingActionType: "",
    showEmptyAction: false
  }
);

const emit = defineEmits<{
  (event: "edit", quoteId: number | string): void;
  (event: "detail", quoteId: number | string): void;
  (event: "analytics", quoteId: number | string): void;
  (event: "delete", quoteId: number | string): void;
  (event: "offline", quoteId: number | string): void;
  (event: "online", quoteId: number | string): void;
  (event: "clearFilters"): void;
}>();

const formatMetric = (value: number) => new Intl.NumberFormat("zh-CN").format(value);

const formatRecordTime = (value?: string) => {
  if (!value) return "未知时间";
  return formatDate(value, "YYYY-MM-DD HH:mm");
};

const statusLabel = (status: number) => {
  const map: Record<number, string> = {
    0: "审核中",
    1: "已发布",
    2: "已屏蔽",
    3: "草稿",
    4: "未通过",
    5: "已下架"
  };

  return map[status] || "未知状态";
};

const statusClass = (status: number) => {
  const map: Record<number, string> = {
    0: "workspace-managed-quote-list__status--pending",
    1: "workspace-managed-quote-list__status--success",
    2: "workspace-managed-quote-list__status--muted",
    3: "workspace-managed-quote-list__status--draft",
    4: "workspace-managed-quote-list__status--danger",
    5: "workspace-managed-quote-list__status--warning"
  };

  return map[status] || "workspace-managed-quote-list__status--muted";
};

const isBusy = (quoteId: number | string, actionType: ActionType) =>
  String(props.pendingActionId) === String(quoteId) && props.pendingActionType === actionType;

const getActions = (quote: WorkspaceManagedQuoteModel) => {
  if (props.mode === "manager") {
    return [
      { type: "edit", event: "edit" as const, label: "编辑", variant: "secondary" as const },
      { type: "delete", event: "delete" as const, label: "删除", variant: "danger" as const }
    ];
  }

  const actions: Array<{
    type: ActionType;
    event: "edit" | "detail" | "analytics" | "delete" | "offline" | "online";
    label: string;
    variant: "primary" | "secondary" | "ghost" | "danger";
  }> = [];

  if ([1, 3, 4, 5].includes(quote.status)) {
    actions.push({ type: "edit", event: "edit", label: "编辑", variant: "secondary" });
  }

  if (quote.status === 1) {
    actions.push({ type: "detail", event: "detail", label: "详情", variant: "ghost" });
    actions.push({ type: "analytics", event: "analytics", label: "数据分析", variant: "ghost" });
    actions.push({ type: "offline", event: "offline", label: "下架", variant: "danger" });
  }

  if (quote.status === 5) {
    actions.push({ type: "online", event: "online", label: "重新上架", variant: "primary" });
  }

  if ([1, 2, 3, 4, 5].includes(quote.status)) {
    actions.push({ type: "delete", event: "delete", label: "删除", variant: "danger" });
  }

  return actions;
};
</script>

<style scoped>
.workspace-managed-quote-list,
.workspace-managed-quote-list__loading {
  display: grid;
  gap: var(--ds-space-4);
}

.workspace-managed-quote-list__item {
  display: grid;
  gap: var(--ds-space-3);
  padding: var(--ds-space-5);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: var(--ds-color-bg-surface);
  box-shadow: var(--ds-shadow-sm);
}

.workspace-managed-quote-list__head,
.workspace-managed-quote-list__status-wrap,
.workspace-managed-quote-list__stats,
.workspace-managed-quote-list__actions,
.workspace-managed-quote-list__tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-2);
}

.workspace-managed-quote-list__head {
  align-items: center;
  justify-content: space-between;
}

.workspace-managed-quote-list__status,
.workspace-managed-quote-list__category,
.workspace-managed-quote-list__tags span {
  display: inline-flex;
  align-items: center;
  min-height: 1.75rem;
  padding: 0 var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  font-size: var(--ds-font-size-xs);
}

.workspace-managed-quote-list__status--pending {
  background: color-mix(in srgb, var(--ds-color-warning) 14%, white);
  color: #9a6700;
}

.workspace-managed-quote-list__status--success {
  background: color-mix(in srgb, var(--ds-color-success) 12%, white);
  color: var(--ds-color-success);
}

.workspace-managed-quote-list__status--muted {
  background: var(--ds-color-bg-muted);
  color: var(--ds-color-text-secondary);
}

.workspace-managed-quote-list__status--draft {
  background: color-mix(in srgb, var(--ds-color-info) 12%, white);
  color: var(--ds-color-info);
}

.workspace-managed-quote-list__status--danger {
  background: color-mix(in srgb, var(--ds-color-danger) 12%, white);
  color: var(--ds-color-danger);
}

.workspace-managed-quote-list__status--warning {
  background: color-mix(in srgb, var(--ds-color-warning) 12%, white);
  color: #a16207;
}

.workspace-managed-quote-list__category,
.workspace-managed-quote-list__tags span {
  background: var(--ds-color-bg-muted);
  color: var(--ds-color-text-secondary);
}

.workspace-managed-quote-list__title,
.workspace-managed-quote-list__content,
.workspace-managed-quote-list__meta {
  margin: 0;
}

.workspace-managed-quote-list__title {
  font-size: var(--ds-font-size-xl);
  color: var(--ds-color-text-primary);
}

.workspace-managed-quote-list__content,
.workspace-managed-quote-list__meta,
.workspace-managed-quote-list__stats,
.workspace-managed-quote-list__time {
  color: var(--ds-color-text-secondary);
  line-height: var(--ds-line-height-lg);
}

.workspace-managed-quote-list__content {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}

.workspace-managed-quote-list__actions {
  padding-top: var(--ds-space-2);
}
</style>
