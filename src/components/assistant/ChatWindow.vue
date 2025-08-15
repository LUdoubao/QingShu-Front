<template>
  <div 
    v-if="isVisible"
    class="fixed z-40 w-full max-w-md bg-white rounded-lg shadow-2xl flex flex-col transition-all duration-300 ease-in-out"
    :style="{ 
      // 移动端固定在底部，桌面端使用位置属性
      bottom: isMobile ? '10px' : position.bottom + 'px', 
      right: isMobile ? '10px' : position.right + 'px',
      left: isMobile ? '10px' : 'auto',
      height: isMobile ? '60vh' : '600px',
      maxHeight: isMobile ? 'calc(100vh - 0px)' : '600px',
      width: isMobile ? '100%' : 'auto',
      touchAction: isDragging ? 'none' : 'auto'
    }"
    ref="chatWindow"
  >
    <!-- 窗口头部 - 拖拽区域 -->
    <div 
      class="p-4 bg-gradient-to-r from-primary to-primary-dark text-white flex justify-between items-center"
      :class="{ 'cursor-move': !isMobile }" 
      ref="dragHandle"
      @mousedown="!isMobile && startDragging($event)"
      @mouseup="!isMobile && stopDragging"
      @mouseleave="!isMobile && stopDragging"
      @touchstart="!isMobile && startTouchDrag($event)"
      @touchend="!isMobile && stopDragging"
    >
      <div class="flex items-center">
        <i class="fa fa-robot mr-2 text-lg"></i>
        <h3 class="font-semibold text-base md:text-lg">智能助手</h3>
      </div>
      <div class="flex space-x-2">
        <button 
          @click="toggleHistoryPanel"
          class="p-1.5 hover:bg-white/20 rounded-full transition-colors"
          :class="{ 'md:hidden': !showHistoryPanel }"
          aria-label="历史记录"
        >
          <i class="fa fa-history"></i>
        </button>
        <button 
          @click="minimizeWindow"
          class="p-1.5 hover:bg-white/20 rounded-full transition-colors hidden md:flex"
          aria-label="最小化"
        >
          <i class="fa fa-window-minimize"></i>
        </button>
        <button 
          @click="closeWindow"
          class="p-1.5 hover:bg-white/20 rounded-full transition-colors"
          aria-label="关闭"
        >
          <i class="fa fa-times"></i>
        </button>
      </div>
    </div>

    <!-- 主内容区 -->
    <div class="flex flex-1 overflow-hidden">
      <!-- 历史记录面板 - 移动端优化为可收起 -->
      <HistoryPanel 
        v-if="showHistoryPanel" 
        :dialogs="dialogs"
        :selectedDialogId="selectedDialogId"
        @select-dialog="selectDialog"
        @new-dialog="createNewDialog"
        :class="{ 'w-64': !isMobile, 'w-full': isMobile, 'fixed inset-0 z-50 bg-white': isMobile && showHistoryPanel }"
      />
      
      <!-- 消息区域 -->
      <div class="flex-1 flex flex-col overflow-hidden">
        <MessageList 
          :messages="messages" 
          :is-typing="isTyping"
        />
        <MessageInput 
          :disabled="isTyping"
          @send-message="handleSendMessage"
          @add-emoji="addEmoji"
          :class="{ 'p-2': isMobile, 'p-4': !isMobile }"
        />
      </div>
    </div>
  </div>
  
  <!-- 最小化状态 - 移动端优化 -->
  <div 
    v-if="isMinimized && !isVisible"
    class="fixed z-40 bg-gradient-to-r from-primary to-primary-dark text-white px-4 py-2 rounded-t-lg shadow-lg cursor-pointer transition-all transform hover:scale-105"
    :style="{ 
      bottom: '0px', 
      right: position.right + 'px',
      width: isMobile ? '100%' : 'auto',
      maxWidth: isMobile ? '100%' : '200px'
    }"
    @click="restoreWindow"
  >
    <div class="flex items-center justify-center">
      <i class="fa fa-comments mr-2"></i>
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
import MessageList from './MessageList.vue';
import MessageInput from './MessageInput.vue';
import HistoryPanel from './HistoryPanel.vue';
import { formatMessage } from '../../utils/messageFormatter';

// 节流函数 - 优化拖拽性能
const throttle = (func, limit) => {
  let lastCall = 0;
  return function(...args) {
    const now = Date.now();
    if (now - lastCall >= limit) {
      lastCall = now;
      return func.apply(this, args);
    }
  };
};

// 状态管理
const assistantStore = useAssistantStore();
const isVisible = computed(() => assistantStore.isVisible);
const isMinimized = computed(() => assistantStore.isMinimized);
const messages = computed(() => assistantStore.messages);
const dialogs = computed(() => assistantStore.dialogs);
const selectedDialogId = computed(() => assistantStore.selectedDialogId);
const unreadCount = computed(() => assistantStore.unreadCount);
const isTyping = ref(false);
const showHistoryPanel = ref(false);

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

