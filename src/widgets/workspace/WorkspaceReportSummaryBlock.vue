<template>
  <DsCard class="workspace-report-summary-block" variant="workspace">
    <div class="workspace-report-summary-block__head">
      <DsTag :tone="statusTone" size="sm">{{ statusText }}</DsTag>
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
import { DsCard, DsTag } from "@/design-system";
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

const statusTone = computed<"neutral" | "info" | "success" | "warning" | "danger" | "brand">(() =>
  ({
    0: "warning",
    1: "info",
    2: "success",
    3: "danger",
    4: "brand"
  })[props.status] || "neutral"
);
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

.workspace-report-summary-block__time,
.workspace-report-summary-block__row span {
  color: var(--ds-color-text-secondary);
}
</style>
