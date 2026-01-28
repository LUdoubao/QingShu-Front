<template>
    <div class="loading-state flex flex-col items-center justify-center py-20">
        <div class="w-10 h-10 border-4 border-amber-200 border-t-amber-600 rounded-full animate-spin mb-3"></div>
        <p class="text-gray-500 text-sm">{{ tipText || '加载中，请稍候...' }}</p>
    </div>
</template>

<script setup>
defineProps({
    tipText: {
        type: String,
        default: ''
    }
})
</script>

<style scoped>
.loading-state {
    min-height: 200px;
}
</style>