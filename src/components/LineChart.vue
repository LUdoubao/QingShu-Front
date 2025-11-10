<template>
    <canvas ref="chartRef"></canvas>
</template>

<script setup>
import {ref, onMounted, watch, onUnmounted, nextTick} from 'vue';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

const props = defineProps({
    data: { type: Object, required: true },
    options: { type: Object, required: true },
    chartKey: { type: Number, required: true }
});

const chartRef = ref(null);
let chartInstance = null;

// 初始化/更新图表
const updateChart = () => {
    if (!chartRef.value) return;

    // 销毁旧实例（避免闪动和冲突）
    if (chartInstance) {
        chartInstance.destroy();
    }

    // 基于最新数据创建图表
    chartInstance = new Chart(chartRef.value, {
        type: 'line',
        data: props.data,
        options: props.options
    });
};

// 组件挂载时初始化
onMounted(updateChart);

// 监听key变化，等待数据更新后再刷新图表
watch(
    () => props.chartKey,
    (newVal) => {
        if (newVal) {
            // 使用nextTick确保data和options已同步更新
            nextTick(() => {
                updateChart();
            });
        }
    }
);

// 组件卸载时清理
onUnmounted(() => {
    if (chartInstance) chartInstance.destroy();
});
</script>