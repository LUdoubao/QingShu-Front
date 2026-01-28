<template>
    <div class="load-more text-center py-4 text-gray-500 text-sm">
        <i class="iconfont icon-jiazai animate-spin mr-0.5"></i> {{ tipText || '加载更多内容...' }}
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
.load-more {
    color: #6b7280;
    font-size: 0.875rem;
    border-top: 1px solid #fef3c7;
    margin-top: 1rem;
}
</style>