<template>
  <div class="absolute bottom-20 left-4 z-10 bg-white rounded-lg shadow-lg border border-gray-200 p-3 w-68">
    <div class="flex justify-between items-center mb-2">
      <h4 class="text-sm font-medium">表情</h4>
      <button @click="$emit('close')" class="text-gray-400 hover:text-gray-600">
        <i class="iconfont icon-biaoqing"></i>
      </button>
    </div>
    <div class="grid grid-cols-7 gap-1 max-h-48 overflow-y-auto">
      <button 
        v-for="emoji in emojis" 
        :key="emoji"
        @click="$emit('select-emoji', emoji)"
        class="text-xl p-1 hover:bg-gray-100 rounded transition-colors"
      >
        {{ emoji }}
      </button>
    </div>
  </div>
</template>

<script setup>
// 常用表情列表
const emojis = [
  '😀', '😁', '😂', '🤣', '😃', '😄', '😅', '😆', '😉', '😊',
  '🙂', '🙃', '😋', '😎', '😍', '😘', '🥰', '😗', '😙', '👍',
  '👎', '👌', '✌️', '🤞', '🙏', '🎉', '🎊', '👏', '🤝', '👍',
  '🙁', '😕', '😟', '😢', '😭', '😤', '😠', '🤔', '🤷', '🤦'
];
</script>
