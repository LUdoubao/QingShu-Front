<template>
    <!-- 弹窗遮罩层 + 主体 -->
    <div v-if="modelValue" class="fixed inset-0 z-50 flex items-center justify-center">
        <!-- 半透明遮罩：点击关闭弹窗 -->
        <div
            class="absolute inset-0 bg-black/50 backdrop-blur-sm"
            @click="handleCloseModal"
        ></div>

        <!-- 弹窗主体（PC 端固定尺寸，内部滚动） -->
        <div
            class="relative w-full max-w-5xl max-h-[85vh] bg-white rounded-lg shadow-2xl overflow-hidden flex flex-col"
            @click.stop
        >
            <!-- 1. 弹窗顶部栏 -->
            <div class="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-white sticky top-0 z-10">
                <!-- 标题 + 返回/取消 -->
                <button
                    class="flex items-center gap-1 text-gray-900 hover:text-red-500 transition-colors"
                    @click="handleBackOrCancel"
                >
                    <i class="iconfont icon-fanhui1 text-lg"></i>
                    <span>{{ isBatchManage ? '取消' : '关闭' }}</span>
                </button>

                <!-- 标题：收藏夹名称 -->
                <h2 class="text-lg font-semibold text-gray-900">{{ folderName }}</h2>

                <!-- 右侧操作区：管理/全选 -->
                <div class="flex items-center gap-4">
                    <!-- 管理按钮（非批量管理时显示） -->
                    <div v-if="!isBatchManage" class="relative">
                        <button
                            class="manage-btn flex items-center gap-1 text-gray-900 hover:text-red-500 transition-colors"
                            @click="showManageMenu = !showManageMenu"
                        >
                            <span>管理</span>
                            <i class="iconfont icon-xiajiantou text-xs"></i>
                        </button>

                        <!-- 管理下拉菜单（PC 端优化样式） -->
                        <div
                            v-if="showManageMenu"
                            class="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg overflow-hidden z-20 border border-gray-200"
                        >
                            <button
                                class="w-full text-left px-4 py-2 text-gray-900 hover:bg-gray-100 transition-colors flex items-center gap-2"
                                @click="enterBatchManage"
                            >
                                <i class="iconfont icon-piliangxuanze"></i>
                                <span>批量管理</span>
                            </button>
                            <button
                                class="w-full text-left px-4 py-2 text-gray-900 hover:bg-gray-100 transition-colors flex items-center gap-2"
                                @click="showRenameModal = true"
                            >
                                <i class="iconfont icon-bianji"></i>
                                <span>修改名称</span>
                            </button>
                            <button
                                class="w-full text-left px-4 py-2 text-red-500 hover:bg-red-50 transition-colors flex items-center gap-2"
                                @click="showDeleteConfirm = true"
                            >
                                <i class="iconfont icon-shanchu"></i>
                                <span>删除收藏夹</span>
                            </button>
                        </div>
                    </div>

                    <!-- 全选/取消全选（批量管理时显示） -->
                    <button
                        v-if="isBatchManage"
                        class="text-gray-900 hover:text-red-500 transition-colors"
                        @click="toggleSelectAll"
                    >
                        <span>{{ isSelectAll ? '取消全选' : '全选' }}</span>
                    </button>
                </div>
            </div>

            <!-- 2. 弹窗内容区（内部滚动） -->
            <div
                ref="contentScrollRef"
                class="flex-1 overflow-y-auto px-6 py-4"
            >
                <!-- 2.1 收藏夹基础信息 -->
                <div class="mb-6 flex items-center gap-4">
                    <img
                        :src="userAvatar"
                        alt="创建者头像"
                        class="w-12 h-12 rounded-full object-cover border border-gray-200"
                    >
                    <div>
                        <div class="flex items-center gap-2">
                            <h3 class="text-base font-medium text-gray-900">{{ userName }}</h3>
                            <span class="text-xs text-gray-500">创建于 {{ formatCreateTime(folderCreateTime) }}</span>
                        </div>
                        <p class="text-sm text-gray-500 mt-1">{{ itemCount }} 个收藏内容</p>
                    </div>
                </div>

                <!-- 2.2 收藏内容列表（PC 端 4 列布局） -->
                <div>
                    <!-- 列表内容 -->
                    <div v-if="itemList.length > 0" class="grid grid-cols-4 gap-4">
                        <div
                            v-for="(item, index) in itemList"
                            :key="item.quote.id"
                            class="aspect-square bg-gray-50 rounded-md border border-gray-100 relative overflow-hidden group hover:shadow-md transition-shadow"
                        >
                            <!-- 批量管理：选择框 -->
                            <div v-if="isBatchManage" class="absolute top-2 left-2 z-10">
                                <input
                                    type="checkbox"
                                    class="w-5 h-5 rounded border-gray-300 text-red-500 focus:ring-red-500 cursor-pointer"
                                    :checked="selectedIds.includes(item.quote.id)"
                                    @change="(e) => toggleSelectItem(e, item.quote.id)"
                                >
                            </div>

                            <!-- 收藏内容 -->
                            <div class="w-full h-full p-4 flex items-center justify-center bg-white">
                                <p
                                    class="text-sm text-gray-700 text-center break-words line-clamp-4 cursor-pointer"
                                    @click="handleWorkClick(item.quote.id)"
                                >
                                    {{ item.quote.content || '无内容' }}
                                </p>
                            </div>
                        </div>
                    </div>

                    <!-- 加载状态 -->
                    <div v-if="loading" class="flex flex-col items-center justify-center py-8">
                        <div class="w-8 h-8 border-4 border-gray-200 border-t-red-500 rounded-full animate-spin mb-3"></div>
                        <p class="text-sm text-gray-500">加载中...</p>
                    </div>

                    <!-- 无数据提示 -->
                    <div v-if="!loading && itemList.length === 0" class="py-16 flex flex-col items-center justify-center text-center">
                        <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                            <i class="iconfont icon-shoucang1 text-gray-400 text-xl"></i>
                        </div>
                        <h3 class="text-base font-medium text-gray-900">暂无收藏内容</h3>
                        <p class="text-sm text-gray-500 mt-2">去收藏喜欢的内容吧</p>
                    </div>

                    <!-- 加载更多提示 -->
                    <div v-if="!loading && itemList.length > 0 && hasMore" class="py-8 flex items-center justify-center text-sm text-gray-400">
                        加载更多...
                    </div>

                    <!-- 无更多数据提示 -->
                    <div v-if="!loading && itemList.length > 0 && !hasMore" class="py-8 flex items-center justify-center text-sm text-gray-400">
                        暂时没有更多了
                    </div>
                </div>
            </div>

            <!-- 3. 批量管理底部操作栏（弹窗内部底部） -->
            <div v-if="isBatchManage" class="px-6 py-4 border-t border-gray-200 bg-white sticky bottom-0">
                <button
                    class="w-full py-3 bg-red-500 text-white rounded-lg text-base font-medium hover:bg-red-600 transition-colors"
                    :disabled="selectedIds.length === 0"
                    @click="batchDeleteItems"
                >
                    移除选中内容（{{ selectedIds.length }}）
                </button>
            </div>
        </div>

        <!-- 4. 模态框：修改收藏夹名称 -->
        <Modal v-model="showRenameModal" title="修改收藏夹名称" @close="showRenameModal = false">
            <div class="p-6">
                <div class="mb-4">
                    <label class="block text-sm text-gray-700 mb-2">新名称</label>
                    <input
                        v-model="newFolderName"
                        type="text"
                        maxlength="20"
                        placeholder="输入新的收藏夹名称（最多20字）"
                        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-red-500 focus:outline-none transition-colors"
                    >
                    <p class="text-xs text-gray-500 mt-1">{{ newFolderName.length }}/20</p>
                </div>
                <div class="flex gap-3">
                    <button
                        class="flex-1 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                        @click="showRenameModal = false"
                    >
                        取消
                    </button>
                    <button
                        class="flex-1 py-2 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600 transition-colors"
                        :disabled="!newFolderName.trim() || newFolderName === folderName"
                        @click="submitRenameFolder"
                    >
                        确认修改
                    </button>
                </div>
            </div>
        </Modal>

        <!-- 5. 模态框：删除收藏夹确认 -->
        <Modal v-model="showDeleteConfirm" title="确认删除" @close="showDeleteConfirm = false">
            <div class="p-6 text-center">
                <p class="text-base text-gray-700 mb-6">确定要删除该收藏夹吗？删除后所有收藏内容将一同移除，且无法恢复。</p>
                <div class="flex gap-3">
                    <button
                        class="flex-1 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                        @click="showDeleteConfirm = false"
                    >
                        取消
                    </button>
                    <button
                        class="flex-1 py-2 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600 transition-colors"
                        @click="submitDeleteFolder"
                    >
                        确认删除
                    </button>
                </div>
            </div>
        </Modal>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import axios from '@/api'
