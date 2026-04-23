<template>
  <DsCard title="近期发布" description="最近 5 条内容会在这里汇总展示，便于快速查看当前发布节奏。">
    <div v-if="records.length" class="workspace-recent-quote-list">
      <article v-for="record in records" :key="record.id" class="workspace-recent-quote-list__item">
        <div class="workspace-recent-quote-list__head">
          <div class="workspace-recent-quote-list__title-wrap">
            <span class="workspace-recent-quote-list__status" :class="statusClass(record.status)">
              {{ statusLabel(record.status) }}
            </span>
            <h3 class="workspace-recent-quote-list__title">{{ record.title || "未命名内容" }}</h3>
          </div>
          <time class="workspace-recent-quote-list__time">
            {{ formatRecordTime(record.createdTime) }}
          </time>
        </div>

        <p class="workspace-recent-quote-list__content">
          {{ record.content || "暂无内容摘要" }}
        </p>

        <div class="workspace-recent-quote-list__meta">
          <span>浏览 {{ formatMetric(record.viewCount) }}</span>
          <span>点赞 {{ formatMetric(record.likeCount) }}</span>
          <span>评论 {{ formatMetric(record.commentCount) }}</span>
        </div>
      </article>
    </div>

    <DsEmptyState
      v-else
      title="还没有近期发布"
      description="发布新的内容后，这里会展示最近的创作记录和互动表现。"
    />
  </DsCard>
</template>

<script setup lang="ts">
import { DsCard, DsEmptyState } from "@/design-system";
import type { CreatorQuoteRecordModel } from "@/entities/quote/model";
import { formatDate } from "@/shared/lib/time";

defineProps<{
  records: CreatorQuoteRecordModel[];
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
    0: "workspace-recent-quote-list__status--pending",
    1: "workspace-recent-quote-list__status--success",
    2: "workspace-recent-quote-list__status--muted",
    3: "workspace-recent-quote-list__status--draft",
    4: "workspace-recent-quote-list__status--danger",
    5: "workspace-recent-quote-list__status--warning"
  };

  return map[status] || "workspace-recent-quote-list__status--muted";
};
</script>

<style scoped>
.workspace-recent-quote-list {
  display: grid;
  gap: var(--ds-space-4);
}

.workspace-recent-quote-list__item {
  display: grid;
  gap: var(--ds-space-3);
  padding: var(--ds-space-4);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: color-mix(in srgb, var(--ds-color-bg-surface) 92%, white);
}

.workspace-recent-quote-list__head,
.workspace-recent-quote-list__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
}

.workspace-recent-quote-list__title-wrap {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ds-space-2);
}

.workspace-recent-quote-list__status {
  display: inline-flex;
  align-items: center;
  min-height: 1.75rem;
  padding: 0 var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  font-size: var(--ds-font-size-xs);
  font-weight: 600;
}

.workspace-recent-quote-list__status--pending {
  background: color-mix(in srgb, var(--ds-color-warning) 12%, white);
  color: #9a6700;
}

.workspace-recent-quote-list__status--success {
  background: color-mix(in srgb, var(--ds-color-success) 12%, white);
  color: var(--ds-color-success);
}

.workspace-recent-quote-list__status--muted {
  background: var(--ds-color-bg-muted);
  color: var(--ds-color-text-secondary);
}

.workspace-recent-quote-list__status--draft {
  background: color-mix(in srgb, var(--ds-color-info) 12%, white);
  color: var(--ds-color-info);
}

.workspace-recent-quote-list__status--danger {
  background: color-mix(in srgb, var(--ds-color-danger) 12%, white);
  color: var(--ds-color-danger);
}

.workspace-recent-quote-list__status--warning {
  background: color-mix(in srgb, var(--ds-color-warning) 16%, white);
  color: #a16207;
}

.workspace-recent-quote-list__title,
.workspace-recent-quote-list__content {
  margin: 0;
}

.workspace-recent-quote-list__title {
  font-size: var(--ds-font-size-lg);
  color: var(--ds-color-text-primary);
}

.workspace-recent-quote-list__time,
.workspace-recent-quote-list__meta {
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}

.workspace-recent-quote-list__content {
  color: var(--ds-color-text-secondary);
  line-height: var(--ds-line-height-lg);
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.workspace-recent-quote-list__meta {
  justify-content: flex-start;
}
</style>
