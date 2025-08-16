<template>
  <div 
    class="fixed z-50 cursor-pointer transition-all duration-300 ease-in-out"
    :style="{ 
      bottom: position.bottom + 'px', 
      right: position.right + 'px',
      touchAction: 'none'  /* 禁用触摸设备默认行为 */
    }"
    @click="handleClick"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
    @mousedown="startDragging"
    @mouseup="handleMouseUp"
    @mousemove="handleDrag"
    @mouseout="handleMouseOut"
    @touchstart="handleTouchStart"
    @touchend="handleTouchEnd"
    @touchmove="handleTouchMove"
    @touchcancel="handleTouchCancel"
    ref="iconElement"
  >
    <!-- 提示语 -->
    <div 
      v-if="showTooltip"
      class="absolute mb-2 -translate-x-1/2 left-1/2 bottom-full bg-gray-800 text-white text-sm py-1 px-3 rounded shadow-lg whitespace-nowrap z-10"
    >
      智能助手
      <div class="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-gray-800 transform rotate-45"></div>
    </div>
    
    <div class="relative" :class="{ 'dragging': isDragging }">
      <div class="w-14 h-14 bg-primary rounded-full shadow-lg flex items-center justify-center text-black hover:bg-primary/90 transition-all transform hover:scale-110">
        <i class="iconfont icon-zhinengzhushou text-2xl"></i>
      </div>
      <span v-if="unreadCount > 0" class="absolute -top-1 -right-1 w-6 h-6 bg-red-500 text-white text-xs rounded-full flex items-center justify-center animate-pulse">
        {{ unreadCount }}
      </span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted } from 'vue';
import { useAssistantStore } from '../../store/assistantStore';
import { getPosition, savePosition } from '../../utils/positionStorage';
import { useStore } from 'vuex'
const store = useStore()

// 优化的节流函数 - 适配触摸设备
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

// 初始化位置
const initialPosition = getPosition() || { bottom: 30, right: 30 };
const position = ref(initialPosition);

// 提示语显示状态
const showTooltip = ref(false);

// 拖拽相关状态
const isDragging = ref(false);
const dragOffset = ref({ x: 0, y: 0 });
const iconElement = ref(null);
const iconSize = ref({ width: 56, height: 56 });
const isMouseOver = ref(false);
const hasDragged = ref(false);
const dragThreshold = 5; // 拖拽阈值（像素）
const startPos = ref({ x: 0, y: 0 });
const lastInteractionTime = ref(0); // 通用交互时间戳
const originalBodyOverflow = ref(''); // 保存原始body的overflow状态

