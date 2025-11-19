<template>
    <div class="flex items-center gap-2 self-start">
        <!-- 审核中（0） -->
        <template v-if="status === 0">
            <button
                class="p-1 text-gray-500 hover:text-gray-700 transition-colors"
                @click="$emit('viewDetail')"
                title="查看详情"
            >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                </svg>
            </button>
        </template>

        <!-- 已发布（1） -->
        <template v-else-if="status === 1">
            <button
                class="p-1 text-blue-500 hover:text-blue-700 transition-colors"
                @click="$emit('edit')"
                title="编辑文章"
            >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 19.5l-3.536-3.536m2.036 5.036L19.5 6.5"></path>
                </svg>
            </button>
            <button
                class="p-1 text-gray-500 hover:text-gray-700 transition-colors"
                @click="$emit('viewDetail')"
                title="查看详情"
            >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                </svg>
            </button>
            <button
                class="p-1 text-orange-500 hover:text-orange-700 transition-colors"
                @click="handleConfirm('确定下架该文章？下架后用户将无法查看', 'offline')"
                title="下架文章"
            >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                </svg>
            </button>

            <button
                class="p-1 text-gray-500 hover:text-gray-700 transition-colors"
                @click="$emit('analysis')"
                title="数据分析"
            >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2v-6a2 2 0 00-2-2h-2a2 2 0 00-2 2v6z"></path>
                </svg>
            </button>
        </template>

        <!-- 屏蔽（2） -->
        <template v-else-if="status === 2">
            <button
                class="p-1 text-gray-500 hover:text-gray-700 transition-colors"
                @click="$emit('viewDetail')"
                title="查看详情"
            >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                </svg>
            </button>

            <button
                v-if="isAdmin"
                class="p-1 text-green-500 hover:text-green-700 transition-colors"
                @click="handleConfirm('确定解除屏蔽该文章？', 'unblock')"
                title="解除屏蔽"
            >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                </svg>
            </button>
        </template>

        <!-- 草稿（3） -->
        <template v-else-if="status === 3">
            <button
                class="p-1 text-blue-500 hover:text-blue-700 transition-colors"
                @click="$emit('edit')"
                title="编辑草稿"
            >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 19.5l-3.536-3.536m2.036 5.036L19.5 6.5"></path>
                </svg>
            </button>

            <button
                class="p-1 text-green-500 hover:text-green-700 transition-colors"
                @click="$emit('publish')"
                title="发布文章"
            >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                </svg>
            </button>

            <button
                class="p-1 text-red-500 hover:text-red-700 transition-colors"
                @click="handleConfirm('确定删除该草稿？删除后不可恢复', 'delete')"
                title="删除草稿"
            >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                </svg>
            </button>
        </template>

        <!-- 未通过（4） -->
        <template v-else-if="status === 4">
            <button
                class="p-1 text-blue-500 hover:text-blue-700 transition-colors"
                @click="$emit('edit')"
                title="编辑文章"
            >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 19.5l-3.536-3.536m2.036 5.036L19.5 6.5"></path>
                </svg>
            </button>

            <button
                class="p-1 text-green-500 hover:text-green-700 transition-colors"
                @click="$emit('reSubmit')"
                title="重新提交"
            >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                </svg>
            </button>

            <button
                class="p-1 text-red-500 hover:text-red-700 transition-colors"
                @click="handleConfirm('确定删除该文章？删除后不可恢复', 'delete')"
                title="删除文章"
            >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                </svg>
            </button>
        </template>

        <!-- 下架（5） -->
        <template v-else-if="status === 5">
            <button
                class="p-1 text-blue-500 hover:text-blue-700 transition-colors"
                @click="$emit('edit')"
                title="编辑文章"
            >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 19.5l-3.536-3.536m2.036 5.036L19.5 6.5"></path>
                </svg>
            </button>

            <button
                class="p-1 text-green-500 hover:text-green-700 transition-colors"
                @click="$emit('reOnline')"
                title="重新上架"
            >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                </svg>
            </button>

            <button
                class="p-1 text-red-500 hover:text-red-700 transition-colors"
                @click="handleConfirm('确定删除该文章？删除后不可恢复', 'delete')"
                title="删除文章"
            >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                </svg>
            </button>
        </template>
    </div>
</template>

<script setup>
import { defineProps } from 'vue';

// 接收属性
const props = defineProps({
    // 文章状态（0-5）
    status: {
        type: Number,
        required: true,
        validator: (value) => [0, 1, 2, 3, 4, 5].includes(value)
    },
    // 是否为管理员（用于控制"解除屏蔽"按钮显示）
    isAdmin: {
        type: Boolean,
        default: false
    }
});

// 定义事件
const emit = defineEmits([
    'edit',        // 编辑
    'publish',     // 发布
    'delete',      // 删除
    'offline',     // 下架
    'reOnline',    // 重新上架
    'viewDetail',  // 查看详情
    'unblock',     // 解除屏蔽
    'reSubmit',    // 重新提交
    'analysis'     // 数据分析
]);

// 处理需要确认的操作
const handleConfirm = (message, action) => {
    if (window.confirm(message)) {
        emit(action);
    }
};
</script>