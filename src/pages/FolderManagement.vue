<template>
    <div class="min-h-screen bg-gray-50 flex flex-col">
        <!-- 1. 顶部导航栏（置顶） -->
        <div class="fixed top-0 left-0 right-0 bg-white shadow-sm z-50 px-4 py-3 flex items-center justify-between">
            <!-- 返回/取消按钮 -->
            <button
                class="flex items-center gap-1 text-gray-900 hover:text-red-500 transition-colors"
                @click="handleBackOrCancel"
            >
                <i class="iconfont icon-fanhui text-lg"></i>
                <span>{{ isBatchManage ? '取消' : '返回' }}</span>
            </button>

            <!-- 管理按钮（非批量管理时显示） -->
            <div v-if="!isBatchManage" class="relative">
                <button
                    class="flex items-center gap-1 text-gray-900 hover:text-red-500 transition-colors"
                    @click="showManageMenu = !showManageMenu"
                >
                    <span>管理</span>
                    <i class="iconfont icon-xiajiantou text-xs"></i>
                </button>

                <!-- 管理功能下拉列表 -->
                <div
                    v-if="showManageMenu"
                    class="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-md overflow-hidden z-50"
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

        <!-- 2. 内容区域（顶部导航栏占位） -->
        <div class="pt-16 flex-1">
            <!-- 2.1 用户信息区 -->
            <div class="px-4 py-3 bg-white">
                <div class="flex items-center gap-3">
                    <img
                        :src="userAvatar"
                        alt="用户头像"
                        class="w-10 h-10 rounded-full object-cover"
                    >
                    <div>
                        <h3 class="font-medium text-gray-900">{{ userName }}</h3>
                        <p class="text-xs text-gray-500">创建于 {{ formatCreateTime(folderCreateTime) }}</p>
                    </div>
                </div>
            </div>

            <!-- 2.2 收藏夹信息区 -->
            <div class="px-4 py-4 bg-white mt-1">
                <h2 class="text-xl font-bold text-gray-900">{{ folderName }}</h2>
                <p class="text-sm text-gray-500 mt-1">{{ itemCount }} 个收藏内容</p>
            </div>

            <!-- 2.3 收藏内容列表（三列布局）- 修复核心：加载状态不隐藏列表 -->
            <div class="px-4 py-3 bg-white mt-1 flex-1">
                <!-- 列表内容：始终显示（加载时不隐藏） -->
                <div v-if="itemList.length > 0" class="grid grid-cols-3 gap-2">
                    <div
                        v-for="(item, index) in itemList"
                        :key="item.quote.id"
                        class="aspect-square bg-gray-50 rounded-sm border border-gray-100 relative overflow-hidden group"
                    >
                        <!-- 批量管理：选择框 -->
                        <div v-if="isBatchManage" class="absolute top-1 left-1 z-10">
                            <input
                                type="checkbox"
                                class="w-4 h-4 rounded border-gray-300 text-red-500 focus:ring-red-500"
                                :checked="selectedIds.includes(item.quote.id)"
                                @change="(e) => toggleSelectItem(e, item.quote.id)"
                            >
                        </div>

                        <!-- 收藏内容 -->
                        <div class="w-full h-full p-2 flex items-center justify-center bg-white">
                            <p class="text-xs text-gray-700 text-center break-words line-clamp-3" @click="handleWorkClick(item.quote.id)">{{ item.quote.content || '无内容' }}</p>
                        </div>

                        <!-- 内容统计 -->
                        <div class="absolute bottom-1 right-1 flex flex-col items-end gap-0.5 z-0">
                            <span class="text-[10px] text-white bg-black/50 px-0.5 py-0.25 rounded flex items-center gap-0.25">
                                <i class="iconfont icon-icon"></i>{{ item.likeCount || 0 }}
                            </span>
                        </div>
                    </div>
                </div>

                <!-- 加载状态：在列表下方显示（不隐藏列表） -->
                <div v-if="loading" class="flex flex-col items-center justify-center py-6">
                    <div class="w-6 h-6 border-4 border-gray-200 border-t-red-500 rounded-full animate-spin mb-2"></div>
                    <p class="text-xs text-gray-500">加载中...</p>
                </div>

                <!-- 无数据提示：仅无数据且未加载时显示 -->
                <div v-if="!loading && itemList.length === 0" class="py-12 flex flex-col items-center justify-center text-center">
                    <div class="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center mb-2">
                        <i class="iconfont icon-shoucang1 text-gray-400 text-base"></i>
                    </div>
                    <h3 class="text-sm font-medium text-gray-900">暂无收藏内容</h3>
                    <p class="text-xs text-gray-500 mt-1">去收藏喜欢的内容吧</p>
                </div>

                <!-- 加载更多提示：仅加载完成且有数据时显示 -->
                <div v-if="!loading && itemList.length > 0 && hasMore" class="py-6 flex items-center justify-center text-xs text-gray-400">
                    加载更多...
                </div>

                <!-- 无更多数据提示：仅加载完成且无更多时显示 -->
                <div v-if="!loading && itemList.length > 0 && !hasMore" class="py-6 flex items-center justify-center text-xs text-gray-400">
                    暂时没有更多了
                </div>
            </div>
        </div>

        <!-- 3. 批量管理：底部删除按钮（仅批量管理时显示） -->
        <div v-if="isBatchManage" class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 py-3 px-4 z-40">
            <button
                class="w-full py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition-colors"
                :disabled="selectedIds.length === 0"
                @click="batchDeleteItems"
            >
                移除选中内容（{{ selectedIds.length }}）
            </button>
        </div>

        <!-- 4. 模态框：修改收藏夹名称 -->
        <Modal v-model="showRenameModal" title="修改收藏夹名称" @close="showRenameModal = false">
            <div class="p-4">
                <div class="mb-4">
                    <label class="block text-sm text-gray-700 mb-1">新名称</label>
                    <input
                        v-model="newFolderName"
                        type="text"
                        maxlength="20"
                        placeholder="输入新的收藏夹名称（最多20字）"
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-red-500 focus:outline-none transition-colors"
                    >
                    <p class="text-xs text-gray-500 mt-1">{{ newFolderName.length }}/20</p>
                </div>
                <div class="flex gap-2">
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
            <div class="p-4 text-center">
                <p class="text-sm text-gray-700 mb-4">确定要删除该收藏夹吗？删除后所有收藏内容将一同移除，且无法恢复。</p>
                <div class="flex gap-2">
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
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'
import axios from '@/api'
import { showToast } from '@/utils/toast'
import Modal from '@/components/Modal.vue'

