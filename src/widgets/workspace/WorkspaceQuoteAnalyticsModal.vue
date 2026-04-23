<template>
  <teleport to="body">
    <div v-if="open" class="workspace-quote-analytics-modal">
      <button class="workspace-quote-analytics-modal__overlay" type="button" aria-label="关闭内容分析弹窗" @click="$emit('close')" />
      <section class="workspace-quote-analytics-modal__panel">
        <header class="workspace-quote-analytics-modal__header">
          <div>
            <p class="workspace-quote-analytics-modal__eyebrow">Quote Analytics</p>
            <h2>内容分析{{ quoteTitle ? ` · ${quoteTitle}` : "" }}</h2>
          </div>
          <button type="button" @click="$emit('close')">×</button>
        </header>

        <div class="workspace-quote-analytics-modal__body">
          <PageStateBlock
            v-if="pageState !== 'ready'"
            :state="pageState"
            :title="stateTitle"
            :description="stateDescription"
          >
            <template #action>
              <DsButton label="重新加载" size="sm" @click="reloadPage" />
            </template>
          </PageStateBlock>

          <template v-else>
            <WorkspaceMetricCards :items="metricCards" />
            <WorkspaceTrendChartPanel
              :points="trendPoints"
              :metric-options="metricOptions"
              :selected-metrics="selectedMetrics"
              :active-range="activeRange"
              :loading="trendLoading"
              :error="trendError"
              @update:range="setActiveRange"
              @toggleMetric="toggleMetric"
              @retry="reloadTrend"
            />
          </template>
        </div>

        <footer class="workspace-quote-analytics-modal__footer">
          <DsButton label="关闭" variant="secondary" @click="$emit('close')" />
        </footer>
      </section>
    </div>
  </teleport>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { DsButton } from "@/design-system";
import { useQuoteAnalyticsState } from "@/features/workspace-analytics/useQuoteAnalyticsState";
import PageStateBlock from "@/widgets/layout/PageStateBlock.vue";
import WorkspaceMetricCards from "./WorkspaceMetricCards.vue";
import WorkspaceTrendChartPanel from "./WorkspaceTrendChartPanel.vue";

const props = withDefaults(
  defineProps<{
    open?: boolean;
    quoteId?: number | string | null;
    quoteTitle?: string;
  }>(),
  {
    open: false,
    quoteId: null,
    quoteTitle: ""
  }
);

defineEmits(["close"]);

const {
  pageState,
  stateTitle,
  stateDescription,
  metricCards,
  metricOptions,
  selectedMetrics,
  activeRange,
  trendPoints,
  trendLoading,
  trendError,
  reloadPage,
  reloadTrend,
  setActiveRange,
  toggleMetric
} = useQuoteAnalyticsState(computed(() => props.quoteId), computed(() => props.open));
</script>

<style scoped>
.workspace-quote-analytics-modal {
  position: fixed;
  inset: 0;
  z-index: 1300;
  display: grid;
  place-items: center;
  padding: var(--ds-space-4);
}

.workspace-quote-analytics-modal__overlay {
  position: absolute;
  inset: 0;
  border: none;
  background: rgba(15, 23, 42, 0.48);
}

.workspace-quote-analytics-modal__panel {
  position: relative;
  z-index: 1;
  width: min(100%, 72rem);
  max-height: calc(100vh - 2rem);
  display: grid;
  grid-template-rows: auto 1fr auto;
  border-radius: var(--ds-radius-xl);
  background: var(--ds-color-bg-surface);
  box-shadow: var(--ds-shadow-lg);
  overflow: hidden;
}

.workspace-quote-analytics-modal__header,
.workspace-quote-analytics-modal__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-4);
  padding: var(--ds-space-4) var(--ds-space-5);
  border-bottom: 1px solid var(--ds-color-border-default);
}

.workspace-quote-analytics-modal__footer {
  border-bottom: none;
  border-top: 1px solid var(--ds-color-border-default);
}

.workspace-quote-analytics-modal__header h2,
.workspace-quote-analytics-modal__eyebrow {
  margin: 0;
}

.workspace-quote-analytics-modal__eyebrow {
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-xs);
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.workspace-quote-analytics-modal__header button {
  border: none;
  background: transparent;
  color: var(--ds-color-text-secondary);
  font-size: 1.5rem;
  cursor: pointer;
}

.workspace-quote-analytics-modal__body {
  display: grid;
  gap: var(--ds-space-5);
  overflow: auto;
  padding: var(--ds-space-5);
}
</style>