import { showToast } from '@/utils/toast'
import Modal from '@/components/Modal.vue'

// ========== Props 定义（父组件传入） ==========
const props = defineProps({
    // 控制弹窗显隐（v-model 绑定）
    modelValue: {
        type: Boolean,
        default: false
    },
    // 收藏夹 ID（点击收藏夹时传入）
    folderId: {
        type: [String, Number],
        required: true
    }
})

// ========== 事件派发 ==========
const emit = defineEmits(['update:modelValue', 'folderDeleted'])

// ========== 基础依赖 ==========
const router = useRouter()
const store = useStore()

// ========== 弹窗状态 ==========
const showManageMenu = ref(false)       // 管理下拉菜单
const isBatchManage = ref(false)        // 批量管理模式
const selectedIds = ref([])             // 选中的内容 ID
const showRenameModal = ref(false)      // 修改名称弹窗
const showDeleteConfirm = ref(false)    // 删除确认弹窗
const newFolderName = ref('')           // 新收藏夹名称

// ========== 收藏夹数据 ==========
const folderName = ref('')              // 收藏夹名称
const itemCount = ref(0)                // 收藏内容数量
const folderCreateTime = ref('')        // 创建时间
const userAvatar = ref('')              // 创建者头像
const userName = ref('')                // 创建者昵称

