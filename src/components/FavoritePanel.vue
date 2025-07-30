<template>
  <div class="favorite-panel-overlay" v-if="show" @click.self="close">
    <div class="favorite-panel">
      <div class="panel-header">
        <h3>添加到收藏夹</h3>
        <button class="close-btn" @click="close">
          <i class="iconfont icon-guanbi"></i>
        </button>
      </div>
      
      <div class="panel-body">
        <div class="folder-list">
          <div 
            v-for="folder in favoriteFolders" 
            :key="folder.id" 
            class="folder-item"
            :class="{ selected: selectedFolderId === folder.id }"
            @click="selectedFolderId = folder.id"
          >
            <i class="iconfont icon-wenjianjia"></i>
            <span>{{ folder.name }}</span>
            <i 
              class="iconfont icon-gou selected-icon"
              v-if="selectedFolderId === folder.id"
            ></i>
          </div>
          
          <!-- 创建新收藏夹 -->
          <div class="folder-item new-folder" @click="showCreateInput = true">
            <i class="iconfont icon-xinzeng"></i>
            <span>新建收藏夹</span>
          </div>
          
          <div v-if="showCreateInput" class="new-folder-input">
            <input 
              type="text" 
              v-model="newFolderName" 
              placeholder="输入收藏夹名称"
              maxlength="20" 
              @keyup.enter="createFolder"
              ref="folderInput"
            >
            <span class="char-count">{{ newFolderName.length }}/20</span> <!-- 添加字符计数 -->
            <button class="save-btn" @click="createFolder" :disabled="!newFolderName">创建</button>
          </div>
        </div>
      </div>
      
      <div class="panel-footer">
        <button class="cancel-btn" @click="close">取消</button>
        <button 
          class="confirm-btn" 
          @click="confirmSelection"
          :disabled="!selectedFolderId"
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
/* 添加字符计数样式 */
.char-count {
  font-size: 12px;
  color: #86909c;
  margin-left: 8px;
}

.create-folder {
  display: flex;
  align-items: center;
  padding: 12px;
  border-top: 1px solid #f1f4f9;
}

.create-folder input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
}

.create-folder button {
  margin-left: 8px;
  padding: 8px 16px;
  background: #1e80ff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
.favorite-panel-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 10000;
}

.favorite-panel {
  background: #fff;
  border-radius: 12px;
  width: 400px;
  max-width: 90vw;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  overflow: hidden;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px 24px;
  border-bottom: 1px solid #f1f1f1;
}

.panel-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  font-size: 18px;
  color: #999;
  cursor: pointer;
  padding: 5px;
  transition: all 0.2s;
}

.close-btn:hover {
  color: #333;
}

.panel-body {
  padding: 16px;
  max-height: 50vh;
  overflow-y: auto;
}

.folder-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.folder-item {
  padding: 12px 16px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid #f1f1f1;
}

.folder-item:hover {
  background: #f9f9f9;
  border-color: #e0e0e0;
}

.folder-item.selected {
  background: #f5f7ff;
  border-color: #1e80ff;
}

.folder-item .iconfont {
  font-size: 18px;
  color: #7f8c9a;
}

.folder-item.selected .iconfont {
  color: #1e80ff;
}

.new-folder {
  background: #f9f9f9;
  color: #1e80ff;
  border: 1px dashed #1e80ff;
}

.new-folder .iconfont {
  color: #1e80ff;
}

.new-folder-input {
  padding: 12px 0;
  display: flex;
  gap: 10px;
}

.new-folder-input input {
  flex: 1;
  padding: 10px 14px;
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  font-size: 14px;
}

.save-btn {
  padding: 0 20px;
  background: #1e80ff;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
}

.save-btn:disabled {
  background: #a0c0ff;
  cursor: not-allowed;
}

.panel-footer {
  padding: 16px;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  border-top: 1px solid #f1f1f1;
}

.cancel-btn {
  padding: 8px 20px;
  background: #f1f1f1;
  color: #666;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.cancel-btn:hover {
  background: #e0e0e0;
}

.confirm-btn {
  padding: 8px 20px;
  background: #1e80ff;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.confirm-btn:disabled {
  background: #a0c0ff;
  cursor: not-allowed;
}

.confirm-btn:not(:disabled):hover {
  background: #1171ee;
}

.selected-icon {
  margin-left: auto;
  color: #1e80ff !important;
}
</style>