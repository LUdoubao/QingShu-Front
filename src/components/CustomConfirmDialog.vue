<template>
    <!-- 遮罩层 -->
    <div
        v-if="visible"
        class="confirm-mask fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        @click="handleMaskClick"
    >
        <!-- 弹框主体 -->
        <div class="confirm-dialog bg-white rounded-xl w-[80%] max-w-[300px] overflow-hidden shadow-lg">
            <!-- 弹框标题 -->
            <div class="confirm-title px-6 py-4 border-b border-gray-100 text-center text-lg font-semibold text-gray-800">
                {{ title }}
            </div>

            <!-- 弹框内容 -->
            <div class="confirm-content px-6 py-5 text-center text-sm text-gray-600">
                {{content}}
            </div>

            <!-- 按钮组 -->
            <div class="confirm-buttons flex border-t border-gray-100">
                <button
                    class="confirm-btn cancel-btn flex-1 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                    @click="handleCancel"
                >
                    {{cancelText}}
                </button>
                <button
                    class="confirm-btn confirm-btn flex-1 py-3 text-sm font-medium text-red-500 hover:bg-red-50 transition-colors border-l border-gray-100"
                    @click="handleConfirm"
                >
                    {{ confirmText }}
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue'

// 定义组件属性
const props = defineProps({
    // 控制弹框显示/隐藏
    visible: {
        type: Boolean,
        required: true,
        default: false
    },
    // 弹框标题
    title: {
        type: String,
        required: true,
        default: '提示'
    },
    // 弹框内容
    content: {
        type: String,
        required: true,
        default: "确认操作吗"
    },
    // 确定按钮文案
    confirmText: {
        type: String,
        required: true,
        default: '确定'
    },
    // 取消按钮文案
    cancelText: {
        type: String,
        required: true,
        default: '取消'
    },
})

// 定义组件事件
const emit = defineEmits(['confirm', 'cancel', 'close'])

// 点击遮罩层关闭弹框（触发cancel事件）
const handleMaskClick = () => {
    emit('cancel')
    emit('close')
}

// 点击取消按钮
const handleCancel = () => {
    emit('cancel')
    emit('close')
}

// 点击确定按钮
const handleConfirm = () => {
    emit('confirm')
    emit('close')
}
</script>

<style scoped>
/* 遮罩层过渡效果 */
.confirm-mask {
    transition: opacity 0.2s ease;
}

/* 弹框入场动画 */
.confirm-dialog {
    animation: dialogIn 0.2s ease-out;
}

@keyframes dialogIn {
    from {
        transform: translateY(20px);
        opacity: 0;
    }
    to {
        transform: translateY(0);
        opacity: 1;
    }
}

/* 按钮触摸反馈优化 */
.confirm-btn {
    -webkit-tap-highlight-color: transparent;
    tap-highlight-color: transparent;
}

/* 适配深色模式（可选） */
@media (prefers-color-scheme: dark) {
    .confirm-dialog {
        background-color: #1f2937;
    }
    .confirm-title {
        color: #f9fafb;
        border-color: #374151;
    }
    .confirm-content {
        color: #d1d5db;
    }
    .cancel-btn {
        color: #d1d5db;
        background-color: #2d3748;
    }
    .confirm-btn {
        color: #fca5a5;
        background-color: #2d3748;
        border-color: #374151;
    }
    .cancel-btn:hover, .confirm-btn:hover {
        background-color: #374151;
    }
}
</style>