// ========== 列表数据 ==========
const itemList = ref([])                // 收藏内容列表
const page = ref(1)                     // 当前页码
const pageSize = ref(20)                // PC 端每页条数（优化为20）
const loading = ref(false)              // 加载状态
const hasMore = ref(true)               // 是否有更多数据
const contentScrollRef = ref(null)      // 内容区滚动容器 Ref

// ========== 计算属性 ==========
const isSelectAll = computed(() => {
    return selectedIds.value.length > 0 && selectedIds.value.length === itemList.value.length
})

// ========== 时间格式化 ==========
const formatCreateTime = (time) => {
    if (!time) return ''
    const date = new Date(time)
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
}

// ========== 弹窗关闭/重置 ==========
const handleCloseModal = () => {
    // 重置所有状态
    resetAllState()
    // 通知父组件关闭弹窗
    emit('update:modelValue', false)
}

const resetAllState = () => {
    showManageMenu.value = false
    isBatchManage.value = false
    selectedIds.value = []
    showRenameModal.value = false
    showDeleteConfirm.value = false
    newFolderName.value = ''
    itemList.value = []
    page.value = 1
    hasMore.value = true
    loading.value = false
}

// ========== 返回/取消逻辑 ==========
const handleBackOrCancel = () => {
    if (isBatchManage.value) {
        // 批量管理模式 → 退出
        isBatchManage.value = false
        selectedIds.value = []
    } else {
        // 普通模式 → 关闭弹窗
        handleCloseModal()
    }
}