// 路由与状态管理
const router = useRouter()
const route = useRoute()
const store = useStore()

// 页面状态
const folderId = ref(route.params.folderId) // 从路由获取收藏夹ID
const showManageMenu = ref(false) // 管理下拉菜单显示状态
const isBatchManage = ref(false) // 是否进入批量管理模式
const selectedIds = ref([]) // 批量管理选中的内容ID（存quote.id）
const showRenameModal = ref(false) // 修改名称模态框
const showDeleteConfirm = ref(false) // 删除确认模态框
const newFolderName = ref('') // 新收藏夹名称

// 收藏夹数据
const folderName = ref('') // 收藏夹名称
const itemCount = ref(0) // 收藏内容数量
const folderCreateTime = ref('') // 收藏夹创建时间
const userAvatar = ref('') // 创建者头像
const userName = ref('') // 创建者昵称

// 列表数据
const itemList = ref([]) // 收藏内容列表
const page = ref(1) // 当前页码
const pageSize = ref(15) // 每页条数
const loading = ref(false) // 加载状态
const hasMore = ref(true) // 是否有更多数据

// 计算属性：是否全选（判断选中数与quote列表数一致）
const isSelectAll = computed(() => {
    return selectedIds.value.length > 0 && selectedIds.value.length === itemList.value.length
})

