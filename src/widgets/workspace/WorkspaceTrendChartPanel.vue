<template>
  <DsCard title="内容趋势" description="观察最近 7 / 14 / 30 天的内容互动走势，并按需切换指标。">
    <template #header>
      <div class="workspace-trend-chart-panel__ranges">
        <button
          v-for="range in rangeOptions"
          :key="range"
          class="workspace-trend-chart-panel__range-btn"
          :class="{ 'workspace-trend-chart-panel__range-btn--active': activeRange === range }"
          type="button"
          @click="emit('update:range', range)"
        >
          最近 {{ range }} 天
        </button>
      </div>
    </template>

    <div class="workspace-trend-chart-panel__metrics">
      <label v-for="option in metricOptions" :key="option.key" class="workspace-trend-chart-panel__metric-option">
        <input
          type="checkbox"
          :checked="selectedMetricSet.has(option.key)"
          @change="emit('toggleMetric', option.key)"
        />
        <span class="workspace-trend-chart-panel__metric-dot" :style="{ backgroundColor: option.color }"></span>
        <span>{{ option.label }}</span>
      </label>
    </div>

    <div v-if="loading" class="workspace-trend-chart-panel__loading">
      <DsSkeleton height="18rem" width="100%" />
    </div>

    <DsStatusBlock v-else-if="error" title="趋势数据加载失败" :description="error" tone="danger">
      <template #action>
        <DsButton label="重新加载" size="sm" @click="emit('retry')" />
      </template>
    </DsStatusBlock>

    <DsEmptyState
      v-else-if="!points.length"
      title="暂无趋势数据"
      description="内容产生浏览和互动后，这里会显示最近阶段的趋势变化。"
    />

    <div v-else class="workspace-trend-chart-panel__chart">
      <TrendLineChart :chart-key="chartKey" :data="chartData" :options="chartOptions" />
    </div>

    <p class="workspace-trend-chart-panel__hint">至少保留一个指标，切换时间范围时会按当前指标组合重新拉取趋势数据。</p>
  </DsCard>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { DsButton, DsCard, DsEmptyState, DsSkeleton, DsStatusBlock } from "@/design-system";
import TrendLineChart from "@/widgets/chart/TrendLineChart.vue";
import type { QuoteTrendMetric, QuoteTrendPointModel } from "@/entities/quote/model";

interface MetricOption {
  key: QuoteTrendMetric;
  label: string;
  color: string;
}

const props = defineProps<{
  points: QuoteTrendPointModel[];
  metricOptions: MetricOption[];
  selectedMetrics: QuoteTrendMetric[];
  activeRange: number;
  loading?: boolean;
  error?: string;
}>();

const emit = defineEmits<{
  (event: "update:range", value: number): void;
  (event: "toggleMetric", value: QuoteTrendMetric): void;
  (event: "retry"): void;
}>();

const rangeOptions = [7, 14, 30];

const selectedMetricSet = computed(() => new Set(props.selectedMetrics));

const getCssColor = (token: string, fallback: string) => {
  if (typeof window === "undefined") return fallback;
  return getComputedStyle(document.documentElement).getPropertyValue(token).trim() || fallback;
};

const toRgba = (hex: string, alpha: number) => {
  const sanitized = hex.replace("#", "");
  if (sanitized.length !== 6) return `rgba(15, 23, 42, ${alpha})`;

  const red = Number.parseInt(sanitized.slice(0, 2), 16);
  const green = Number.parseInt(sanitized.slice(2, 4), 16);
  const blue = Number.parseInt(sanitized.slice(4, 6), 16);

  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
};

const formatLabel = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `${date.getMonth() + 1}/${date.getDate()}`;
};

const chartData = computed(() => ({
  labels: props.points.map((item) => formatLabel(item.date)),
  datasets: props.metricOptions.map((option) => ({
    label: option.label,
    data: props.points.map((item) => item[option.key]),
    borderColor: option.color,
    backgroundColor: toRgba(option.color, 0.14),
    hidden: !selectedMetricSet.value.has(option.key),
    tension: 0.36,
    fill: true,
    pointRadius: 2,
    pointHoverRadius: 4
  }))
}));

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  interaction: {
    mode: "index",
    intersect: false
  },
  plugins: {
    legend: {
      display: false
    },
    tooltip: {
      padding: 10,
      backgroundColor: getCssColor("--ds-color-bg-surface", "#ffffff"),
      titleColor: getCssColor("--ds-color-text-primary", "#0f172a"),
      bodyColor: getCssColor("--ds-color-text-secondary", "#475569"),
      borderColor: getCssColor("--ds-color-border-default", "#d9e2ec"),
      borderWidth: 1,
      boxPadding: 4,
      usePointStyle: true
    }
  },
  scales: {
    x: {
      type: "category",
      grid: {
        display: false
      },
      ticks: {
        color: getCssColor("--ds-color-text-muted", "#64748b")
      }
    },
    y: {
      type: "linear",
      beginAtZero: true,
      grid: {
        color: "rgba(148, 163, 184, 0.18)"
      },
      ticks: {
        color: getCssColor("--ds-color-text-muted", "#64748b"),
        precision: 0
      }
    }
  }
}));

const hashString = (value: string) => {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(index);
    hash |= 0;
  }

  return Math.abs(hash);
};

const chartKey = computed(() =>
  hashString(
    JSON.stringify({
      activeRange: props.activeRange,
      selectedMetrics: props.selectedMetrics,
      points: props.points.map((item) => ({
        date: item.date,
        views: item.views,
        likes: item.likes,
        comments: item.comments,
        favorites: item.favorites
      }))
    })
  )
);
</script>

<style scoped>
.workspace-trend-chart-panel__ranges,
.workspace-trend-chart-panel__metrics {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-2);
}

.workspace-trend-chart-panel__range-btn {
  min-height: 2.25rem;
  padding: 0 var(--ds-space-3);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-pill);
  background: var(--ds-color-bg-surface);
  color: var(--ds-color-text-secondary);
  cursor: pointer;
}

.workspace-trend-chart-panel__range-btn--active {
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 40%, white);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 12%, white);
  color: var(--ds-color-brand-primary);
}

.workspace-trend-chart-panel__metric-option {
  display: inline-flex;
  align-items: center;
  gap: var(--ds-space-2);
  min-height: 2.25rem;
  padding: 0 var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  background: var(--ds-color-bg-muted);
  color: var(--ds-color-text-secondary);
  cursor: pointer;
}

.workspace-trend-chart-panel__metric-option input {
  margin: 0;
}

.workspace-trend-chart-panel__metric-dot {
  width: 0.65rem;
  height: 0.65rem;
  border-radius: 999px;
}

.workspace-trend-chart-panel__loading,
.workspace-trend-chart-panel__chart {
  min-height: 18rem;
}

.workspace-trend-chart-panel__chart {
  position: relative;
}

.workspace-trend-chart-panel__hint {
  margin: 0;
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}
</style>
