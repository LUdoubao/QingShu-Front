<template>
  <DsCard title="举报筛选" description="先调整筛选条件，再统一点击 Apply 拉取结果。">
    <div class="workspace-report-filter-panel">
      <div class="workspace-report-filter-panel__row">
        <label>
          <span>状态</span>
          <select :value="draftFilters.status ?? ''" @change="$emit('updateFilter', 'status', castNumberOrNull($event.target.value))">
            <option value="">全部</option>
            <option value="0">待审核</option>
            <option value="1">处理中</option>
            <option value="2">审核通过</option>
            <option value="3">审核不通过</option>
            <option value="4">待复核</option>
          </select>
        </label>

        <label>
          <span>对象类型</span>
          <select :value="draftFilters.reportedType ?? ''" @change="$emit('updateFilter', 'reportedType', castNumberOrNull($event.target.value))">
            <option value="">全部</option>
            <option value="1">内容</option>
            <option value="2">用户</option>
            <option value="3">评论</option>
            <option value="4">对话</option>
          </select>
        </label>
      </div>

      <div class="workspace-report-filter-panel__row">
        <label>
          <span>风险等级</span>
          <select :value="draftFilters.riskLevel ?? ''" @change="$emit('updateFilter', 'riskLevel', castNumberOrNull($event.target.value))">
            <option value="">全部</option>
            <option value="0">正常</option>
            <option value="1">低风险</option>
            <option value="2">高风险</option>
          </select>
        </label>

        <label>
          <span>一级分类</span>
          <select :value="draftFilters.firstCategoryId ?? ''" @change="$emit('updateFilter', 'firstCategoryId', castStringOrNull($event.target.value))">
            <option value="">全部</option>
            <option v-for="item in firstCategoryOptions" :key="item.id" :value="item.id">{{ item.name }}</option>
          </select>
        </label>
      </div>

      <div class="workspace-report-filter-panel__row">
        <label>
          <span>二级分类</span>
          <select :value="draftFilters.secondCategoryId ?? ''" @change="$emit('updateFilter', 'secondCategoryId', castStringOrNull($event.target.value))">
            <option value="">全部</option>
            <option v-for="item in secondCategoryOptions" :key="item.id" :value="item.id">{{ item.name }}</option>
          </select>
        </label>

        <label>
          <span>三级分类</span>
          <select :value="draftFilters.thirdCategoryId ?? ''" @change="$emit('updateFilter', 'thirdCategoryId', castStringOrNull($event.target.value))">
            <option value="">全部</option>
            <option v-for="item in thirdCategoryOptions" :key="item.id" :value="item.id">{{ item.name }}</option>
          </select>
        </label>
      </div>

      <div class="workspace-report-filter-panel__row">
        <label>
          <span>开始日期</span>
          <input type="date" :value="draftFilters.startDate || ''" @input="$emit('updateFilter', 'startDate', castStringOrNull($event.target.value))" />
        </label>

        <label>
          <span>结束日期</span>
          <input type="date" :value="draftFilters.endDate || ''" @input="$emit('updateFilter', 'endDate', castStringOrNull($event.target.value))" />
        </label>
      </div>

      <div class="workspace-report-filter-panel__actions">
        <DsButton label="Clear" variant="secondary" @click="$emit('clear')" />
        <DsButton label="Apply" @click="$emit('apply')" />
      </div>
    </div>
  </DsCard>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { DsButton, DsCard } from "@/design-system";
import type { ReportCategoryTreeNodeModel } from "@/entities/report/model";

const props = defineProps<{
  categories: ReportCategoryTreeNodeModel[];
  draftFilters: {
    status: number | null;
    reportedType: number | null;
    riskLevel: number | null;
    firstCategoryId: string | number | null;
    secondCategoryId: string | number | null;
    thirdCategoryId: string | number | null;
    startDate?: string;
    endDate?: string;
  };
}>();

defineEmits<{
  (event: "updateFilter", key: string, value: any): void;
  (event: "apply"): void;
  (event: "clear"): void;
}>();

const firstCategoryOptions = computed(() => props.categories);
const secondCategoryOptions = computed(() => {
  const current = props.categories.find((item) => String(item.id) === String(props.draftFilters.firstCategoryId));
  return current?.children || [];
});
const thirdCategoryOptions = computed(() => {
  const current = secondCategoryOptions.value.find((item) => String(item.id) === String(props.draftFilters.secondCategoryId));
  return current?.children || [];
});

const castNumberOrNull = (value: string) => (value === "" ? null : Number(value));
const castStringOrNull = (value: string) => (value === "" ? null : value);
</script>

<style scoped>
.workspace-report-filter-panel,
.workspace-report-filter-panel__row {
  display: grid;
  gap: var(--ds-space-3);
}

.workspace-report-filter-panel__row label {
  display: grid;
  gap: var(--ds-space-2);
}

.workspace-report-filter-panel__row span {
  color: var(--ds-color-text-secondary);
  font-size: var(--ds-font-size-sm);
}

.workspace-report-filter-panel__row input,
.workspace-report-filter-panel__row select {
  min-height: 2.5rem;
  padding: 0 var(--ds-space-3);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-pill);
  background: var(--ds-color-bg-muted);
}

.workspace-report-filter-panel__actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--ds-space-2);
}

@media (min-width: 768px) {
  .workspace-report-filter-panel__row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