// 跳转作品详情
const handleWorkClick = (workId) => {
    router.push(`/quotes/${workId}`)
}

// 格式化时间（例：2025-09-04 → 2025年9月4日）
const formatCreateTime = (time) => {
    if (!time) return ''
    const date = new Date(time)
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
}

// 返回/取消按钮事件
const handleBackOrCancel = () => {
    if (isBatchManage.value) {
        // 批量管理模式 → 退出批量管理
        isBatchManage.value = false
        selectedIds.value = []
    } else {
        // 普通模式 → 返回上一页
        router.back()
    }
}

// 进入批量管理模式
const enterBatchManage = () => {
    isBatchManage.value = true
    showManageMenu.value = false // 关闭下拉菜单
}

// 单个内容选中/取消
const toggleSelectItem = (e, itemId) => {
    if (e.target.checked) {
        selectedIds.value.push(itemId)
    } else {
        selectedIds.value = selectedIds.value.filter(id => id !== itemId)
    }
}

// 全选/取消全选（全选时获取quote.id，与复选框绑定值一致）
const toggleSelectAll = () => {
    if (isSelectAll.value) {
        // 取消全选
        selectedIds.value = []
    } else {
        // 全选：获取所有item的quote.id（与复选框绑定的ID一致）
        selectedIds.value = itemList.value.map(item => item.quote.id)
    }
}

