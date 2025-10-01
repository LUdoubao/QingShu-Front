<template>
    <div>
        <!-- 1. 收藏触发即时提示 -->
        <transition name="toast-anim">
            <div
                class="toast-box"
                v-if="showSuccessToast && !showFinalToast"
            >
                <div class="toast-content">
                    <div class="success-icon">✓</div>
                    <span class="toast-text">收藏成功</span>
                    <div class="action-btn" @click="showFolderSelector = true; showSuccessToast = false;">
                        加入收藏夹 >
                    </div>
                </div>
            </div>
        </transition>

        <!-- 2. 最终成功提示 -->
        <transition name="toast-anim">
            <div
                class="toast-box"
                v-if="showFinalToast"
            >
                <div class="toast-content">
                    <div class="success-icon">✓</div>
                    <span class="toast-text">已添加到
                        <span class="text-red-500">{{ selectedFolderName }}</span>
                    </span>
                    <div class="action-btn" @click="goToFavorites()">
                        去看看 >
                    </div>
                </div>
            </div>
        </transition>

        <!-- 3. 选择收藏夹弹窗 -->
        <transition name="slide-up">
            <div
                class="folder-overlay"
                v-if="showFolderSelector"
                @click="closeFolderSelector"
            >
                <div
                    class="folder-panel"
                    @click.stop
                >
                    <div class="panel-header">
                        <h3>选择收藏夹</h3>
                        <button @click="closeFolderSelector">取消</button>
                    </div>
                    <div v-if="favoriteFolders && favoriteFolders.length === 0">
                        <div class="empty-folder">
                            <div class="empty-text">还没有收藏夹,快去创建吧</div>
                        </div>
                    </div>

                    <div class="folder-list">
                        <div
                            v-for="folder in favoriteFolders"
                            :key="folder.id"
                            class="folder-item"
                            :class="selectedFolderId === folder.id ? 'folder-item-active' : ''"
                            @click="selectFolder(folder)"
                        >
                            <div class="folder-icon">📁</div>
                            <span>{{ folder.name }}</span>
                            <div class="check-icon" v-if="selectedFolderId === folder.id">✓</div>
                        </div>

                        <div
                            class="new-folder"
                            @click="showCreateFolder = true; showFolderSelector = false"
                        >
                            <div class="folder-icon">➕</div>
                            <span>新建收藏夹</span>
                        </div>
                    </div>
                </div>
            </div>
        </transition>

        <!-- 4. 新建收藏夹弹窗 -->
        <transition name="slide-up">
            <div
                class="folder-overlay"
                v-if="showCreateFolder"
                @click="closeCreateFolder"
            >
                <div
                    class="create-panel"
                    @click.stop
                >
                    <div class="panel-header">
                        <button @click="closeCreateFolder">取消</button>
                        <h3>新建收藏夹</h3>
                        <button
                            class="confirm-btn"
                            :class="newFolderName ? 'confirm-btn-active' : ''"
                            @click="confirmCreateFolder"
                            :disabled="!newFolderName"
                        >
                            确认
                        </button>
                    </div>

                    <div class="input-wrap">
                        <div class="input-icon">📁</div>
                        <input
                            type="text"
                            v-model="newFolderName"
                            placeholder="输入收藏夹名称"
                            maxlength="20"
                            @keyup.enter="confirmCreateFolder"
                            ref="folderInput"
                        >
                    </div>

                    <div class="char-count">
                        {{ newFolderName.length }}/20
                    </div>
                </div>
            </div>
        </transition>
    </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'
import { showToast } from '@/utils/toast'
// 组件属性
const props = defineProps({
    triggerFavorite: {
        type: Boolean,
        default: false
    },
    favoriteFolders: {
        type: Array,
        default: () => []
    },
    successAddToFolder: {
        type: Boolean,
        default: false
    },
    currentItem: {
        type: Object,
        default: () => ({})
    }
})

// 事件发射
const emit = defineEmits([
    'close',          // 关闭所有弹窗
    'addToFolder',    // 添加到收藏夹
    'createFolder',   // 创建新收藏夹
    'goToFavorites',   // 前往收藏夹页面
    'updateTriggerFavorite'
])

// 状态管理
const showSuccessToast = ref(false)      // 显示初始收藏成功提示
const showFinalToast = ref(false)        // 显示最终成功提示
const showFolderSelector = ref(false)    // 显示选择收藏夹弹窗
const showCreateFolder = ref(false)      // 显示新建收藏夹弹窗
const selectedFolderId = ref(null)       // 选中的收藏夹ID
const selectedFolderName = ref('')       // 选中的收藏夹名称
const newFolderName = ref('')            // 新收藏夹名称
const folderInput = ref(null)            // 新收藏夹输入框引用
const jumpFolderId = ref('')
// 监听收藏触发
watch(() => props.triggerFavorite,  (newVal) => {
    if (newVal) {
        // 显示初始收藏成功提示
        showSuccessToast.value = true

        console.log('newVal', newVal)
        setTimeout(() => {
            closeAll()
        }, 3000)
    }
})

// 显示新建收藏夹弹窗时聚焦输入框
watch(showCreateFolder, (newVal) => {
    if (newVal) {
        nextTick(() => {
            folderInput.value.focus()
        })
    } else {
        newFolderName.value = ''
    }
})

// 选择收藏夹
const selectFolder = (folder) => {
    selectedFolderId.value = folder.id
    selectedFolderName.value = folder.name
    addToSelectedFolder(folder)
}

