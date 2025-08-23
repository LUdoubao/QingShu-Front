<template>
  <div class="favorite-panel-overlay fixed inset-0 bg-black/50 flex items-center justify-center z-50" v-if="show" @click.self="close">
    <div class="favorite-panel bg-white rounded-xl shadow-lg w-full max-w-md max-h-[80vh] flex flex-col">
      <!-- 弹窗头部 -->
      <div class="panel-header px-6 py-5 border-b border-amber-50 flex justify-between items-center">
        <h3 class="text-lg font-semibold text-gray-800">添加到收藏夹</h3>
        <button class="close-btn text-gray-500 hover:text-gray-800 transition-colors" @click="close">
          <i class="iconfont icon-guanbi text-xl"></i>
        </button>
      </div>
      
      <!-- 弹窗内容区 -->
      <div class="panel-body px-6 py-4 flex-1 overflow-y-auto">
        <div class="folder-list space-y-2">
          <!-- 现有收藏夹列表 -->
          <div 
            v-for="folder in favoriteFolders" 
            :key="folder.id" 
            class="folder-item flex items-center gap-3 px-4 py-3 rounded-lg border cursor-pointer transition-all hover:bg-amber-50"
            :class="selectedFolderId === folder.id ? 'border-amber-500 bg-amber-50' : 'border-gray-100'"
            @click="selectedFolderId = folder.id"
          >
            <i class="iconfont icon-wenjianjia text-amber-500 text-lg"></i>
            <span class="text-gray-700 flex-1">{{ folder.name }}</span>
            <i 
              class="iconfont icon-icon-check selected-icon text-amber-500"
              v-if="selectedFolderId === folder.id"
            ></i>
          </div>
          
          <!-- 创建新收藏夹 -->
          <div class="folder-item new-folder flex items-center gap-3 px-4 py-3 rounded-lg border border-dashed border-gray-100 bg-amber-50 text-amber-600 cursor-pointer transition-all hover:bg-amber-100" @click="showCreateInput = true">
            <i class="iconfont icon-xinzeng text-lg"></i>
            <span>新建收藏夹</span>
          </div>
          
          <!-- 新建收藏夹输入框 -->
          <div v-if="showCreateInput" class="new-folder-input flex items-center gap-3 mt-2">
            <input 
              type="text" 
              v-model="newFolderName" 
              placeholder="输入收藏夹名称"
              maxlength="20" 
              @keyup.enter="createFolder"
              ref="folderInput"
              class="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-500 text-sm"
            >
            <span class="char-count text-xs text-gray-500">{{ newFolderName.length }}/20</span>
            <button 
              class="save-btn px-4 py-2.5 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors text-sm font-medium" 
              @click="createFolder" 
              :disabled="!newFolderName"
              :class="!newFolderName ? 'opacity-60 cursor-not-allowed' : ''"
            >
              创建
            </button>
          </div>
        </div>
      </div>
      
      <!-- 弹窗底部按钮 -->
      <div class="panel-footer px-6 py-4 border-t border-amber-50 flex justify-end gap-3">
        <button class="cancel-btn px-5 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium" @click="close">
          取消
        </button>
        <button 
          class="confirm-btn px-5 py-2.5 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors text-sm font-medium" 
          @click="confirmSelection"
          :disabled="!selectedFolderId"
          :class="!selectedFolderId ? 'opacity-60 cursor-not-allowed' : ''"
        >
          确定
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'
import { showToast } from '@/utils/toast'

const props = defineProps({
  show: Boolean,
  favoriteFolders: Array,
  currentQuote: Object
})

const emit = defineEmits(['close', 'confirm', 'create', 'refresh'])

const selectedFolderId = ref(null)
const showCreateInput = ref(false)
const newFolderName = ref('')
const folderInput = ref(null)

// 处理创建收藏夹
const createFolder = async () => {
  if (!newFolderName.value.trim()) {
    showToast('收藏夹名称不能为空')
    return
  }
  
  if (newFolderName.value.length > 20) {
    showToast('收藏夹名称不能超过20个字符')
    return
  }
  
  emit('create', newFolderName.value)
  
  // 重置状态
  showCreateInput.value = false
  newFolderName.value = ''
}

// 确认收藏
const confirmSelection = () => {
  if (!selectedFolderId.value) return
  
  emit('confirm', {
    quoteId: props.currentQuote.id,
    folderId: selectedFolderId.value
  })
}

// 关闭面板
const close = () => {
  emit('close')
  selectedFolderId.value = null
}

// 当显示时聚焦输入框
watch(() => props.show, (newVal) => {
  if (newVal && showCreateInput.value) {
    nextTick(() => {
      folderInput.value.focus()
    })
  }
})

// 当收到新的收藏夹列表
watch(() => props.favoriteFolders, (newFolders) => {
  // 自动选择最新创建的文件夹
  if (newFolders.length > 0) {
    selectedFolderId.value = newFolders[newFolders.length - 1].id
  }
})
</script>

<style scoped>
/* 仅保留必要的自定义样式 */
.favorite-panel-overlay {
  backdrop-filter: blur(2px);
}

.panel-body::-webkit-scrollbar {
  width: 6px;
}

.panel-body::-webkit-scrollbar-track {
  background: #f5f5f5;
  border-radius: 3px;
}

.panel-body::-webkit-scrollbar-thumb {
  background: #d1d5db;
  border-radius: 3px;
}

.panel-body::-webkit-scrollbar-thumb:hover {
  background: #9ca3af;
}
</style>
    