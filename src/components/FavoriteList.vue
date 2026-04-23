<template>
    <div>
        <div class="favorite-list-container max-w-3xl mx-auto px-4">
            <div class="favorite-header text-center mb-8">
                <!-- 收藏夹选择器 -->
                <div class="folder-selector relative max-w-md mx-auto">
                    <div class="current-folder flex items-center justify-between px-5 py-3 bg-amber-50 border border-amber-100 rounded-xl cursor-pointer transition-all hover:bg-amber-100" @click="showFolderList = !showFolderList">
                        <span class="text-gray-800 font-medium">{{ folderName || '选择收藏夹' }}</span>
                        <span v-if="total > 0" class="absolute right-10 bg-blue-300 text-deep-cyan text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {{ total }}
            </span>
                        <i class="iconfont text-amber-500" :class="showFolderList ? 'icon-shang' : 'icon-xia'"></i>
                    </div>

                    <div v-if="showFolderList" class="folder-list absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-md border border-amber-100 z-10 max-h-[300px] overflow-y-auto">
                        <div
                            v-for="folder in favoriteFolders"
                            :key="folder.id"
                            class="folder-item px-5 py-3 border-b border-amber-50 last:border-0 cursor-pointer transition-all hover:bg-amber-50"
                            :class="{ 'bg-amber-50 text-amber-600': folderId === folder.id }"
                        >
                            <!-- 编辑状态 -->
                            <div v-if="folder.editing" class="folder-edit w-full">
                                <input
                                    v-model="folder.editName"
                                    type="text"
                                    maxlength="50"
                                    @keyup.enter="saveFolderName(folder)"
                                    @keyup.esc="cancelEdit(folder)"
                                    class="w-full px-4 py-2 border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-500 text-sm"
                                >
                                <div class="char-count text-xs text-gray-500 mt-1 text-right">{{ folder.editName.length }}/50</div>
                                <div class="edit-actions flex justify-end gap-3 mt-3 pt-3 border-t border-amber-50">
                                    <button class="confirm-btn w-9 h-9 rounded-full bg-amber-500 text-white flex items-center justify-center hover:bg-amber-600 transition-colors" @click="saveFolderName(folder)">
                                        <i class="iconfont icon-duigou"></i>
                                    </button>
                                    <button class="cancel-btn w-9 h-9 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center hover:bg-gray-200 transition-colors" @click="cancelEdit(folder)">
                                        <i class="iconfont icon-guanbi"></i>
                                    </button>
                                </div>
                            </div>

                            <!-- 正常状态 -->
                            <div v-else class="flex items-center" @click="selectFolder(folder)">
                                <i class="iconfont icon-wenjianjia text-amber-500 mr-3"></i>
                                <span class="flex-1 truncate">{{ folder.name }}</span>
                                <i v-if="folder.isDefault" class="iconfont icon-icon_moren text-amber-500 mr-6"></i>

                                <!-- 重命名按钮（非默认收藏夹显示） -->
                                <button
                                    v-if="!folder.isDefault"
                                    class="rename-btn p-2 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded-full transition-colors"
                                    @click.stop="startEdit(folder)"
                                >
                                    <i class="iconfont icon-bianji"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 加载状态 -->
            <div v-if="loading && favorites.length === 0" class="loading-container flex flex-col items-center justify-center min-h-[400px] p-8 text-center">
                <div class="loading-spinner w-12 h-12 border-4 border-amber-100 border-t-amber-500 rounded-full animate-spin mb-4"></div>
                <p class="text-gray-600">加载中，请稍候...</p>
            </div>

            <!-- 空状态 -->
            <div v-else-if="favorites.length === 0 && !loading" class="empty-container flex flex-col items-center justify-center min-h-[40px] p-8 text-center">
                <i class="iconfont icon-kongshuju text-6xl text-gray-300 mb-4"></i>
                <h3 class="text-xl font-medium text-gray-800 mb-2">收藏夹空空如也</h3>
                <p class="text-gray-500 mb-6">快去收藏喜欢的引文吧</p>
                <router-link to="/quotes" class="btn-find">
                    <button class="px-6 py-3 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors font-medium">
                        发现引文
                    </button>
                </router-link>
            </div>

            <!-- 收藏列表 -->
            <div v-else class="favorite-list space-y-6">
                <div
                    v-for="favorite in favorites"
                    :key="favorite.id"
                    class="favorite-card bg-white rounded-xl shadow-sm border border-gray-100 p-6 transition-all hover:shadow-md hover:-translate-y-1"
                >
                    <div class=" text-gray-800 text-lg italic mb-4" @click="viewQuoteDetail(favorite.quote?.id)">"{{ favorite.quote?.content }}"</div>

                    <div class=" text-gray-600 mb-4 pl-4 border-l-2 border-amber-200" @click="viewQuoteDetail(favorite.quote?.id)">
                        - {{ favorite.quote?.author || '佚名' }}
                        <span v-if="favorite.quote?.source" class=" text-gray-500 italic ml-2">《{{ favorite.quote.source }}》</span>
                    </div>

                    <div class="quote-meta flex flex-col sm:flex-row justify-between items-start sm:items-center pt-4 border-t border-amber-50 text-sm text-gray-500">
                        <div class="created-time mb-3 sm:mb-0">
                            收藏于 {{ $formatDateTime(favorite.createdTime) }}
                        </div>
                        <button
                            class="remove-btn flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 border border-red-100 rounded-lg hover:bg-red-100 transition-colors self-end"
                            @click="removeFavorite(favorite)"
                        >
                            <i class="iconfont icon-shanchu"></i>
                            取消收藏
                        </button>
                    </div>
                </div>

                <!-- 加载更多指示器 -->
                <div v-if="loadingMore" class="loading-more flex justify-center items-center py-6">
                    <div class="w-8 h-8 border-4 border-amber-100 border-t-amber-500 rounded-full animate-spin mr-3"></div>
                    <p class="text-gray-500">加载更多...</p>
                </div>

                <!-- 没有更多数据提示 -->
                <div v-if="!hasMore && favorites.length > 0" class=" py-8 md:pb-8 pb-20 flex flex-col items-center justify-center">
                    <p class="text-gray-500 dark:text-gray-400 text-sm">已经到底啦~</p>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthSession } from '@/shared/auth/useAuthSession'
