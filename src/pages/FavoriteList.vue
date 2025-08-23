<template>
  <div>
    <NavBar />
    <div class="favorite-list-container max-w-3xl mx-auto px-4 py-8 mt-16">
      <div class="favorite-header text-center mb-8">
        <h1 class="text-3xl font-semibold text-gray-800 mb-4">青书·琅​</h1>
        
        <!-- 收藏夹选择器 -->
        <div class="folder-selector relative max-w-md mx-auto">
          <div class="current-folder flex items-center justify-between px-5 py-3 bg-amber-50 border border-amber-100 rounded-xl cursor-pointer transition-all hover:bg-amber-100" @click="showFolderList = !showFolderList">
            <span class="text-gray-800 font-medium">{{ folderName || '选择收藏夹' }}</span>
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
      <div v-if="loading" class="loading-container flex flex-col items-center justify-center min-h-[400px] p-8 text-center">
        <div class="loading-spinner w-12 h-12 border-4 border-amber-100 border-t-amber-500 rounded-full animate-spin mb-4"></div>
        <p class="text-gray-600">加载中，请稍候...</p>
      </div>
      
      <!-- 空状态 -->
      <div v-else-if="favorites.length === 0" class="empty-container flex flex-col items-center justify-center min-h-[400px] p-8 text-center">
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
        <div v-for="favorite in favorites" :key="favorite.id" class="favorite-card bg-white rounded-xl shadow-sm border border-gray-100 p-6 transition-all hover:shadow-md hover:-translate-y-1">
          <div class="quote-content text-gray-800 text-lg italic mb-4">"{{ favorite.quote?.content }}"</div>
          
          <div class="quote-author text-gray-600 mb-4 pl-4 border-l-2 border-amber-200">
            - {{ favorite.quote?.author || '佚名' }}
            <span v-if="favorite.quoteSource" class="quotesource text-gray-500 italic ml-2">《{{ favorite.quote?.source }}》</span>
          </div>
          
          <div class="quote-meta flex flex-col sm:flex-row justify-between items-start sm:items-center pt-4 border-t border-amber-50 text-sm text-gray-500">
            <div class="created-time mb-3 sm:mb-0">
              收藏于 {{ formatDateTime(favorite.createdTime) }}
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
        
        <!-- 分页控件 -->
        <div class="pagination flex flex-col sm:flex-row justify-center items-center gap-4 py-6">
          <button 
            :disabled="pageNo <= 1" 
            class="pagination-btn prev flex items-center gap-2 px-4 py-2 rounded-lg border border-amber-200 text-gray-700 hover:bg-amber-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            @click="changePage(pageNo - 1)"
          >
            <i class="iconfont icon-shangyiyeqianyiye"></i>
            上一页
          </button>
          
          <div class="page-info text-sm text-gray-500 text-center">
            <div>第 {{ pageNo }} / {{ totalPages }} 页</div>
            <div>共 {{ total }} 条记录</div>
          </div>
          
          <button 
            :disabled="pageNo >= totalPages" 
            class="pagination-btn next flex items-center gap-2 px-4 py-2 rounded-lg border border-amber-200 text-gray-700 hover:bg-amber-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            @click="changePage(pageNo + 1)"
          >
            下一页
            <i class="iconfont icon-xiayiyehouyiye"></i>
          </button>
        </div>
      </div>
    </div>
  </div>
  <!-- 移动端底部导航 -->
  <MobileBottomNav />
</template>

<script setup>
import NavBar from '@/components/NavBar.vue'
import MobileBottomNav from '@/components/MobileBottomNav.vue'
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from '@/api'
import { showToast } from '@/utils/toast'
import { useStore } from 'vuex'

const store = useStore()
const route = useRoute()
const router = useRouter()

// 状态数据
const favorites = ref([])
const loading = ref(true)
const pageNo = ref(1)
const pageSize = ref(20)
const total = ref(0)
const folderName = ref('')
const folderId = ref(route.query.folderId || null)
const favoriteFolders = ref([]) // 存储用户的收藏夹列表
const showFolderList = ref(false) // 控制收藏夹列表显示状态

// 计算总页数
const totalPages = computed(() => {
  return Math.ceil(total.value / pageSize.value)
})

// 初始化加载数据
const setupDefaultFolder = async () => {
  // 1. 先获取收藏夹列表
  const folders = await fetchFavoriteFolders();
  
  // 2. 获取默认收藏夹ID
  const defaultFolderId = getDefaultFolderId();
  
  // 3. 使用默认ID加载内容
  if (defaultFolderId) {
    await fetchFavorites(defaultFolderId);
  } else {
    console.warn('没有可用的默认收藏夹');
    // 可以在这里添加创建默认收藏夹的逻辑
  }
};

// 在组件挂载时调用
onMounted(setupDefaultFolder);

// 获取收藏夹列表
const fetchFavoriteFolders = async () => {
  try {
    const userId = store.state.user?.id;
    if (!userId) {
      console.error('用户未登录');
      return [];
    }

    const response = await axios.get('/favorite/folder/list', {
      params: { userId }
    });

    if (response.data.code === 200) {
      // 规范化数据格式，添加编辑状态
      const folders = (response.data.data || []).map(folder => ({
        id: folder.id,
        name: folder.name,
        isDefault: Boolean(folder.isDefault),
        orderNum: folder.orderNum || 0,
        rawData: folder,
        editing: false, // 编辑状态
        editName: folder.name // 编辑中的名称
      }));

      favoriteFolders.value = folders;
      return folders;
    } else {
      console.error('接口返回错误:', response.data.message);
      return [];
    }
  } catch (error) {
    console.error('获取收藏夹列表失败:', error);
    if (error.response) {
      console.error('错误详情:', {
        status: error.response.status,
        data: error.response.data
      });
    }
    return [];
  }
};