// ========== 批量管理逻辑 ==========
const enterBatchManage = () => {
    isBatchManage.value = true
    showManageMenu.value = false
}

const toggleSelectItem = (e, itemId) => {
    if (e.target.checked) {
        selectedIds.value.push(itemId)
    } else {
        selectedIds.value = selectedIds.value.filter(id => id !== itemId)
    }
}

const toggleSelectAll = () => {
    if (isSelectAll.value) {
        selectedIds.value = []
    } else {
        selectedIds.value = itemList.value.map(item => item.quote.id)
    }
}

// ========== 批量删除 ==========
const batchDeleteItems = async () => {
    if (selectedIds.value.length === 0) return
    try {
        const response = await axios.post('/favorite/batch-delete', {
            folderId: props.folderId,
            quoteIds: selectedIds.value,
            userId: store.state.user.id
        })
        if (response.data.code === 200) {
            showToast('删除成功')
            // 刷新列表
            page.value = 1
            itemList.value = []
            hasMore.value = true
            await fetchFolderItems(true)
            // 退出批量管理
            selectedIds.value = []
            isBatchManage.value = false
        } else {
            showToast('删除失败，请重试')
        }
    } catch (error) {
        console.error('批量删除失败:', error)
        showToast('网络错误，删除失败')
    }
}

// ========== 修改收藏夹名称 ==========
const submitRenameFolder = async () => {
    const name = newFolderName.value.trim()
    if (!name || name === folderName.value) return
    try {
        const response = await axios.get(`/favorite/folder/rename/${props.folderId}`, {
            params: { newName: name }
        })
        if (response.data.code === 200) {
            showToast('修改成功')
            folderName.value = name
            showRenameModal.value = false
            showManageMenu.value = false
            // 通知父组件更新名称（可选）
            emit('folderRenamed', { folderId: props.folderId, newName: name })
        } else {
            showToast('修改失败，请重试')
        }
    } catch (error) {
        console.error('修改名称失败:', error)
        showToast('网络错误，修改失败')
    }
}

// ========== 删除收藏夹 ==========
const submitDeleteFolder = async () => {
    try {
        const response = await axios.delete(`/favorite/folder/${props.folderId}`)
        if (response.data.code === 200) {
            showToast('收藏夹已删除')
            // 关闭弹窗并通知父组件
            handleCloseModal()
            emit('folderDeleted', props.folderId)
        } else {
            showToast('删除失败，请重试')
        }
    } catch (error) {
        console.error('删除收藏夹失败:', error)
        showToast('网络错误，删除失败')
    } finally {
        showDeleteConfirm.value = false
    }
}

// ========== 跳转作品详情 ==========
const handleWorkClick = (workId) => {
    router.push(`/quotes/${workId}`)
    // 如需保留弹窗，可注释上方路由跳转，改为新窗口打开：
    // window.open(`/quotes/${workId}`, '_blank')
}

// ========== 数据请求 ==========
// 获取收藏夹详情
const fetchFolderDetail = async () => {
    try {
        const response = await axios.get(`/favorite/folder/detail`, {
            params: { folderId: props.folderId }
        })
        if (response.data.code === 200) {
            const data = response.data.data
            folderName.value = data.name
            itemCount.value = data.favoriteCount
            folderCreateTime.value = data.createdTime
            userAvatar.value = data.createUserAvatar || '/images/default-avatar.jpg'
            userName.value = data.createUserName || '未知用户'
            newFolderName.value = data.name
        }
    } catch (error) {
        console.error('获取收藏夹详情失败:', error)
        showToast('获取收藏夹信息失败')
        handleCloseModal()
    }
}

