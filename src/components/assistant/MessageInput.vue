<template>
  <div class="p-1 border-gray-200 bg-white max-h-[100px]">
    <!-- 工具栏 -->
    <div class="flex items-center space-x-3 text-gray-500 max-h-[20px]">
      <button 
        @click="toggleEmojiPicker"
        class="p-2 hover:bg-gray-100 rounded-full transition-colors"
        :disabled="disabled"
      >
        <i class="iconfont icon-biaoqing"></i>
      </button>
      <button 
        class="p-2 hover:bg-gray-100 rounded-full transition-colors"
        :disabled="disabled"
      >
        <i class="fa fa-paperclip"></i>
      </button>
      <div class="flex-1"></div>
      <span class="text-xs text-gray-400">Shift+Enter换行</span>
    </div>
    
    <!-- 表情选择器 -->
    <EmojiPicker 
      v-if="showEmojiPicker"
      @select-emoji="handleEmojiSelect"
      @close="showEmojiPicker = false"
      class="mb-2"
    />
    
    <!-- 输入区域与发送按钮组合 -->
    <div class="flex items-end gap-2">
      <!-- 输入框 -->
      <textarea 
        v-model="messageContent"
        :disabled="disabled"
        placeholder="请输入您的问题..."
        class="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all resize-none"
        :style="{ minHeight: '40px', maxHeight: '120px' }"
        @keydown.enter.exact="handleSend"
        @keydown.enter.shift="addNewLine"
        @focus="showEmojiPicker = false"
      ></textarea>
      
      <!-- 发送按钮 - 位于输入框右侧 -->
      <button 
        @click="handleSend"
        class="p-3 bg-primary rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center font-medium shrink-0"
        :disabled="!messageContent.trim() || disabled"
        aria-label="发送消息"
      >
        <i class="iconfont icon-fasong"></i>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue';
import EmojiPicker from '../common/EmojiPicker.vue';

// 接收父组件传递的props
const props = defineProps({
  disabled: {
    type: Boolean,
    default: false
  }
});

// 定义 emits
const emit = defineEmits(['send-message', 'add-emoji']);

// 组件状态
const messageContent = ref('');
const showEmojiPicker = ref(false);

// 切换表情选择器显示状态
const toggleEmojiPicker = () => {
  showEmojiPicker.value = !showEmojiPicker.value;
};

// 处理表情选择
const handleEmojiSelect = (emoji) => {
  messageContent.value += emoji;
  showEmojiPicker.value = false;
  
  // 聚焦到输入框
  nextTick(() => {
    const textarea = document.querySelector('textarea');
    if (textarea) textarea.focus();
  });
  
  // 通知父组件添加了表情
  emit('add-emoji', emoji);
};

// 添加换行
const addNewLine = () => {
  messageContent.value += '\n';
};

// 处理发送消息
const handleSend = () => {
  const messageInput = messageContent.value.trim();
  if (messageInput) {
    emit('send-message', messageInput);
    messageContent.value = ''; // 清空输入框
  }
};
</script>

<style scoped>
/* 输入框自动调整高度的关键样式 */
textarea {
  overflow: hidden;
  line-height: 1.6;
  font-size: 14px;
  transition: all 0.2s ease;
}

/* 禁用状态样式优化 */
textarea:disabled {
  background-color: #f9fafb;
  cursor: not-allowed;
  opacity: 0.8;
}

/* 发送按钮样式优化 */
button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
}

/* 按钮图标居中 */
.iconfont {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
