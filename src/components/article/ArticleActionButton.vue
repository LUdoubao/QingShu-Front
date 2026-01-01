<template>
    <div class="flex items-center gap-2 self-start">
        <!-- 审核中（0） -->
        <template v-if="status === 0">
        </template>

        <!-- 已发布（1） -->
        <template v-else-if="status === 1">
            <button
                class="p-1 text-blue-500 hover:text-blue-700 transition-colors"
                @click="$emit('edit')"
                title="编辑文章"
            >
                <i class="iconfont icon-bianji mr-1 text-xl"></i>
            </button>
            <button
                class="p-1 text-gray-500 hover:text-gray-700 transition-colors"
                @click="$emit('viewDetail')"
                title="查看详情"
            >
                <i class="iconfont icon-icon1 mr-1 text-xl"></i>
            </button>
            <button
                class="p-1 text-orange-500 hover:text-orange-700 transition-colors"
                @click="handleConfirm('确定下架该文章？下架后用户将无法查看', 'offline')"
                title="下架文章"
            >
                <i class="iconfont icon-xiajia mr-1 text-xl"></i>
            </button>

            <button
                class="p-1 text-gray-500 hover:text-gray-700 transition-colors"
                @click="$emit('analysis')"
                title="数据分析"
            >
                <i class="iconfont icon-shujufenxi mr-1 text-xl"></i>
            </button>
            <button
                class="p-1 text-red-500 hover:text-red-700 transition-colors"
                @click="handleConfirm('确定删除该文章？删除后不可恢复', 'delete')"
                title="删除文章"
            >
                <i class="iconfont icon-shanchu text-xl"></i>
            </button>
        </template>

        <!-- 屏蔽（2） -->
        <template v-else-if="status === 2">
            <button
                class="p-1 text-red-500 hover:text-red-700 transition-colors"
                @click="handleConfirm('确定删除该文章？删除后不可恢复', 'delete')"
                title="删除文章"
            >
                <i class="iconfont icon-shanchu text-xl"></i>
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
                <i class="iconfont icon-bianji mr-1 text-xl"></i>
            </button>

            <button
                class="p-1 text-red-500 hover:text-red-700 transition-colors"
                @click="handleConfirm('确定删除该草稿？删除后不可恢复', 'delete')"
                title="删除草稿"
            >
                <i class="iconfont icon-shanchu text-xl"></i>
            </button>
        </template>

        <!-- 未通过（4） -->
        <template v-else-if="status === 4">
            <button
                class="p-1 text-blue-500 hover:text-blue-700 transition-colors"
                @click="$emit('edit')"
                title="编辑文章"
            >
                <i class="iconfont icon-bianji mr-1 text-xl"></i>
            </button>

            <button
                class="p-1 text-green-500 hover:text-green-700 transition-colors"
                @click="$emit('reSubmit')"
                title="重新提交"
            >
                <i class="iconfont icon-zhongxintijiao mr-1 text-xl"></i>
            </button>

            <button
                class="p-1 text-red-500 hover:text-red-700 transition-colors"
                @click="handleConfirm('确定删除该文章？删除后不可恢复', 'delete')"
                title="删除文章"
            >
                <i class="iconfont icon-shanchu text-xl"></i>
            </button>
        </template>

        <!-- 下架（5） -->
        <template v-else-if="status === 5">
            <button
                class="p-1 text-blue-500 hover:text-blue-700 transition-colors"
                @click="$emit('edit')"
                title="编辑文章"
            >
                <i class="iconfont icon-bianji mr-1 text-xl"></i>
            </button>

            <button
                class="p-1 text-green-500 hover:text-green-700 transition-colors"
                @click="$emit('reOnline')"
                title="重新上架"
            >
                <i class="iconfont icon-shangjia mr-1 text-xl"></i>
            </button>

            <button
                class="p-1 text-red-500 hover:text-red-700 transition-colors"
                @click="handleConfirm('确定删除该文章？删除后不可恢复', 'delete')"
                title="删除文章"
            >
                <i class="iconfont icon-shanchu text-xl"></i>
            </button>
        </template>
    </div>
    <!-- 自定义确认对话框 -->
    <CustomConfirmDialog
        :visible="confirmDialog.visible"
        :title="'提示'"
        :content="confirmDialog.message"
        :confirm-text="'确定'"
        :cancel-text="'取消'"
        @confirm="handleDialogConfirm"
        @cancel="handleDialogCancel"
        @close="handleDialogCancel"
    />
</template>

<script setup>
import { defineProps, ref } from 'vue';
import CustomConfirmDialog from "@/components/CustomConfirmDialog.vue";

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

// 响应式数据
const confirmDialog = ref({
    visible: false,
    message: '',
    action: ''
});

// 处理需要确认的操作
const handleConfirm = (message, action) => {
    confirmDialog.value = {
        visible: true,
        message,
        action
    };
};

// 确认操作
const handleDialogConfirm = () => {
    emit(confirmDialog.value.action);
    confirmDialog.value.visible = false;
};

// 取消操作
const handleDialogCancel = () => {
    confirmDialog.value.visible = false;
};
</script>