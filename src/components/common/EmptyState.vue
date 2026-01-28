<template>
    <div class="empty-state flex flex-col items-center justify-center py-20 text-center">
        <i class="iconfont" :class="iconClass" :style="{ fontSize: '5xl', color: '#fcd34d', marginBottom: '0.75rem' }"></i>
        <h3 class="text-gray-700 text-base mb-1">{{ title }}</h3>
        <p class="text-gray-500 text-sm mb-4">{{ desc }}</p>
        <button
            v-if="showBtn"
            class="bg-amber-100 hover:bg-amber-200 text-amber-700 px-3 py-1.5 rounded-lg transition-all text-sm"
            @click="handleBtnClick"
        >
            {{ btnText }}
        </button>
    </div>
</template>

<script setup>
const props = defineProps({
    iconClass: {
        type: String,
        default: 'icon-kongshuju'
    },
    title: {
        type: String,
        default: '暂无数据'
    },
    desc: {
        type: String,
        default: '请尝试其他条件'
    },
    showBtn: {
        type: Boolean,
        default: true
    },
    btnText: {
        type: String,
        default: '重置条件'
    }
})

const emit = defineEmits(['btnClick'])

const handleBtnClick = () => {
    emit('btnClick')
}
</script>

<style scoped>
.empty-state {
    min-height: 300px;
}
</style>