// 窗口位置和拖拽状态
const position = ref(getPosition() || { bottom: 30, right: 30 });
const isDragging = ref(false);
const dragOffset = ref({ x: 0, y: 0 });
const startPos = ref({ x: 0, y: 0 });
const dragHandle = ref(null);
const chatWindow = ref(null);
const windowSize = ref({ width: 0, height: 0 });
const originalBodyOverflow = ref('');

// 初始化窗口尺寸
const initWindowSize = () => {
  if (chatWindow.value) {
    const rect = chatWindow.value.getBoundingClientRect();
    windowSize.value = {
      width: rect.width,
      height: rect.height
    };
  }
};

// 根据设备类型重置位置
const resetPositionForDevice = () => {
  if (isMobile.value) {
    return;
  } else {
    position.value = getPosition() || { bottom: 30, right: 30 };
    savePosition(position.value);
  }
};

// 初始化
onMounted(async () => {
  checkIsMobile();
  window.addEventListener('resize', checkIsMobile);
  await assistantStore.loadDialogs();
  
  if (isVisible.value) {
    initWebSocket();
  }
  
  nextTick(() => {
    initWindowSize();
    // 窗口大小变化时重新计算尺寸
    window.addEventListener('resize', initWindowSize);
  });
});

// 清理事件监听
onUnmounted(() => {
  window.removeEventListener('resize', checkIsMobile);
  window.removeEventListener('resize', initWindowSize);
  document.removeEventListener('mousemove', handleDragGlobal);
  document.removeEventListener('mouseup', handleMouseUpGlobal);
  document.removeEventListener('touchmove', handleTouchMoveGlobal);
  document.removeEventListener('touchend', handleTouchEndGlobal);
});

// 鼠标拖拽开始
const startDragging = (e) => {
  // 只处理左键点击
  if (e.button !== 0) return;
  
  if (!dragHandle.value || !chatWindow.value) return;
  
  // 确保点击的是拖拽区域
  if (e.target === dragHandle.value || dragHandle.value.contains(e.target)) {
    e.stopPropagation();
    e.preventDefault();
    
    startPos.value = { x: e.clientX, y: e.clientY };
    initDrag(e.clientX, e.clientY);
  }
};

// 触摸拖拽开始（针对触摸屏设备）
const startTouchDrag = (e) => {
  if (!dragHandle.value || !chatWindow.value || e.touches.length !== 1) return;
  
  const touch = e.touches[0];
  startPos.value = { x: touch.clientX, y: touch.clientY };
  initDrag(touch.clientX, touch.clientY);
  
  e.stopPropagation();
  e.preventDefault();
};

// 初始化拖拽状态
const initDrag = (clientX, clientY) => {
  isDragging.value = true;
  initWindowSize();
  
  // 计算拖拽偏移量
  const rect = chatWindow.value.getBoundingClientRect();
  dragOffset.value = {
    x: clientX - rect.left,
    y: clientY - rect.top
  };
  
  // 保存原始body状态
  originalBodyOverflow.value = document.body.style.overflow || '';
  document.body.style.userSelect = 'none';
  document.body.style.overflow = 'hidden';
  
  // 添加拖拽样式
  chatWindow.value.classList.add('dragging');
  
  // 添加全局事件监听
  document.addEventListener('mousemove', handleDragGlobal);
  document.addEventListener('mouseup', handleMouseUpGlobal);
  document.addEventListener('touchmove', handleTouchMoveGlobal);
  document.addEventListener('touchend', handleTouchEndGlobal);
};

// 鼠标拖拽处理
const handleDrag = throttle((e) => {
  e.preventDefault();
  handleDragMovement(e.clientX, e.clientY);
}, 10);

// 全局鼠标移动处理
const handleDragGlobal = (e) => {
  if (isDragging.value) {
    e.preventDefault();
    handleDrag(e);
  }
};

// 触摸移动处理
const handleTouchMoveGlobal = throttle((e) => {
  if (isDragging.value && e.touches.length === 1) {
    const touch = e.touches[0];
    handleDragMovement(touch.clientX, touch.clientY);
    e.preventDefault();
  }
}, 10);

// 触摸结束处理
const handleTouchEndGlobal = () => {
  stopDragging();
};

// 拖拽移动核心逻辑
const handleDragMovement = (clientX, clientY) => {
  if (isDragging.value && chatWindow.value) {
    // 计算新位置
    const newLeft = clientX - dragOffset.value.x;
    const newTop = clientY - dragOffset.value.y;
    
    // 计算右侧和底部位置
    const newRight = window.innerWidth - (newLeft + windowSize.value.width);
    const newBottom = window.innerHeight - (newTop + windowSize.value.height);
    
    // 限制在可视区域内
    const margin = 10;
    const maxRight = window.innerWidth - windowSize.value.width - margin;
    const maxBottom = window.innerHeight - windowSize.value.height - margin;
    
    // 更新位置
    position.value = {
      bottom: Math.max(margin, Math.min(newBottom, maxBottom)),
      right: Math.max(margin, Math.min(newRight, maxRight))
    };
  }
};

