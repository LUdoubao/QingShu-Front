<template>
  <div class="workspace-verify-quote-list">
    <div v-if="loading" class="workspace-verify-quote-list__loading">
      <DsSkeleton height="14rem" width="100%" />
      <DsSkeleton height="14rem" width="100%" />
    </div>

    <DsEmptyState
      v-else-if="!records.length"
      title="暂无待审核内容"
      description="当前没有需要处理的引文内容，稍后再来看看。"
    />

    <template v-else>
      <article
        v-for="quote in records"
        :key="quote.id"
        class="workspace-verify-quote-list__item"
      >
        <div class="workspace-verify-quote-list__head">
          <div class="workspace-verify-quote-list__badges">
            <span v-if="quote.categoryName" class="workspace-verify-quote-list__badge">{{ quote.categoryName }}</span>
            <span class="workspace-verify-quote-list__badge workspace-verify-quote-list__badge--warning">待审核</span>
          </div>
          <time class="workspace-verify-quote-list__time">{{ formatRecordTime(quote.createdTime) }}</time>
        </div>

        <p class="workspace-verify-quote-list__content">{{ quote.content }}</p>

        <p class="workspace-verify-quote-list__meta">
          <span v-if="quote.author">作者：{{ quote.author }}</span>
          <span v-if="quote.source">来源：《{{ quote.source }}》</span>
        </p>

        <div v-if="quote.tags.length" class="workspace-verify-quote-list__tags">
          <span v-for="tag in quote.tags" :key="tag.id"># {{ tag.name }}</span>
        </div>

        <div class="workspace-verify-quote-list__actions">
          <DsButton
            label="拒绝"
            variant="secondary"
            size="sm"
            :busy="isBusy(quote.id, 'reject')"
            @click="$emit('reject', quote.id)"
          />
          <DsButton
            label="通过"
            size="sm"
            :busy="isBusy(quote.id, 'approve')"
            @click="$emit('approve', quote.id)"
          />
        </div>
      </article>
    </template>
  </div>
</template>

<script setup lang="ts">
import { DsButton, DsEmptyState, DsSkeleton } from "@/design-system";
import type { VerifyQuoteRecordModel } from "@/entities/quote/model";
import { formatDate } from "@/shared/lib/time";

const props = withDefaults(
  defineProps<{
    records: VerifyQuoteRecordModel[];
    loading?: boolean;
    processingId?: number | string | null;
    processingAction?: string;
  }>(),
  {
    loading: false,
    processingId: null,
    processingAction: ""
  }
);

defineEmits<{
  (event: "approve", quoteId: number | string): void;
  (event: "reject", quoteId: number | string): void;
}>();

const formatRecordTime = (value?: string) => {
  if (!value) return "未知时间";
  return formatDate(value, "YYYY-MM-DD HH:mm");
};

const isBusy = (quoteId: number | string, action: "approve" | "reject") =>
  String(props.processingId) === String(quoteId) && props.processingAction === action;
</script>

<style scoped>
.workspace-verify-quote-list,
.workspace-verify-quote-list__loading {
  display: grid;
  gap: var(--ds-space-4);
}

.workspace-verify-quote-list__item {
  display: grid;
  gap: var(--ds-space-3);
  padding: var(--ds-space-5);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: var(--ds-color-bg-surface);
  box-shadow: var(--ds-shadow-sm);
}

.workspace-verify-quote-list__head,
.workspace-verify-quote-list__badges,
.workspace-verify-quote-list__tags,
.workspace-verify-quote-list__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-2);
}

.workspace-verify-quote-list__head {
  align-items: center;
  justify-content: space-between;
}

.workspace-verify-quote-list__badge,
.workspace-verify-quote-list__tags span {
  display: inline-flex;
  align-items: center;
  min-height: 1.75rem;
  padding: 0 var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  font-size: var(--ds-font-size-xs);
  background: var(--ds-color-bg-muted);
  color: var(--ds-color-text-secondary);
}

.workspace-verify-quote-list__badge--warning {
  background: color-mix(in srgb, var(--ds-color-warning) 14%, white);
  color: #9a6700;
}

.workspace-verify-quote-list__content,
.workspace-verify-quote-list__meta {
  margin: 0;
}

.workspace-verify-quote-list__content {
  font-size: var(--ds-font-size-lg);
  line-height: var(--ds-line-height-lg);
  color: var(--ds-color-text-primary);
}

.workspace-verify-quote-list__meta,
.workspace-verify-quote-list__time {
  color: var(--ds-color-text-secondary);
}
</style>