// 获取默认收藏夹ID
const getDefaultFolderId = () => {
  // 防御性检查
  if (!Array.isArray(favoriteFolders.value)) {
    console.error('❌ favoriteFolders.value 不是数组');
    return null;
  }

  // 空数组处理
  if (favoriteFolders.value.length === 0) {
    console.warn('⚠️ 收藏夹列表为空');
    return null;
  }

  // 查找默认收藏夹（兼容不同后端格式）
  const defaultFolder = favoriteFolders.value.find(f => 
    f.isDefault === true || 
    f.isDefault === 1 || 
    f.name?.includes('默认') ||
    f.name?.includes('我的收藏')
  );

  if (defaultFolder) {
    console.log('✅ 找到默认收藏夹:', {
      id: defaultFolder.id,
      name: defaultFolder.name,
      isDefault: defaultFolder.isDefault
    });
    console.groupEnd();
    return defaultFolder.id;
  }

  console.log('ℹ️ 未找到标记为默认的收藏夹，将按排序选择');

  // 按排序选择（确保处理可能的undefined）
  const sorted = [...favoriteFolders.value].sort((a, b) => {
    const aOrder = Number(a.orderNum) || 0;
    const bOrder = Number(b.orderNum) || 0;
    return bOrder - aOrder;
  });

  const selected = sorted[0];
  console.log(`🎯 自动选择排序最高的收藏夹:`, {
    id: selected.id,
    name: selected.name,
    orderNum: selected.orderNum
  });

  console.groupEnd();
  return selected.id;
};

// 获取收藏列表
const fetchFavorites = async () => {
  // 如果没有指定folderId，则使用默认收藏夹
  if (!folderId.value) {
    folderId.value = getDefaultFolderId()
  }
  
  // 如果仍然没有folderId，则显示空状态
  if (!folderId.value) {
    loading.value = false
    return
  }

  loading.value = true
  try {
    const response = await axios.get('/favorite/list', {
      params: {
        folderId: folderId.value,
        page: pageNo.value,
        size: pageSize.value
      }
    })
    
    if (response.data.code === 200) {
      const data = response.data.data
      favorites.value = data.records
      total.value = data.total
      
      // 设置收藏夹名称
      const folder = favoriteFolders.value.find(f => f.id === folderId.value)
      if (folder) {
        folderName.value = folder.name
      }
    }
  } catch (error) {
    console.error('加载收藏列表失败:', error)
    showToast('加载失败，请重试')
  } finally {
    loading.value = false
  }
}

// 切换页码
const changePage = (newPage) => {
  pageNo.value = newPage
  fetchFavorites()
}

// 取消收藏
const removeFavorite = async (favorite) => {
  try {
    const response = await axios.post('/favorite/remove', null, {
      params: { // 将参数作为URL查询参数传递
        quoteId: favorite.quoteId, // 使用正确的字段
        userId: store.state.user.id // 添加当前用户ID
      }
    })
    
    if (response.data.code === 200) {
      showToast('已取消收藏')
      // 从列表中移除
      favorites.value = favorites.value.filter(f => f.id !== favorite.id)
      total.value -= 1
    }
  } catch (error) {
    console.error('取消收藏失败:', error)
    showToast('操作失败，请重试')
  }
}

// 选择收藏夹
const selectFolder = (folder) => {
  folderId.value = folder.id
  folderName.value = folder.name
  showFolderList.value = false
  pageNo.value = 1 // 重置页码
  fetchFavorites() // 重新加载收藏内容
}

// 开始编辑收藏夹名称
const startEdit = (folder) => {
  // 重置所有编辑状态
  favoriteFolders.value.forEach(f => {
    f.editing = false
  })
  
  // 设置当前收藏夹为编辑状态
  folder.editing = true
  folder.editName = folder.name
}

// 取消编辑
const cancelEdit = (folder) => {
  folder.editing = false
  folder.editName = folder.name
}

// 保存收藏夹名称
const saveFolderName = async (folder) => {
  const newName = folder.editName.trim()
  
  // 验证名称
  if (!newName) {
    showToast('收藏夹名称不能为空')
    return
  }
  
  if (newName.length > 50) {
    showToast('收藏夹名称不能超过50个字符')
    return
  }
  
  if (newName === folder.name) {
    folder.editing = false
    return
  }
  
  try {
    // 调用后端重命名接口
    const response = await axios.get(`/favorite/folder/rename/${folder.id}`, {
      params: {
        newName: newName
      }
    })
    
    if (response.data.code === 200) {
      console.log('准备显示toast:');
      showToast('重命名成功')
      console.log('toast已调用');
      folder.name = newName
      folder.editing = false
      
      // 如果当前选中的是这个收藏夹，更新显示的名称
      if (folderId.value === folder.id) {
        folderName.value = newName
      }
    }
  } catch (error) {
    console.error('重命名失败:', error)
    showToast('操作失败，请重试')
  }
}

// 格式化时间
const formatDateTime = (dateString) => {
  const options = { 
    year: 'numeric', 
    month: '2-digit', 
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }
  return new Date(dateString).toLocaleString('zh-CN', options).replace(/\//g, '-')
}

// 监听点击外部关闭收藏夹列表
onMounted(() => {
  document.addEventListener('click', (e) => {
    const selector = document.querySelector('.folder-selector')
    if (selector && !selector.contains(e.target)) {
      showFolderList.value = false
    }
  })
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
</style>
    