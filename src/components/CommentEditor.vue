<template>
    <div
        v-if="visible"
        class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 shadow-lg w-full"
        ref="commentEditContainer"
        @click.stop
    >
        <!-- 标题栏 -->
        <div class="px-4 py-2 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
            <span class="text-sm text-gray-600">
                {{ isReplyMode ? `回复 @${replyToUser.nickname || '用户'}:` : '发表评论' }}
            </span>
            <button
                class="text-sm text-gray-500 hover:text-gray-700 transition-colors"
                @click.stop="handleCancel"
            >
                取消
            </button>
        </div>

        <!-- 输入区域 -->
        <div class="px-4 py-3 sm:px-6 flex items-center gap-3">
            <textarea
                v-model="newComment"
                :placeholder="isReplyMode ? `请输入对 @${replyToUser.nickname || '用户'} 的回复...` : '分享你的看法吧～'"
                rows="3"
                maxlength="500"
                class="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent resize-none"
                ref="commentInput"
                @keydown.enter.exact="handleSubmit"
            ></textarea>

            <button
                class="w-16 sm:w-20 h-10 sm:h-12 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium text-sm flex items-center justify-center"
                :disabled="submittingComment || !(newComment?.trim())"
                @click.stop="handleSubmit"
            >
                {{ submittingComment ? '提交中' : (isReplyMode ? '回复' : '发布') }}
            </button>
        </div>

        <!-- 表情选择栏 -->
        <div class="px-4 py-2 border-t border-gray-100 bg-gray-50 overflow-x-auto">
            <div class="flex gap-2 sm:gap-3 pb-1 min-w-max">
                <button
                    v-for="(emoji, index) in emojiList"
                    :key="index"
                    class="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white transition-colors text-lg"
                    @click.stop="insertEmoji(emoji)"
                    title="插入表情"
                >
                    {{ emoji }}
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue';

// 定义组件props
const props = defineProps({
    // 控制组件显示/隐藏
    visible: {
        type: Boolean,
        default: false
    },
    // 是否为回复模式
    isReplyMode: {
        type: Boolean,
        default: false
    },
    // 回复的目标用户信息
    replyToUser: {
        type: Object,
        default: () => ({})
    },
    // 表情列表
    emojiList: {
        type: Array,
        default: () => ['😊', '👍', '🎉', '❤️', '👏', '😢', '😆', '😮', '👍', '👎']
    }
});

// 定义组件事件
const emit = defineEmits(['cancel', 'submit']);

// 响应式变量
const newComment = ref('');
const submittingComment = ref(false);
const commentInput = ref(null);
const commentEditContainer = ref(null);

// 监听visible变化，自动聚焦输入框
watch(
    () => props.visible,
    (newVal) => {
        if (newVal && commentInput.value) {
            nextTick(() => {
                commentInput.value.focus();
            });
        }
    }
);

// 监听回复模式变化，清空输入框
watch(
    () => props.isReplyMode,
    () => {
        newComment.value = '';
    }
);

// 插入表情
const insertEmoji = (emoji) => {
    newComment.value += emoji;
    nextTick(() => {
        if (commentInput.value) {
            commentInput.value.focus();
        }
    });
};

// 处理取消
const handleCancel = () => {
    newComment.value = '';
    emit('cancel');
};

// 处理提交
const handleSubmit = async () => {
    const content = newComment.value.trim();
    if (!content || submittingComment.value) return;

    submittingComment.value = true;
    
    try {
        // 触发提交事件，将数据传递给父组件处理
        console.log(props.isReplyMode);
        console.log(props.replyToUser.id);
        emit('submit', {
            content,
            isReply: props.isReplyMode,
            replyToUserId: props.isReplyMode ? props.replyToUser.id : null
        });
        
        // 提交成功后清空输入框
        newComment.value = '';
    } finally {
        submittingComment.value = false;
    }
};

// 重置组件状态
const reset = () => {
    newComment.value = '';
    submittingComment.value = false;
};

// 暴露重置方法供父组件调用
defineExpose({
    reset
});
</script>
