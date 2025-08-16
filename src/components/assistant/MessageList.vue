<template>
  <div class="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-4" ref="messageContainer">
    <!-- 欢迎消息 -->
    <div v-if="messages.length === 0" class="flex items-start">
      <div class="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-r from-blue-600 to-blue-800 flex items-center justify-center">
        <i class="iconfont icon-jiqiren text-white"></i>
      </div>
      <div class="ml-3 max-w-[80%]">
        <div class="bg-white border border-gray-200 p-3 rounded-2xl rounded-tl-none shadow-sm">
          <p class="text-sm">您好！我是引文网站的智能助手，有什么可以帮助您的吗？</p>
        </div>
        <p class="text-xs text-gray-500 mt-1">刚刚</p>
      </div>
    </div>
    
    <!-- 消息列表 -->
    <div 
      v-for="message in messages" 
      :key="message.id"
      class="flex items-start animate-fadeIn"
      :class="message.senderType === 0 ? 'justify-end' : ''"
    >
      <!-- 非用户消息的头像 -->
      <div v-if="message.senderType !== 0" class="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-r from-blue-600 to-blue-800 flex items-center justify-center">
        <i v-if="message.senderType === 1" class="iconfont icon-jiqiren text-white"></i>
        <i v-if="message.senderType === 2" class="iconfont icon-admin text-white"></i>
      </div>
      
      <!-- 消息内容 -->
      <div 
        :class="message.senderType === 0 ? 'mr-3' : 'ml-3'"
        class="max-w-[80%]"
      >
        <div 
          :class="message.senderType === 0 ? 'bg-blue-100 text-gray-800 rounded-br-none' : 
                  message.senderType === 1 ? 'bg-white border border-gray-200 rounded-bl-none' : 
                  'bg-green-100 border border-green-200 rounded-bl-none'"
          class="p-4 rounded-2xl shadow-sm"
        >
          <p class="text-sm whitespace-pre-wrap">{{ message.content }}</p>
          <span v-if="message.senderType === 2" class="inline-block mt-1 text-xs bg-green-200 text-green-800 px-2 py-0.5 rounded-full">
            管理员回复
          </span>
        </div>
        <p class="text-xs text-gray-500 mt-1 text-right">
          {{ formatTime(message.sendTime) }}
        </p>
      </div>
      
      <!-- 用户消息的头像 -->
      <div v-if="message.senderType === 0" class="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-r from-blue-600 to-blue-800 flex items-center justify-center">
        <img :src="userAvatar" alt="用户头像" class="w-8 h-8 rounded-full object-cover">
      </div>
    </div>
    
    <!-- 正在输入提示 -->
    <div v-if="isTyping" class="flex items-start">
      <div class="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-r from-blue-600 to-blue-800 flex items-center justify-center">
        <i class="iconfont icon-jiqiren text-white"></i>
      </div>
      <div class="ml-3 max-w-[80%]">
        <div class="bg-white border border-gray-200 p-4 rounded-2xl rounded-bl-none shadow-sm">
          <div class="flex space-x-1">
            <div class="w-2 h-2 rounded-full bg-gray-600 animate-bounce"></div>
            <div class="w-2 h-2 rounded-full bg-gray-600 animate-bounce" style="animation-delay: 0.2s"></div>
            <div class="w-2 h-2 rounded-full bg-gray-600 animate-bounce" style="animation-delay: 0.4s"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed, nextTick } from 'vue';
import { useStore } from 'vuex'

const store = useStore()
const userAvatar = computed(() => store.state.user?.avatarUrl || '/images/default-avatar.jpg')

// 接收父组件传递的props
const props = defineProps({
  messages: {
    type: Array,
    default: () => []
  },
  isTyping: {
    type: Boolean,
    default: false
  }
});

// 消息容器引用
const messageContainer = ref(null);

// 监听消息变化，自动滚动到底部
watch(
  () => props.messages,
  () => {
    scrollToBottom();
  },
  { deep: true }
);

// 监听正在输入状态变化
watch(
  () => props.isTyping,
  () => {
    scrollToBottom();
  }
);

// 格式化时间显示
const formatTime = (timestamp) => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

// 滚动到消息底部
const scrollToBottom = () => {
  nextTick(() => {
    if (messageContainer.value) {
      messageContainer.value.scrollTop = messageContainer.value.scrollHeight;
    }
  });
};

// 初始时滚动到底部
nextTick(() => {
  scrollToBottom();
});
</script>

<style scoped>
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-fadeIn {
  animation: fadeIn 0.3s ease-out forwards;
}

/* 滚动条样式 */
.overflow-y-auto::-webkit-scrollbar {
  width: 6px;
}

.overflow-y-auto::-webkit-scrollbar-track {
  background: transparent;
}

.overflow-y-auto::-webkit-scrollbar-thumb {
  background-color: rgba(156, 163, 175, 0.5);
  border-radius: 3px;
}

.overflow-y-auto::-webkit-scrollbar-thumb:hover {
  background-color: rgba(156, 163, 175, 0.8);
}
</style>