// 添加到选中的收藏夹
const addToSelectedFolder = (folder, isDefault = false) => {
    emit('addToFolder', props.currentItem, folder.id)
    jumpFolderId.value = folder.id
    if (isDefault) {
        showSuccessToast.value = true
        showFinalToast.value = false
    } else {
        showSuccessToast.value = false
        showFinalToast.value = true
    }
    showFolderSelector.value = false
    selectedFolderName.value = folder.name
    // 3秒后关闭最终提示
    setTimeout(() => {
        showFinalToast.value = false
        emit('close')
    }, 3000)
    selectedFolderId.value = null
}

// 确认创建新收藏夹
const confirmCreateFolder = () => {
    if (!newFolderName.value.trim()) {
        showToast('请输入收藏夹名称')
        return
    }

    if (newFolderName.value.length > 20) {
        showToast('收藏夹名称不能超过20个字符')
        return
    }

    emit('createFolder', props.currentItem, newFolderName.value)
    showCreateFolder.value = false

    showFinalToast.value = true
    selectedFolderName.value = newFolderName.value
    newFolderName.value = ''
    setTimeout(() => {
        showFinalToast.value = false
        selectedFolderName.value = ''
    }, 3000)
    emit('updateTriggerFavorite', false)
}

// 关闭选择收藏夹弹窗
const closeFolderSelector = () => {
    showFolderSelector.value = false
    showSuccessToast.value = false
    emit('close')
}

// 关闭新建收藏夹弹窗
const closeCreateFolder = () => {
    showCreateFolder.value = false
    newFolderName.value = ''
}

// 关闭所有弹窗和提示
const closeAll = () => {
    showSuccessToast.value = false
    emit('updateTriggerFavorite', false)
}

// 前往收藏夹页面
const goToFavorites = () => {
    showFinalToast.value = false
    console.log(jumpFolderId.value);
    emit('goToFavorites', jumpFolderId.value)
}
</script>

<style scoped>
/* 收藏提示框样式 - 完全重构 */
.toast-box {
    position: fixed;
    bottom: 70px;
    left: 0;
    right: 0;
    z-index: 9999;
    display: flex;
    justify-content: center;
    padding: 0 20px;
}

.toast-content {
    display: flex;
    align-items: center;
    background: white;
    border-radius: 20px;
    padding: 10px 24px; /* 增加内边距，加宽提示框 */
    min-width: 320px; /* 设置最小宽度 */
    box-shadow: 0 3px 10px rgba(0, 0, 0, 0.15);
}

.success-icon {
    color: #4cd964; /* 成功绿色 */
    font-size: 18px;
    margin-right: 8px; /* 增加图标与文字间距 */
}

.toast-text {
    font-size: 15px;
    color: #333;
    margin-right: 16px; /* 增加文字与按钮间距 */
    flex: 1; /* 让文字部分占据剩余空间 */
}

.action-btn {
    color: #007aff; /* 按钮蓝色 */
    font-size: 14px;
    cursor: pointer;
    white-space: nowrap; /* 防止按钮文字换行 */
}

/* 提示框动画 */
.toast-anim-enter-from,
.toast-anim-leave-to {
    opacity: 0;
    transform: translateY(20px);
}

.toast-anim-enter-active,
.toast-anim-leave-active {
    transition: opacity 0.3s ease, transform 0.3s ease;
}

/* 收藏夹选择弹窗 */
.folder-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 9998;
}

.folder-panel {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: white;
    border-top-left-radius: 16px;
    border-top-right-radius: 16px;
    padding: 16px;
}

.create-panel {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: white;
    border-top-left-radius: 16px;
    border-top-right-radius: 16px;
    padding: 16px;
}

.panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 10px;
    border-bottom: 1px solid #eee;
}

.panel-header h3 {
    font-size: 17px;
    color: #333;
    margin: 0;
}

.panel-header button {
    background: none;
    border: none;
    font-size: 15px;
    color: #333;
    padding: 5px 10px;
    cursor: pointer;
}

.confirm-btn {
    color: #999;
}

.confirm-btn-active {
    color: #FF3B30;
}

/* 收藏夹列表 */
.folder-list {
    max-height: 40vh;
    overflow-y: auto;
}

.folder-item {
    display: flex;
    align-items: center;
    padding: 12px 8px;
    border-radius: 8px;
    margin-bottom: 4px;
    cursor: pointer;
}

.folder-item-active {
    background-color: #f5f5f5;
}

.folder-item .folder-icon {
    margin-right: 12px;
    font-size: 20px;
}

.folder-item span {
    flex: 1;
    font-size: 16px;
}

.check-icon {
    color: #FF3B30;
    font-weight: bold;
}

.new-folder {
    display: flex;
    align-items: center;
    padding: 12px 8px;
    border-radius: 8px;
    margin-top: 8px;
    cursor: pointer;
}

.new-folder .folder-icon {
    margin-right: 12px;
    font-size: 20px;
}

.new-folder span {
    flex: 1;
    font-size: 16px;
    color: #333;
}

/* 新建收藏夹输入框 */
.input-wrap {
    display: flex;
    align-items: center;
    border: 1px solid #ddd;
    border-radius: 8px;
    padding: 10px 12px;
}

.input-icon {
    margin-right: 12px;
    font-size: 20px;
    color: #999;
}

.input-wrap input {
    flex: 1;
    border: none;
    outline: none;
    font-size: 16px;
    padding: 5px 0;
}

.char-count {
    text-align: right;
    font-size: 12px;
    color: #999;
    margin-top: 8px;
}

/* 滑动动画 */
.slide-up-enter-from,
.slide-up-leave-to {
    transform: translateY(100%);
}

.slide-up-enter-active,
.slide-up-leave-active {
    transition: transform 0.3s ease;
}

/* 点击反馈 */
.action-btn:active,
.folder-item:active,
.new-folder:active,
.panel-header button:active {
    opacity: 0.7;
}
</style>
