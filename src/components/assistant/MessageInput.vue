<template>
  <div class="p-4 border-t border-gray-200 bg-white">
    <div class="flex flex-col space-y-3">
      <!-- 工具栏 -->
      <div class="flex items-center space-x-3 text-gray-500">
        <button 
          @click="toggleEmojiPicker"
          class="p-2 hover:bg-gray-100 rounded-full transition-colors"
          :disabled="disabled"
        >
          <i class="fa fa-smile-o"></i>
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
      />
      
      <!-- 输入框 -->
      <div class="relative">
        <textarea 
          v-model="messageContent"
          :disabled="disabled"
          placeholder="请输入您的问题..."
          class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all resize-none"
          rows="3"
          @keydown.enter.exact="handleSend"
          @keydown.enter.shift="addNewLine"
          @focus="showEmojiPicker = false"
        ></textarea>
      </div>
      
      <!-- 发送按钮 -->
      <button 
        @click="handleSend"
        class="w-full py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center font-medium"
        :disabled="!messageContent.trim() || disabled"
      >
        <i class="fa fa-paper-plane mr-2"></i>发送消息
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
  const content = messageContent.value.trim();
  if (content) {
    emit('send-message', content);
    messageContent.value = ''; // 清空输入框
  }
};
</script>
