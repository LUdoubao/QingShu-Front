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
    <!-- 顶部标题栏 -->
    <div class="p-4 bg-gradient-to-r from-blue-600 to-blue-800 flex justify-between items-center rounded-t-lg">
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
      <!-- 历史记录面板 -->
      <div 
        v-if="showHistoryPanel" 
        class="w-48 border-r bg-white overflow-y-auto flex-shrink-0"
        :class="{ 'hidden': !showHistoryPanel && !isMobile, 'absolute inset-0 z-10': isMobile && showHistoryPanel }"
      >
        <div class="p-2">
          <!-- <div class="flex justify-between items-center mb-2">
            <h4 class="font-medium text-gray-700">对话历史</h4>
            <button 
              @click="createNewDialog"
              class="p-1 text-blue-600 hover:bg-blue-100 rounded-full"
            >
              <i class="iconfont icon-xinzeng"></i>
            </button>
          </div>
          
          <div 
            v-for="dialog in dialogs" 
            :key="dialog.dialogId"
            @click="selectDialog(dialog.dialogId)"
            class="p-2 mb-1 rounded cursor-pointer hover:bg-blue-50 transition-colors"
            :class="{ 'bg-blue-100': dialog.dialogId === selectedDialogId }"
          >
            <div class="text-sm truncate">{{ dialog.title || '新对话' }}</div>
            <div class="text-xs text-gray-500 truncate">{{ dialog.lastMessage.content || '暂无消息' }}</div>
          </div> -->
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
          <!-- 引入消息列表组件 -->
          <MessageList 
            :messages="messages" 
            :is-typing="isTyping"
          />
          <div ref="scrollTrigger" class="h-1"></div>
        </div>
        
        <!-- 输入区域 -->
        <div class="border-t p-3 bg-white">
          <div class="relative">
            <!-- 表情选择器 -->
            <div v-if="showEmojiPicker" class="absolute bottom-full mb-2 left-0 right-0 bg-white rounded-lg shadow-lg p-2 border border-gray-200 z-10">
              <div class="flex flex-wrap gap-1 max-h-36 overflow-y-auto p-1">
                <button 
                  v-for="emoji in commonEmojis" 
                  :key="emoji"
                  @click="addEmoji(emoji)"
                  class="p-1.5 text-lg hover:bg-gray-100 rounded transition-colors"
                >
                  {{ emoji }}
                </button>
              </div>
            </div>
            
            <div class="flex items-end gap-2">
              <button 
                @click="toggleEmojiPicker"
                class="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                aria-label="添加表情"
              >
                <i class="iconfont icon-biaoqing text-lg"></i>
              </button>
              
              <textarea
                v-model="messageContent"
                ref="messageInput"
                @keydown.enter.exact="handleSendMessage"
                @keydown.enter.shift="handleNewLine"
                placeholder="输入消息..."
                class="flex-1 min-h-[40px] max-h-[120px] px-4 py-2 rounded-full border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none resize-none transition-all"
                :disabled="isTyping"
              ></textarea>
              
              <button
                @click="handleSendMessage"
                :disabled="!messageContent.trim() || isTyping"
                class="p-3 rounded-full bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800 transition-all flex items-center justify-center shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="发送消息"
              >
                <i class="iconfont icon-fasong"></i>
              </button>
            </div>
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
  
  // 清除之前的定时器
  if (scrollTimeout) {
    clearTimeout(scrollTimeout);
    scrollTimeout = null;
  }
  
  // 直接设置滚动位置到底部
  messageContainer.value.scrollTop = messageContainer.value.scrollHeight;
};

// 初始化
onMounted(async () => {
  checkIsMobile();
  window.addEventListener('resize', checkIsMobile);
  
  if (isVisible.value) {
    assistantStore.initWebSocket();
  }
  
  // 初始加载时直接定位到底部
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
  
  // 恢复窗口时直接定位到底部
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

// 表情选择器控制
const toggleEmojiPicker = () => {
  showEmojiPicker.value = !showEmojiPicker.value;
};

// 对话管理
const selectDialog = async (dialogId) => {
  await assistantStore.selectDialog(dialogId);
  messageContent.value = '';
  
  // 切换对话后直接定位到底部
  nextTick(() => {
    scrollToBottom();
  });
};

const createNewDialog = async () => {
  await assistantStore.createNewDialog();
  messageContent.value = '';
  
  // 新建对话后直接定位到底部
  nextTick(() => {
    scrollToBottom();
  });
};

// 发送消息
const handleSendMessage = async () => {
  console.log('发送消息111',assistantStore.selectedDialogId)
  const content = messageContent.value.trim();
  if (!content) return;
  showEmojiPicker.value = false;
  const userMessage = formatMessage(content, 0);
  await assistantStore.addMessage(userMessage);
  
  messageContent.value = '';
  
  // 发送消息后立即定位到底部
  nextTick(() => {
    scrollToBottom();
  });
  
  isTyping.value = true;
  try {
    console.log('发送消息2222:', assistantStore.selectedDialogId);
    await assistantStore.sendMessage(content);
  } catch (error) {
    console.error('发送消息失败:', error);
    const errorMessage = formatMessage('抱歉，发送消息失败，请重试', 1);
    await assistantStore.addMessage(errorMessage);
  } finally {
    isTyping.value = false;
    
    // 接收回复后再次定位到底部
    nextTick(() => {
      scrollToBottom();
    });
    
    // 发送消息后重新聚焦输入框
    nextTick(() => {
      if (messageInput.value) {
        messageInput.value.focus();
      }
    });
  }
};

// 处理Shift+Enter换行
const handleNewLine = () => {
  messageContent.value += '\n';
};

// 添加表情
const addEmoji = (emoji) => {
  messageContent.value += emoji;
  nextTick(() => {
    const textarea = document.querySelector('textarea');
    if (textarea) textarea.focus();
  });
};

// 监听消息变化，直接定位到底部
watch(messages, () => {
  nextTick(() => {
    scrollToBottom();
  });
}, { deep: true });

// 监听对话切换，清空输入框并定位到底部
watch(selectedDialogId, () => {
  messageContent.value = '';
  nextTick(() => {
    scrollToBottom();
  });
});

// 监听窗口可见性变化，确保打开时直接定位到底部
watch(isVisible, (newVal) => {
  if (newVal) {
    // 窗口变为可见时，等待DOM更新后定位到底部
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
</style>