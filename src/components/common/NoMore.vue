<template>
    <div class="no-more text-center py-6 text-gray-500 text-sm border-t border-amber-100 mt-4">
        {{ tipText || '已经到底啦，没有更多内容了' }}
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
.no-more {
    font-size: 0.875rem;
    color: #6b7280;
}
</style>