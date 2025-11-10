<template>
    <canvas ref="chartRef"></canvas>
</template>

<script setup>
import { ref, onMounted, watch, onUnmounted } from 'vue';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

const props = defineProps({
    data: { type: Object, required: true },
    options: { type: Object, required: true }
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

// 深度监听数据变化（包括 visible 属性）
watch(
    () => props.data,
    (newData) => {
        // 确认新数据中的 visible 状态正确
        console.log('数据集变化:', newData.datasets.map(d => ({ label: d.label, visible: d.visible })));
        updateChart();
    },
    { deep: true }
);

// 组件卸载时清理
onUnmounted(() => {
    if (chartInstance) chartInstance.destroy();
});
</script>