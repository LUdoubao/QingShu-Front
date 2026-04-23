<template>
  <DsCard class="workspace-report-summary-block">
    <div class="workspace-report-summary-block__head">
      <span class="workspace-report-summary-block__status" :class="statusClass">
        {{ statusText }}
      </span>
      <span v-if="timeText" class="workspace-report-summary-block__time">{{ timeText }}</span>
    </div>

    <div class="workspace-report-summary-block__body">
      <div class="workspace-report-summary-block__row">
        <span>举报 ID</span>
        <strong>{{ reportIdText }}</strong>
      </div>
      <div class="workspace-report-summary-block__row">
        <span>被举报对象</span>
        <strong>{{ targetText }}</strong>
      </div>
      <div v-if="riskText" class="workspace-report-summary-block__row">
        <span>风险等级</span>
        <strong>{{ riskText }}</strong>
      </div>
    </div>
  </DsCard>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { DsCard } from "@/design-system";
import { formatDate } from "@/shared/lib/time";

const props = withDefaults(
  defineProps<{
    status?: number;
    statusDesc?: string;
    reportId?: number | string | null;
    targetTypeName?: string;
    targetId?: string | number | null;
    riskLevelName?: string;
    createdTime?: string;
  }>(),
  {
    status: -1,
    statusDesc: "",
    reportId: null,
    targetTypeName: "",
    targetId: null,
    riskLevelName: "",
    createdTime: ""
  }
);

const statusText = computed(() => props.statusDesc || "未知状态");
const reportIdText = computed(() => (props.reportId != null ? String(props.reportId) : "未知"));
const targetText = computed(() =>
  [props.targetTypeName, props.targetId != null ? `#${props.targetId}` : ""].filter(Boolean).join(" ")
);
const riskText = computed(() => props.riskLevelName || "");
const timeText = computed(() => (props.createdTime ? formatDate(props.createdTime, "YYYY-MM-DD HH:mm") : ""));

const statusClass = computed(() => {
  const map: Record<number, string> = {
    0: "workspace-report-summary-block__status--pending",
    1: "workspace-report-summary-block__status--processing",
    2: "workspace-report-summary-block__status--approved",
    3: "workspace-report-summary-block__status--rejected",
    4: "workspace-report-summary-block__status--review"
  };
  return map[props.status] || "";
});
</script>

<style scoped>
.workspace-report-summary-block {
  display: grid;
  gap: var(--ds-space-4);
}

.workspace-report-summary-block__head,
.workspace-report-summary-block__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
}

.workspace-report-summary-block__status {
  display: inline-flex;
  align-items: center;
  min-height: 1.75rem;
  padding: 0 var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  background: var(--ds-color-bg-muted);
  color: var(--ds-color-text-secondary);
  font-size: var(--ds-font-size-xs);
}

.workspace-report-summary-block__status--pending {
  background: color-mix(in srgb, var(--ds-color-warning) 14%, white);
  color: #9a6700;
}

.workspace-report-summary-block__status--processing {
  background: color-mix(in srgb, var(--ds-color-info) 12%, white);
  color: var(--ds-color-info);
}

.workspace-report-summary-block__status--approved {
  background: color-mix(in srgb, var(--ds-color-success) 12%, white);
  color: var(--ds-color-success);
}

.workspace-report-summary-block__status--rejected {
  background: color-mix(in srgb, var(--ds-color-danger) 12%, white);
  color: var(--ds-color-danger);
}

.workspace-report-summary-block__status--review {
  background: color-mix(in srgb, #7c3aed 12%, white);
  color: #7c3aed;
}

.workspace-report-summary-block__time,
.workspace-report-summary-block__row span {
  color: var(--ds-color-text-secondary);
}
</style>