// 批量删除选中内容
const batchDeleteItems = async () => {
    if (selectedIds.value.length === 0) return
    try {
        const response = await axios.post('/favorite/batch-delete', {
            folderId: folderId.value,
            quoteIds: selectedIds.value,
            userId: store.state.user.id
        })
        if (response.data.code === 200) {
            showToast('删除成功')
            // 刷新列表：重置页码和数据
            page.value = 1
            itemList.value = []
            hasMore.value = true // 重置分页状态
            await fetchFolderItems(true)
            // 清空选中并退出批量管理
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

// 提交修改收藏夹名称
const submitRenameFolder = async () => {
    const name = newFolderName.value.trim()
    if (!name || name === folderName.value) return
    try {
        const response = await axios.get(`/favorite/folder/rename/${folderId.value}`, {
            params: { newName: name }
        })
        if (response.data.code === 200) {
            showToast('修改成功')
            folderName.value = name
            showRenameModal.value = false
            showManageMenu.value = false
        } else {
            showToast('修改失败，请重试')
        }
    } catch (error) {
        console.error('修改名称失败:', error)
        showToast('网络错误，修改失败')
    }
}

// 提交删除收藏夹
const submitDeleteFolder = async () => {
    try {
        const response = await axios.delete(`/favorite/folder/${folderId.value}`)
        if (response.data.code === 200) {
            showToast('收藏夹已删除')
            // 返回个人中心
            await router.push({
                path: `/user/profile/${store.state.user.id}`
            })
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

// 获取收藏夹详情（名称、创建时间、创建者信息）
const fetchFolderDetail = async () => {
    try {
        const response = await axios.get(`/favorite/folder/detail`, {
            params: { folderId: folderId.value }
        })
        if (response.data.code === 200) {
            const data = response.data.data
            folderName.value = data.name
            itemCount.value = data.favoriteCount
            folderCreateTime.value = data.createdTime
            userAvatar.value = data.createUserAvatar || '/images/default-avatar.jpg'
            userName.value = data.createUserName || '未知用户'
            newFolderName.value = data.name // 初始化修改名称输入框
        }
    } catch (error) {
        console.error('获取收藏夹详情失败:', error)
        showToast('获取收藏夹信息失败')
        router.back()
    }
}

// 获取收藏夹内容列表（滚动分页）- 保留原有逻辑，确保数据追加正确
const fetchFolderItems = async (force = false) => {
    // 加载中或无更多数据（非强制刷新）时不请求
    if (loading.value || (!hasMore.value && !force)) return
    loading.value = true
    try {
        const response = await axios.get(`/favorite/list`, {
            params: {
                folderId: folderId.value,
                page: page.value,
                size: pageSize.value
            }
        })
        if (response.data.code === 200) {
            const data = response.data.data
            const records = data.records || []
            const totalCount = data.total || 0 // 总数据量

            // 强制刷新（如删除后）：重置列表
            if (force) {
                itemList.value = records
                page.value = 2 // 下次加载第二页
            } else {
                // 普通分页：拼接数据（追加而非替换，避免DOM重建）
                itemList.value = [...itemList.value, ...records]
                page.value += 1 // 页码自增
            }

            // 判断是否有更多数据（列表长度 < 总数据量 且 本次有新数据）
            hasMore.value = itemList.value.length < totalCount && records.length > 0
            itemCount.value = totalCount // 同步更新总数量
        }
    } catch (error) {
        console.error('获取收藏内容失败:', error)
        showToast('加载收藏内容失败')
        // 网络错误时停止加载更多
        if (!force) hasMore.value = false
    } finally {
        loading.value = false
    }
}

// 滚动监听（触底加载更多）- 防抖逻辑保留，确保不频繁触发
let scrollDebounce = null
const handleScroll = () => {
    // 防抖：300ms内只触发一次
    clearTimeout(scrollDebounce)
    scrollDebounce = setTimeout(() => {
        const scrollTop = document.documentElement.scrollTop || document.body.scrollTop
        const scrollHeight = document.documentElement.scrollHeight || document.body.scrollHeight
        const clientHeight = document.documentElement.clientHeight || window.innerHeight
        // 距离底部100px时加载更多（批量管理时不触发，避免遮挡按钮）
        if (!isBatchManage.value && scrollTop + clientHeight >= scrollHeight - 100) {
            fetchFolderItems()
        }
    }, 300)
}

// 点击空白处关闭管理菜单
const handleDocumentClick = (e) => {
    const relativeElements = document.querySelectorAll('.relative');
    let manageBtn = null;
    relativeElements.forEach(relativeEl => {
        const btn = relativeEl.querySelector('button');
        if (btn && btn.textContent.trim().includes('管理')) {
            manageBtn = relativeEl;
        }
    });
    if (manageBtn && !manageBtn.contains(e.target)) {
        showManageMenu.value = false;
    }
};

// 初始化页面
onMounted(() => {
    fetchFolderDetail()
    fetchFolderItems()
    window.addEventListener('scroll', handleScroll)
    document.addEventListener('click', handleDocumentClick)
})

// 页面卸载清理
onUnmounted(() => {
    window.removeEventListener('scroll', handleScroll)
    document.removeEventListener('click', handleDocumentClick)
    clearTimeout(scrollDebounce) // 清理防抖定时器
})
</script>

<style scoped>
/* 顶部导航栏固定样式 */
.fixed.top-0 {
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    right: 0 !important;
}

/* 内容区域顶部占位 */
.pt-16 {
    padding-top: 4rem !important;
}

/* 列表项样式优化 */
.grid-cols-3 {
    grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
}
.aspect-square {
    aspect-ratio: 1 / 1 !important;
}

/* 批量管理底部按钮样式 */
.fixed.bottom-0 {
    position: fixed !important;
    bottom: 0 !important;
    left: 0 !important;
    right: 0 !important;
}

/* 下拉菜单样式优化 */
.absolute.right-0 {
    position: absolute !important;
    right: 0 !important;
    top: 100% !important;
}

/* 加载动画 */
@keyframes spin {
    to { transform: rotate(360deg); }
}
.animate-spin {
    animation: spin 1s linear infinite;
}

/* 按钮交互反馈 */
button:active {
    transform: scale(0.98);
    transition: transform 0.1s ease;
}

/* 列表加载状态间距优化：避免分页时高度突变 */
.py-6 {
    padding-top: 1.5rem !important;
    padding-bottom: 1.5rem !important;
}
</style>
