<template>
  <div 
    v-if="isVisible"
    class="fixed z-40 bg-white rounded-lg shadow-2xl flex flex-col transition-all duration-300 ease-in-out"
    :style="{ 
      bottom: isMobile ? '0' : '30px', 
      right: isMobile ? '0' : '10px',
      left: isMobile ? '0' : 'auto',
      height: isMobile ? '90vh' : '500px',
      width: isMobile ? '100%' : '720px',
    }"
    ref="chatWindow"
  >
    <!-- 顶部标题栏 - 确保z-index高于历史面板 -->
    <div class="p-4 bg                bg-gradient-to-r from-blue-600 to-blue-800 
                flex justify-between items-center 
                rounded-t-lg 
                relative z-20">
      <div class="flex items-center space-x-2">
        <div class="w-8 h-8 bg-white rounded-full flex items-center justify-center">
          <i class="iconfont icon-jiqiren text-blue-600"></i>
        </div>
        <h3 class="font-semibold text-white text-base md:text-lg">智能助手</h3>
      </div>
      <div class="flex space-x-2">
        <button 
          @click="toggleHistoryPanel"
          class="p-1.5 text-white hover:bg-blue-500 rounded-full transition-colors"
          aria-label="历史记录"
        >
          <i class="iconfont icon-lishijilu"></i>
        </button>
        <button 
          @click="minimizeWindow"
          class="p-1.5 text-white hover:bg-blue-500 rounded-full transition-colors hidden md:flex"
          aria-label="最小化"
        >
          <i class="iconfont icon-zuixiaohua"></i>
        </button>
        <button 
          @click="closeWindow"
          class="p-1.5 text-white hover:bg-blue-500 rounded-full transition-colors"
          aria-label="关闭"
        >
          <i class="iconfont icon-guanbi"></i>
        </button>
      </div>
    </div>

    <!-- 主内容区 -->
    <div class="flex flex-1 min-h-0 bg-gray-50">
      <!-- 历史记录面板 - 修复移动端样式 -->
      <div 
        v-if="showHistoryPanel" 
        class="w-48 border-r bg-white overflow-y-auto flex-shrink-0"
        :class="{ 
          'hidden': !showHistoryPanel && !isMobile, 
          'absolute top-full left-0 right-0 bottom-0 z-10 h-[calc(90vh-64px)]': isMobile && showHistoryPanel 
        }"
      >
        <div class="p-2">
          <div class="flex justify-between items-center mb-2">
             <HistoryPanel
                :dialogs="dialogs"
                :selectedDialogId="selectedDialogId"
                @new-dialog="createNewDialog"
                @select-dialog="selectDialog"
              />
          </div>
        </div>
      </div>
      
      <!-- 消息区域 -->
      <div class="flex-1 flex flex-col min-h-0">
        <!-- 消息列表容器 -->
        <div class="flex-1 overflow-y-auto p-4" ref="messageContainer">
          <MessageList 
            :messages="messages" 
            :is-typing="isTyping"
          />
          <div ref="scrollTrigger" class="h-1"></div>
        </div>
        
        <!-- 输入区域 -->
        <div class="border-t p-2 bg-white">
          <div class="relative max-h-[100px]">
            <MessageInput
              :disabled="isTyping"
              @send-message="handleSendMessage"
              @add-emoji="addEmoji"
              @ai-type-changed = "selectAiType"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
  
  <!-- 最小化状态 -->
  <div 
    v-if="isMinimized && !isVisible"
    class="fixed z-40 bg-gradient-to-r from-blue-600 to-blue-800 px-4 py-2 rounded-t-lg shadow-lg cursor-pointer transition-all"
    :style="{ 
      bottom: '100px', 
      right: '1px',
      width: isMobile ? '100%' : 'auto',
      maxWidth: isMobile ? '100%' : '200px'
    }"
    @click="restoreWindow"
  >
    <div class="flex items-center justify-center text-white">
      <i class="iconfont icon-comments mr-2"></i>
      <span>智能助手</span>
      <span v-if="unreadCount > 0" class="ml-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
        {{ unreadCount }}
      </span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed, watch, nextTick } from 'vue';
import { useAssistantStore } from '../../store/assistantStore';
import { getPosition, savePosition } from '../../utils/positionStorage';
import { formatMessage } from '../../utils/messageFormatter';
import MessageList from './MessageList.vue';
import HistoryPanel from './HistoryPanel.vue';
import MessageInput from './MessageInput.vue';

// 常用表情列表
const commonEmojis = ['😊', '👍', '🎉', '❓', '🙏', '😮', '😢', '🥳', '💪', '👌'];

// 状态管理
const assistantStore = useAssistantStore();
const isVisible = computed(() => assistantStore.isVisible);
const isMinimized = computed(() => assistantStore.isMinimized);
const messages = computed(() => assistantStore.messages);
const dialogs = computed(() => assistantStore.dialogs);
const selectedDialogId = computed(() => assistantStore.selectedDialogId);
const unreadCount = computed(() => assistantStore.unreadCount);
const isTyping = ref(false);
const showHistoryPanel = ref(true);
const messageContent = ref('');
const showEmojiPicker = ref(false);