// 停止拖拽
const stopDragging = () => {
  if (isDragging.value) {
    isDragging.value = false;
    savePosition(position.value);
    
    // 恢复样式
    if (chatWindow.value) {
      chatWindow.value.classList.remove('dragging');
    }
    
    // 恢复页面状态
    document.body.style.userSelect = '';
    document.body.style.overflow = originalBodyOverflow.value;
    
    // 移除全局事件
    document.removeEventListener('mousemove', handleDragGlobal);
    document.removeEventListener('mouseup', handleMouseUpGlobal);
    document.removeEventListener('touchmove', handleTouchMoveGlobal);
    document.removeEventListener('touchend', handleTouchEndGlobal);
  }
};

// 全局鼠标抬起处理
const handleMouseUpGlobal = () => {
  stopDragging();
};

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
  initWebSocket();
};

// 历史面板控制
const toggleHistoryPanel = () => {
  showHistoryPanel.value = !showHistoryPanel.value;
  if (isMobile.value && showHistoryPanel.value) {
    chatWindow.value?.classList.add('history-open');
  } else {
    chatWindow.value?.classList.remove('history-open');
  }
};

// 对话管理
const selectDialog = async (dialogId) => {
  await assistantStore.selectDialog(dialogId);
  showHistoryPanel.value = false;
};

const createNewDialog = async () => {
  await assistantStore.createNewDialog();
  showHistoryPanel.value = false;
};

// 发送消息
const handleSendMessage = async (content) => {
  if (!content.trim()) return;
  
  const userMessage = formatMessage(content, 0);
  await assistantStore.addMessage(userMessage);
  
  isTyping.value = true;
  
  try {
    const response = await assistantStore.sendMessage(content);
    const aiMessage = formatMessage(response.content, 1);
    await assistantStore.addMessage(aiMessage);
  } catch (error) {
    console.error('发送消息失败:', error);
    const errorMessage = formatMessage('抱歉，发送消息失败，请重试', 1);
    await assistantStore.addMessage(errorMessage);
  } finally {
    isTyping.value = false;
  }
};

// 添加表情
const addEmoji = (emoji) => {
  // 处理添加表情到输入框的逻辑
};

// 监听位置变化并保存
watch(position, (newPos) => {
  if (!isMobile.value) {
    savePosition(newPos);
  }
}, { deep: true });

// 初始化WebSocket
const initWebSocket = () => {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const userId = assistantStore.userId || 'anonymous';
  const wsUrl = `${protocol}//${window.location.host}/ws/dialog?userId=${userId}`;
  
  const socket = new WebSocket(wsUrl);
  
  socket.onopen = () => {
    console.log('WebSocket连接已建立');
  };
  
  socket.onmessage = (event) => {
    console.log('收到WebSocket消息:', event.data);
    try {
      const message = JSON.parse(event.data);
      
      if (message.dialogId === selectedDialogId.value) {
        const newMessage = formatMessage(message.content, message.senderType);
        assistantStore.addMessage(newMessage);
        
        if (!isVisible.value && !isMinimized.value) {
          assistantStore.incrementUnreadCount();
        }
      }
    } catch (error) {
      console.error('解析WebSocket消息失败:', error);
    }
  };
  
  socket.onclose = () => {
    console.log('WebSocket连接已关闭，尝试重连...');
    setTimeout(initWebSocket, 5000);
  };
  
  socket.onerror = (error) => {
    console.error('WebSocket错误:', error);
  };
};
</script>
<style scoped>
/* 基础样式优化 */
.fixed {
  display: block !important;
}

/* 动画效果增强 */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-fade-in {
  animation: fadeIn 0.3s ease-out forwards;
}

/* 确保z-index正确 */
.z-40 {
  z-index: 40 !important;
}

.z-50 {
  z-index: 50 !important;
}

/* 响应式宽度调整 */
.max-w-md {
  max-width: 36rem !important;
  width: 100% !important;
}

/* 拖拽样式优化 - 仅桌面端 */
.dragging {
  cursor: grabbing !important;
  opacity: 0.95;
  box-shadow: 0 15px 30px rgba(0, 0, 0, 0.15) !important;
  transition: none !important;
  user-select: none;
  -webkit-user-select: none;
}

/* 拖拽区域样式增强 - 仅桌面端 */
.cursor-move {
  user-select: none;
  -webkit-user-select: none;
  transition: background-color 0.2s ease;
  cursor: grab !important;
  touch-action: none;
}

.cursor-move:active {
  background-color: #4a5568;
  cursor: grabbing !important;
}

/* 按钮交互优化 */
button {
  transition: all 0.2s ease;
}

button:hover {
  transform: translateY(-1px);
}

button:active {
  transform: translateY(0);
}

/* 移动端样式调整 */
@media (max-width: 767px) {
  .max-w-md {
    max-width: 100% !important;
    width: 100% !important;
    border-radius: 12px 12px 0 0 !important;
    left: 0 !important;
    right: 0 !important;
    bottom: 0 !important;
  }
  
  .flex-1 {
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
  }
  
  .history-open .cursor-move {
    display: none;
  }
  
  .md\\:hidden {
    display: none !important;
  }
}

/* 桌面端样式 */
@media (min-width: 768px) {
  .hidden.md\\:flex {
    display: flex !important;
  }
}
</style>
    