// 状态管理
const assistantStore = useAssistantStore();
const unreadCount = computed(() => assistantStore.unreadCount);
const showToast = (message, duration = 3000) => {
  // 创建toast元素
  const toast = document.createElement('div');
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    padding: 12px 20px;
    background: rgba(0, 0, 0, 0.7);
    color: white;
    border-radius: 4px;
    z-index: 9999;
    transition: opacity 0.3s ease;
  `;
  
  // 添加到页面
  document.body.appendChild(toast);
  
  // 自动移除
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => {
      document.body.removeChild(toast);
    }, 300);
  }, duration);
};

// 处理点击事件 - 区分点击和拖拽后的释放
const handleClick = () => {
  if (!store.state.user) {
    // 未登录时，提示登录
    console.log('未登录');
    showToast('请先登录');
    return
  }
  // 过滤拖拽后的点击，但确保正常点击能触发
  if (!hasDragged.value) {
    // 保存当前overflow状态并在操作后恢复，解决滚动条闪烁
    const currentOverflow = document.body.style.overflow;
    assistantStore.toggleChatWindow();
    // 下一帧恢复overflow状态，防止窗口闪动
    requestAnimationFrame(() => {
      document.body.style.overflow = currentOverflow;
    });
  }
  // 重置拖拽标记
  hasDragged.value = false;
};

// 鼠标进入处理
const handleMouseEnter = () => {
  if (!isDragging.value) {
    showTooltip.value = true;
  }
  isMouseOver.value = true;
};

// 鼠标离开处理
const handleMouseLeave = () => {
  if (!isDragging.value) {
    showTooltip.value = false;
  }
  isMouseOver.value = false;
};

// 鼠标完全离开元素
const handleMouseOut = () => {
  if (isDragging.value) {
    showTooltip.value = false;
  } else {
    showTooltip.value = false;
  }
};

// 通用停止拖拽函数
const stopDragging = () => {
  if (isDragging.value) {
    isDragging.value = false;
    savePosition(position.value);
    document.body.style.userSelect = '';
    // 恢复原始overflow状态而不是直接设置为空
    document.body.style.overflow = originalBodyOverflow.value;
  }
};

// 鼠标释放处理
const handleMouseUp = (e) => {
  if (isDragging.value) {
    const dragDistance = Math.hypot(
      e.clientX - startPos.value.x,
      e.clientY - startPos.value.y
    );
    hasDragged.value = dragDistance >= dragThreshold;
    stopDragging();
    if (isMouseOver.value) {
      showTooltip.value = true;
    }
  }
  document.removeEventListener('mousemove', handleDragGlobal);
  document.removeEventListener('mouseup', handleMouseUpGlobal);
};

// 全局鼠标抬起处理
const handleMouseUpGlobal = (e) => {
  handleMouseUp(e);
};

// 全局鼠标移动处理
const handleDragGlobal = (e) => {
  handleDrag(e);
};

// 拖拽开始（鼠标）
const startDragging = (e) => {
  // 记录交互时间戳
  lastInteractionTime.value = Date.now();
  
  if (!iconElement.value) return;
  if (e.button !== 0) return;

  startPos.value = { x: e.clientX, y: e.clientY };
  // 保存原始overflow状态
  originalBodyOverflow.value = document.body.style.overflow || '';
  initDragState(e.clientX, e.clientY);
};

// 拖拽处理（鼠标）
const handleDrag = throttle((e) => {
  handleDragMovement(e.clientX, e.clientY);
}, 10);

// 触摸开始（移动端）
const handleTouchStart = (e) => {
  // 记录交互时间戳
  lastInteractionTime.value = Date.now();
  
  // 只处理单指触摸
  if (e.touches.length !== 1) return;
  
  const touch = e.touches[0];
  startPos.value = { x: touch.clientX, y: touch.clientY };
  // 保存原始overflow状态
  originalBodyOverflow.value = document.body.style.overflow || '';
  initDragState(touch.clientX, touch.clientY);
  
  // 阻止触摸事件的默认行为（如页面滚动）
  e.preventDefault();
};

// 触摸移动（移动端）
const handleTouchMove = throttle((e) => {
  if (!isDragging.value) return;
  if (e.touches.length !== 1) return;
  
  const touch = e.touches[0];
  handleDragMovement(touch.clientX, touch.clientY);
  
  // 阻止页面滚动
  e.preventDefault();
}, 8); // 移动端响应更快一些

// 触摸结束（移动端）
const handleTouchEnd = (e) => {
  if (isDragging.value) {
    const touch = e.changedTouches[0];
    const dragDistance = Math.hypot(
      touch.clientX - startPos.value.x,
      touch.clientY - startPos.value.y
    );
    hasDragged.value = dragDistance >= dragThreshold;
    
    stopDragging();
    
    // 如果移动距离小于阈值，模拟点击
    if (dragDistance < dragThreshold) {
      handleClick();
    }
  }
};

// 触摸取消（移动端，如意外中断）
const handleTouchCancel = () => {
  if (isDragging.value) {
    stopDragging();
    hasDragged.value = false;
  }
};

// 初始化拖拽状态（通用）
const initDragState = (clientX, clientY) => {
  if (!iconElement.value) return;
  
  showTooltip.value = false;
  isDragging.value = true;
  hasDragged.value = false;
  
  // 获取元素位置和尺寸
  const rect = iconElement.value.getBoundingClientRect();
  iconSize.value = {
    width: rect.width,
    height: rect.height
  };
  
  // 计算拖拽偏移量
  dragOffset.value = {
    x: clientX - rect.left,
    y: clientY - rect.top
  };
  
  // 防止拖动时选中文本
  document.body.style.userSelect = 'none';
  // 移动端拖拽时禁止页面滚动
  if (isMobile()) {
    document.body.style.overflow = 'hidden';
  }
  
  // 添加全局事件监听（仅桌面端需要）
  if (!isMobile()) {
    document.addEventListener('mousemove', handleDragGlobal);
    document.addEventListener('mouseup', handleMouseUpGlobal);
  }
};

// 处理拖拽移动（通用逻辑）
const handleDragMovement = (clientX, clientY) => {
  if (isDragging.value && iconElement.value) {
    // 计算新位置
    const newLeft = clientX - dragOffset.value.x;
    const newTop = clientY - dragOffset.value.y;
    
    // 计算右侧和底部位置
    const newRight = window.innerWidth - (newLeft + iconSize.value.width);
    const newBottom = window.innerHeight - (newTop + iconSize.value.height);
    
    // 限制在可视区域内
    const margin = 10;
    const maxRight = window.innerWidth - iconSize.value.width - margin;
    const maxBottom = window.innerHeight - iconSize.value.height - margin;
    
    // 更新位置
    position.value = {
      bottom: Math.max(margin, Math.min(newBottom, maxBottom)),
      right: Math.max(margin, Math.min(newRight, maxRight))
    };
    
    // 检查是否超过拖拽阈值
    const dragDistance = Math.hypot(
      clientX - startPos.value.x,
      clientY - startPos.value.y
    );
    if (dragDistance >= dragThreshold) {
      hasDragged.value = true;
    }
  }
};

// 检测是否为移动设备
const isMobile = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
};

// 监听位置变化并保存
watch(position, (newPos) => {
  savePosition(newPos);
}, { deep: true });

// 初始化时获取图标尺寸
onMounted(() => {
  nextTick(() => {
    if (iconElement.value) {
      const rect = iconElement.value.getBoundingClientRect();
      iconSize.value = {
        width: rect.width,
        height: rect.height
      };
    }
  });
});
</script>

<style scoped>
/* 拖拽时的样式 */
.dragging {
  cursor: grabbing !important;
  transform: scale(1.1) !important;
  transition: none !important;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.2) !important;
  /* 移动端拖拽时增加触摸反馈 */
  touch-action: none;
  -webkit-tap-highlight-color: transparent;
}

/* 优化提示框显示过渡 */
.absolute {
  transition: opacity 0.2s ease-in-out;
}

/* 防止拖拽时的文本选择 */
*::selection {
  background: transparent;
}

/* 确保拖拽区域可以正确响应鼠标事件 */
.cursor-pointer {
  cursor: pointer;
}

/* 确保图标元素不会被其他元素遮挡 */
.z-50 {
  z-index: 50 !important;
}

/* 移除移动端点击高亮 */
* {
  -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
}
</style>
    