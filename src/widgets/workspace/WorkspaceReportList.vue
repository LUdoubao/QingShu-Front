<template>
  <div class="workspace-report-list">
    <div v-if="loading" class="workspace-report-list__loading">
      <DsSkeleton height="11rem" width="100%" />
      <DsSkeleton height="11rem" width="100%" />
    </div>

    <DsEmptyState
      v-else-if="!records.length"
      :title="emptyTitle"
      :description="emptyDescription"
    />

    <template v-else>
      <article
        v-for="record in records"
        :key="record.id"
        class="workspace-report-list__item"
      >
        <div class="workspace-report-list__head">
          <div class="workspace-report-list__badges">
            <span class="workspace-report-list__status" :class="statusClass(record.status)">
              {{ record.statusDesc || getStatusLabel(record.status) }}
            </span>
            <span class="workspace-report-list__type">{{ record.reportedTypeName || getTypeLabel(record.reportedType) }}</span>
            <span v-if="showRisk && record.riskLevelName" class="workspace-report-list__risk">
              {{ record.riskLevelName }}
            </span>
          </div>
          <time class="workspace-report-list__time">{{ formatTime(record.createdTime) }}</time>
        </div>

        <h3 class="workspace-report-list__title">
          {{ buildTitle(record) }}
        </h3>

        <p class="workspace-report-list__description">
          {{ record.description || "暂无举报描述" }}
        </p>

        <div class="workspace-report-list__meta">
          <span>举报人：{{ record.userId || "未知" }}</span>
          <span>对象 ID：{{ record.reportedId || "未知" }}</span>
        </div>

        <div class="workspace-report-list__actions">
          <DsButton label="查看详情" variant="secondary" size="sm" @click="$emit('openDetail', record.id)" />
        </div>
      </article>
    </template>

    <div v-if="showLoadingMore" class="workspace-report-list__loading-more">
      <DsSkeleton height="4rem" width="100%" />
    </div>

    <p v-if="showEndText" class="workspace-report-list__end">已加载全部记录</p>
  </div>
</template>

<script setup lang="ts">
import { DsButton, DsEmptyState, DsSkeleton } from "@/design-system";
import type { ReportRecordModel } from "@/entities/report/model";
import { formatDate } from "@/shared/lib/time";

withDefaults(
  defineProps<{
    records: ReportRecordModel[];
    loading?: boolean;
    showRisk?: boolean;
    emptyTitle?: string;
    emptyDescription?: string;
    showLoadingMore?: boolean;
    showEndText?: boolean;
  }>(),
  {
    loading: false,
    showRisk: false,
    emptyTitle: "暂无举报记录",
    emptyDescription: "当前条件下没有可展示的举报记录。",
    showLoadingMore: false,
    showEndText: false
  }
);

defineEmits<{
  (event: "openDetail", reportId: number | string): void;
}>();

const formatTime = (value?: string) => {
  if (!value) return "未知时间";
  return formatDate(value, "YYYY-MM-DD HH:mm");
};

const buildTitle = (record: ReportRecordModel) => {
  const categories = [record.firstCategoryName, record.secondCategoryName, record.thirdCategoryName].filter(Boolean);
  if (!categories.length) return `${record.reportedTypeName || getTypeLabel(record.reportedType)}举报`;
  return `${record.reportedTypeName || getTypeLabel(record.reportedType)}举报 · ${categories.join(" / ")}`;
};

const getTypeLabel = (value: number) => {
  const map: Record<number, string> = {
    1: "内容",
    2: "用户",
    3: "评论",
    4: "对话"
  };
  return map[value] || "未知对象";
};

const getStatusLabel = (value: number) => {
  const map: Record<number, string> = {
    0: "待审核",
    1: "处理中",
    2: "审核通过",
    3: "审核不通过",
    4: "待复核"
  };
  return map[value] || "未知状态";
};

const statusClass = (value: number) => {
  const map: Record<number, string> = {
    0: "workspace-report-list__status--pending",
    1: "workspace-report-list__status--processing",
    2: "workspace-report-list__status--approved",
    3: "workspace-report-list__status--rejected",
    4: "workspace-report-list__status--review"
  };
  return map[value] || "";
};
</script>

<style scoped>
.workspace-report-list,
.workspace-report-list__loading {
  display: grid;
  gap: var(--ds-space-4);
}

.workspace-report-list__item {
  display: grid;
  gap: var(--ds-space-3);
  padding: var(--ds-space-5);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: var(--ds-color-bg-surface);
  box-shadow: var(--ds-shadow-sm);
}

.workspace-report-list__head,
.workspace-report-list__badges,
.workspace-report-list__meta,
.workspace-report-list__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-2);
}

.workspace-report-list__head {
  align-items: center;
  justify-content: space-between;
}

.workspace-report-list__status,
.workspace-report-list__type,
.workspace-report-list__risk {
  display: inline-flex;
  align-items: center;
  min-height: 1.75rem;
  padding: 0 var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  font-size: var(--ds-font-size-xs);
  background: var(--ds-color-bg-muted);
  color: var(--ds-color-text-secondary);
}

.workspace-report-list__status--pending {
  background: color-mix(in srgb, var(--ds-color-warning) 14%, white);
  color: #9a6700;
}

.workspace-report-list__status--processing {
  background: color-mix(in srgb, var(--ds-color-info) 12%, white);
  color: var(--ds-color-info);
}

.workspace-report-list__status--approved {
  background: color-mix(in srgb, var(--ds-color-success) 12%, white);
  color: var(--ds-color-success);
}

.workspace-report-list__status--rejected {
  background: color-mix(in srgb, var(--ds-color-danger) 12%, white);
  color: var(--ds-color-danger);
}

.workspace-report-list__status--review {
  background: color-mix(in srgb, #7c3aed 12%, white);
  color: #7c3aed;
}

.workspace-report-list__title,
.workspace-report-list__description,
.workspace-report-list__end {
  margin: 0;
}

.workspace-report-list__title {
  color: var(--ds-color-text-primary);
  font-size: var(--ds-font-size-lg);
}

.workspace-report-list__description,
.workspace-report-list__meta,
.workspace-report-list__time,
.workspace-report-list__end {
  color: var(--ds-color-text-secondary);
  line-height: var(--ds-line-height-lg);
}

.workspace-report-list__description {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}

.workspace-report-list__loading-more,
.workspace-report-list__end {
  display: grid;
  place-items: center;
}
</style>
