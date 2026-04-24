<template>
  <canvas ref="chartRef"></canvas>
</template>

<script setup lang="ts">
import { Chart, registerables } from "chart.js";
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";

Chart.register(...registerables);

const props = defineProps<{
  data: Record<string, unknown>;
  options: Record<string, unknown>;
  chartKey: number;
}>();

const chartRef = ref<HTMLCanvasElement | null>(null);
let chartInstance: Chart | null = null;

const renderChart = () => {
  if (!chartRef.value) return;

  if (chartInstance) {
    chartInstance.destroy();
  }

  chartInstance = new Chart(chartRef.value, {
    type: "line",
    data: props.data as any,
    options: props.options as any
  });
};

onMounted(renderChart);

watch(
  () => props.chartKey,
  async () => {
    await nextTick();
    renderChart();
  }
);

onBeforeUnmount(() => {
  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }
});
</script>
