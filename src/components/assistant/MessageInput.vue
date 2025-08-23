<template>
  <div class="flex items-center bg-gray-800 rounded-lg px-3 py-2">
    <!-- AI 类型选择器 -->
    <div class="relative mr-3">
      <button
        class="flex items-center text-white bg-gray-700 rounded-md px-2 py-1 hover:bg-gray-600 transition-colors"
        @click="toggleAiSelector"
      >
        {{ selectedAiType }}
       <i class="iconfont icon-icon-arrow-down"></i>
      </button>
      <div
        v-if="showAiSelector"
        class="absolute left-0 mt-1 w-32 bg-gray-700 text-white rounded-md shadow-md z-10"
      >
        <button
          v-for="type in aiTypes"
          :key="type"
          class="block w-full px-2 py-1 hover:bg-gray-600 transition-colors"
          @click="selectAiType(type)"
        >
         <i class="iconfont icon-icon-check" v-if="selectedAiType === type"></i> {{ type }}
        </button>
      </div>
    </div>
    <!-- 输入框 -->
    <textarea
      v-model="messageContent"
      class="flex-1 bg-gray-700 text-white rounded-md px-3 py-2 mr-3 resize-none outline-none"
      placeholder="有问题，尽管问，shift+enter换行"
      :disabled="disabled"
      @keydown.enter.exact="handleSend"
    ></textarea>

    <!-- 右侧功能按钮 -->
    <div class="flex items-center space-x-2">
      <button
        @click="handleSend"
        class="text-white bg-green-600 rounded-md p-2 hover:bg-green-500 transition-colors"
        :disabled="!messageContent.trim() || disabled"
      >
       <i class="iconfont icon-fasong"></i>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

// 接收父组件传递的 props
const props = defineProps({
  disabled: {
    type: Boolean,
    default: false
  }
});

// 定义 emits
const emit = defineEmits(['send-message', 'ai-type-changed']);

// 组件状态
const messageContent = ref('');
const aiTypes = ['Baidu', 'deepSeek']; // AI 类型列表，可扩展
const selectedAiType = ref('Baidu'); // 默认选择 Baidu
const showAiSelector = ref(false); // 控制 AI 选择器显示状态

// 切换 AI 选择器显示状态
const toggleAiSelector = () => {
  showAiSelector.value = !showAiSelector.value;
};

// 选择 AI 类型
const selectAiType = (type) => {
  selectedAiType.value = type;
  emit('ai-type-changed', type); // 通知父组件 AI 类型已变更
  showAiSelector.value = false; // 选择后关闭下拉框
};


// 处理发送消息
const handleSend = () => {
  console.log('发送消息：', messageContent.value);
  const messageInput = messageContent.value;
  if (messageInput) {
    emit('send-message', messageInput);
    messageContent.value = ''; // 清空输入框
  }
};
</script>

<style scoped>
/* 可根据需要补充一些自定义样式微调，
   主要样式已通过 Tailwind CSS  utility class 实现 */
textarea {
  min-height: 40px;
  max-height: 120px;
}
</style>