// 获取收藏内容列表（弹窗内部滚动加载）
const fetchFolderItems = async (force = false) => {
    if (loading.value || (!hasMore.value && !force)) return
    loading.value = true
    try {
        const response = await axios.get(`/favorite/list`, {
            params: {
                folderId: props.folderId,
                page: page.value,
                size: pageSize.value
            }
        })
        if (response.data.code === 200) {
            const data = response.data.data
            const records = data.records || []
            const totalCount = data.total || 0

            if (force) {
                itemList.value = records
                page.value = 2
            } else {
                itemList.value = [...itemList.value, ...records]
                page.value += 1
            }

            hasMore.value = itemList.value.length < totalCount && records.length > 0
            itemCount.value = totalCount
        }
    } catch (error) {
        console.error('获取收藏内容失败:', error)
        showToast('加载收藏内容失败')
        if (!force) hasMore.value = false
    } finally {
        loading.value = false
    }
}

// ========== 滚动加载逻辑（弹窗内部） ==========
let scrollDebounce = null
const handleContentScroll = () => {
    if (!contentScrollRef.value) return
    clearTimeout(scrollDebounce)

    scrollDebounce = setTimeout(() => {
        const { scrollTop, scrollHeight, clientHeight } = contentScrollRef.value
        // 距离底部 200px 时加载更多（批量管理时不触发）
        if (!isBatchManage.value && scrollTop + clientHeight >= scrollHeight - 200) {
            fetchFolderItems()
        }
    }, 300)
}

// ========== 点击空白关闭下拉菜单 ==========
const handleDocumentClick = (e) => {
    // 直接查找管理按钮，再获取其父级 .relative 容器
    const manageBtn = document.querySelector('.manage-btn');
    if (!manageBtn) return;

    const manageContainer = manageBtn.closest('.relative');
    if (manageContainer && !manageContainer.contains(e.target)) {
        showManageMenu.value = false;
    }
}

// ========== 监听弹窗显隐 ==========
watch(
    () => props.modelValue,
    (newVal) => {
        if (newVal) {
            // 弹窗打开：加载数据
            fetchFolderDetail()
            fetchFolderItems()
        } else {
            // 弹窗关闭：重置状态
            resetAllState()
        }
    },
    { immediate: true }
)

// ========== 生命周期 ==========
onMounted(() => {
    // 监听弹窗内容区滚动
    if (contentScrollRef.value) {
        contentScrollRef.value.addEventListener('scroll', handleContentScroll)
    }
    document.addEventListener('click', handleDocumentClick)
})

onUnmounted(() => {
    // 清理事件监听
    if (contentScrollRef.value) {
        contentScrollRef.value.removeEventListener('scroll', handleContentScroll)
    }
    document.removeEventListener('click', handleDocumentClick)
    clearTimeout(scrollDebounce)
})
</script>

<style scoped>
/* 弹窗基础样式 */
.fixed.inset-0 {
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    right: 0 !important;
    bottom: 0 !important;
}

/* 弹窗主体 */
.max-w-5xl {
    max-width: 1200px !important;
}
.max-h-\[85vh\] {
    max-height: 85vh !important;
}
.rounded-lg {
    border-radius: 8px !important;
}
.shadow-2xl {
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1) !important;
}

/* 列表布局（PC 端 4 列） */
.grid-cols-4 {
    grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
}
.aspect-square {
    aspect-ratio: 1 / 1 !important;
}

/* 交互优化 */
.hover\:shadow-md {
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06) !important;
}
.transition-shadow {
    transition: box-shadow 0.2s ease !important;
}

/* 加载动画 */
.animate-spin {
    animation: spin 1s linear infinite;
}
@keyframes spin {
    to { transform: rotate(360deg); }
}

/* 按钮样式优化（PC 端） */
button {
    cursor: pointer;
}
button:active {
    transform: scale(0.98);
    transition: transform 0.1s ease;
}

/* 滚动条美化（PC 端） */
::-webkit-scrollbar {
    width: 8px;
    height: 8px;
}
::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 4px;
}
::-webkit-scrollbar-thumb {
    background: #d1d5db;
    border-radius: 4px;
}
::-webkit-scrollbar-thumb:hover {
    background: #9ca3af;
}
</style>