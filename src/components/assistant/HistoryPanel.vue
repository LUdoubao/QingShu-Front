<template>
  <div class="w-44 border-r border-gray-200 bg-white overflow-hidden flex-shrink-0 flex flex-col">
    <!-- 面板头部 -->
    <div class="p-2 border-b border-gray-200 flex justify-between items-center">
      <h3 class="font-semibold">对话历史</h3>
      <button 
        @click="handleNewDialog"
        class="p-1.5 bg-primary text-white bg-blue-500 rounded hover:bg-primary/90 transition-colors"
      >
        <i class="iconfont icon-xinzeng"></i>
      </button>
    </div>
    
    <!-- 搜索框 -->
    <div class="p-3 border-b border-gray-200">
      <div class="relative">
        <input 
          v-model="searchKeyword"
          placeholder="搜索对话..."
          class="w-full p-2  text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all"
        >
        <i class="fa fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
      </div>
    </div>
    
    <!-- 历史列表 -->
    <div class="flex-1 overflow-y-auto scrollbar-hide">
      <div 
        v-for="dialog in filteredDialogs" 
        :key="dialog.dialogId"
        @click="$emit('select-dialog', dialog.dialogId)"
        class="p-3 hover:bg-gray-50 cursor-pointer border-l-4 transition-all duration-200"
        :class="selectedDialogId === dialog.dialogId ? 'border-primary bg-blue-50' : 'border-transparent'"
      >
        <div class="flex justify-between items-start">
          <p class="font-medium text-sm truncate">{{ dialog.title || '新对话' }}</p>
          <span class="text-xs text-gray-500">{{ formatTime(dialog.lastMessage.sendTime) }}</span>
        </div>
        <div class="mt-1 flex items-center">
          <span v-if="dialog.status === 0" class="inline-block w-2 h-2 rounded-full bg-green-500 mr-1"></span>
          <span v-if="dialog.status === 1" class="inline-block w-2 h-2 rounded-full bg-gray-500 mr-1"></span>
          <span v-if="dialog.status === 2" class="inline-block w-2 h-2 rounded-full bg-yellow-500 mr-1"></span>
          <span class="text-xs text-gray-500">{{ getStatusText(dialog.status) }}</span>
        </div>
      </div>
      
      <div v-if="filteredDialogs.length === 0" class="p-6 text-center text-gray-500">
        <i class="fa fa-search text-2xl mb-2"></i>
        <p>没有找到匹配的对话</p>
        <button 
          @click="handleNewDialog"
          class="mt-3 px-3 py-1 text-sm bg-primary bg-blue-500 text-white rounded hover:bg-primary/90 transition-colors"
        >
          开始新对话
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed ,watch} from 'vue';

// 接收父组件传递的props
const props = defineProps({
  dialogs: {
    type: Array,
    default: () => []
  },
  selectedDialogId: {
    type: [Number, String, null],
    default: null
  }
});


// 定义 emits
const emit = defineEmits(['select-dialog', 'new-dialog']);

// 组件状态
const searchKeyword = ref('');

// 筛选对话
const filteredDialogs = computed(() => {
  if (!searchKeyword.value.trim()) {
    return props.dialogs;
  }
  
  const keyword = searchKeyword.value;
  return props.dialogs.filter(dialog => 
    dialog.title?.includes(keyword)
  );
});

// 格式化时间
const formatTime = (timeStr) => {
  if (!timeStr) return '';
  const date = new Date(timeStr);
  const now = new Date();
  
  // 今天的消息显示时间
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  
  // 今年的消息显示月日
  if (date.getFullYear() === now.getFullYear()) {
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  }
  
  // 其他显示年月日
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
};

// 获取状态文本
const getStatusText = (status) => {
  switch(status) {
    case 0: return '活跃';
    case 1: return '已解决';
    case 2: return '待跟进';
    default: return '未知';
  }
};

// 处理新建对话
const handleNewDialog = () => {
  emit('new-dialog');
};
</script>