// 消息容器和滚动相关引用
const messageContainer = ref(null);
const scrollTrigger = ref(null);
let scrollTimeout = null;
const messageInput = ref(null);

// 设备检测
const isMobile = ref(false);
const checkIsMobile = () => {
  const newIsMobile = window.innerWidth < 768;
  if (newIsMobile !== isMobile.value) {
    isMobile.value = newIsMobile;
    resetPositionForDevice();
  }
  if (isMobile.value) {
    showHistoryPanel.value = false;
  }
};

// 窗口位置
const position = ref(getPosition() || { bottom: 30, right: 30 });

// 直接定位到消息列表底部
const scrollToBottom = () => {
  if (!messageContainer.value) return;
  
  if (scrollTimeout) {
    clearTimeout(scrollTimeout);
    scrollTimeout = null;
  }
  
  messageContainer.value.scrollTop = messageContainer.value.scrollHeight;
};

// 初始化
onMounted(async () => {
  checkIsMobile();
  window.addEventListener('resize', checkIsMobile);
  
  if (isVisible.value) {
    assistantStore.initWebSocket();
  }
  
  nextTick(() => {
    scrollToBottom();
  });
  
  onUnmounted(() => {
    window.removeEventListener('resize', checkIsMobile);
    if (scrollTimeout) clearTimeout(scrollTimeout);
  });
});

// 窗口控制方法
const closeWindow = () => {
  assistantStore.isVisible = false;
  assistantStore.isMinimized = false;
};

const minimizeWindow = () => {
  assistantStore.setIsMinimized(true);
};

const restoreWindow = () => {
  assistantStore.setIsMinimized(false);
  assistantStore.initWebSocket();
  nextTick(() => {
    scrollToBottom();
  });
};

// 历史面板控制
const toggleHistoryPanel = () => {
  showHistoryPanel.value = !showHistoryPanel.value;
  nextTick(() => {
    scrollToBottom();
  });
};

// 对话管理
const selectDialog = async (dialogId) => {
  if(isMobile.value) {
    showHistoryPanel.value = false;
  }
  await assistantStore.selectDialog(dialogId);
  messageContent.value = '';
  nextTick(() => {
    scrollToBottom();
  });
};

const createNewDialog = async () => {
  await assistantStore.createNewDialog();
  messageContent.value = '';
  nextTick(() => {
    scrollToBottom();
  });
};

const selectAiType = (type) => {
  console.log('选择AI类型:', type);
  assistantStore.selectAiType = type;
};
// 发送消息
const handleSendMessage = async (messageInput) => {
  messageContent.value = messageInput;
  const content = messageContent.value;
  console.log('发送消息:', content);
  if (!content) return;
  
  showEmojiPicker.value = false;
  const userMessage = formatMessage(content, 0);
  await assistantStore.addMessage(userMessage);
  
  messageContent.value = '';
  
  nextTick(() => {
    scrollToBottom();
  });
  
  isTyping.value = true;
  try {
    await assistantStore.sendMessage(content);
  } catch (error) {
    console.error('发送消息失败:', error);
    const errorMessage = formatMessage('抱歉，发送消息失败，请重试', 1);
    await assistantStore.addMessage(errorMessage);
  } finally {
    isTyping.value = false;
    nextTick(() => {
      scrollToBottom();
    });
  }
};

// 添加表情
const addEmoji = (emoji) => {
  if (messageInput.value) {
    messageInput.value += emoji;
  }
  nextTick(() => {
    const textarea = document.querySelector('textarea');
    if (textarea) textarea.focus();
  });
};

// 监听消息变化
watch(messages, () => {
  nextTick(() => {
    scrollToBottom();
  });
}, { deep: true });

// 监听对话切换
watch(selectedDialogId, () => {
  messageContent.value = '';
  nextTick(() => {
    scrollToBottom();
  });
});

// 监听窗口可见性变化
watch(isVisible, (newVal) => {
  if (newVal) {
    nextTick(() => {
      scrollToBottom();
    });
  }
});

// 根据设备类型重置位置
const resetPositionForDevice = () => {
  if (!isMobile.value) {
    position.value = getPosition() || { bottom: 30, right: 30 };
    savePosition(position.value);
  }
};
</script>

<style scoped>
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
  transition: background-color 0.3s ease;
}

.overflow-y-auto::-webkit-scrollbar-thumb:hover {
  background-color: rgba(156, 163, 175, 0.8);
}

/* 移除平滑滚动效果 */
.overflow-y-auto {
  scroll-behavior: auto;
}

/* 动画效果 */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-fade-in {
  animation: fadeIn 0.3s ease-out forwards;
}

/* 输入框样式 */
textarea {
  font-family: inherit;
  font-size: 14px;
  line-height: 1.4;
  transition: all 0.2s ease;
}

/* 移动端历史面板样式补充 */
@media (max-width: 767px) {
  .absolute.top-full {
    top: 64px; /* 与标题栏高度匹配 */
    box-shadow: -2px 0 10px rgba(0, 0, 0, 0.1);
    animation: slideIn 0.3s ease-out forwards;
  }
  
  @keyframes slideIn {
    from { transform: translateX(-100%); }
    to { transform: translateX(0); }
  }
}
</style>