import { useFavoriteLibrary } from '@/features/favorite/useFavoriteLibrary'

const props = defineProps({
    targetUserId: {
        type: [String, Number],
        default: null
    }
})

const route = useRoute()
const router = useRouter()
const { user } = useAuthSession()
const showFolderList = ref(false)
const {
    favorites,
    favoriteFolders,
    folderName,
    folderId,
    loading,
    loadingMore,
    hasMore,
    total,
    fetchFolders,
    fetchItems,
    selectFolder,
    loadMore: loadMoreItems,
    renameFolder,
    removeFavoriteItem,
    openFolderManage,
    startEdit,
    cancelEdit
} = useFavoriteLibrary(
    () => props.targetUserId || route.params.userId || user.value?.id,
    {
        initialFolderId: route.query.folderId
    }
)

const viewQuoteDetail = (quoteId) => {
    router.push(`/quotes/${quoteId}`)
}

// 在组件挂载时调用
onMounted(() => {
    window.addEventListener('scroll', handleScroll);
});

// 组件卸载时移除滚动监听
onUnmounted(() => {
    window.removeEventListener('scroll', handleScroll);
});

// 滚动监听处理函数
const handleScroll = () => {
    // 如果正在加载、没有更多数据或列表为空，则不执行加载
    if (loading.value || loadingMore.value || !hasMore.value || favorites.value.length === 0) {
        return;
    }

    // 计算页面滚动位置，判断是否到达底部
    const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
    const windowHeight = window.innerHeight;
    const documentHeight = document.documentElement.scrollHeight || document.body.scrollHeight;

    // 当距离底部200px时加载更多
    if (scrollTop + windowHeight >= documentHeight - 200) {
        handleLoadMore();
    }
};

// 加载更多数据
const handleLoadMore = async () => {
    await loadMoreItems()
};

const removeFavorite = async (favorite) => {
    await removeFavoriteItem(favorite)
}

const saveFolderName = async (folder) => {
    await renameFolder(folder)
}

const handleDocumentClick = (e) => {
    const selector = document.querySelector('.folder-selector')
    if (selector && !selector.contains(e.target)) {
        showFolderList.value = false
    }
}

// 监听点击外部关闭收藏夹列表
onMounted(() => {
    document.addEventListener('click', handleDocumentClick)
})

onUnmounted(() => {
    document.removeEventListener('click', handleDocumentClick)
})

</script>

<style scoped>
/* 仅保留必要的自定义样式 */
@keyframes spin {
    to { transform: rotate(360deg); }
}

.animate-spin {
    animation: spin 1s linear infinite;
}

/* 滚动条样式优化 */
.folder-list::-webkit-scrollbar {
    width: 5px;
}

.folder-list::-webkit-scrollbar-track {
    background: #f5f5f5;
    border-radius: 3px;
}

.folder-list::-webkit-scrollbar-thumb {
    background: #d1d5db;
    border-radius: 3px;
}

.folder-list::-webkit-scrollbar-thumb:hover {
    background: #9ca3af;
}

/* 加载更多和没有更多数据的样式 */
.loading-more {
    color: #666;
    font-size: 14px;
}
</style>
