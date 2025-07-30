<template>
  <div>
    <NavBar />
    <div class="favorite-list-container">
      <div class="favorite-header">
        <h1>我的收藏</h1>
        
        <!-- 收藏夹选择器 -->
        <div class="folder-selector">
          <div class="current-folder" @click="showFolderList = !showFolderList">
            <span>{{ folderName || '选择收藏夹' }}</span>
            <i class="iconfont" :class="showFolderList ? 'icon-shang' : 'icon-xia'"></i>
          </div>
          
          <div v-if="showFolderList" class="folder-list">
            <div 
              v-for="folder in favoriteFolders" 
              :key="folder.id"
              class="folder-item"
              :class="{ active: folderId === folder.id }"
            >
              <!-- 编辑状态 -->
              <div v-if="folder.editing" class="folder-edit">
                <input 
                  v-model="folder.editName" 
                  type="text" 
                  maxlength="50"
                  @keyup.enter="saveFolderName(folder)"
                  @keyup.esc="cancelEdit(folder)"
                >
                <div class="char-count">{{ folder.editName.length }}/50</div>
                <div class="edit-actions">
                  <button class="confirm-btn" @click="saveFolderName(folder)">
                    <i class="iconfont icon-duigou"></i>
                  </button>
                  <button class="cancel-btn" @click="cancelEdit(folder)">
                    <i class="iconfont icon-guanbi"></i>
                  </button>
                </div>
              </div>
              
              <!-- 正常状态 -->
              <div v-else @click="selectFolder(folder)">
                <i class="iconfont icon-wenjianjia"></i>
                <span>{{ folder.name }}</span>
                <i v-if="folder.isDefault" class="iconfont icon-icon_moren"></i>
                
                <!-- 重命名按钮（非默认收藏夹显示） -->
                <button 
                  v-if="!folder.isDefault"
                  class="rename-btn"
                  @click.stop="startEdit(folder)"
                >
                  <i class="iconfont icon-bianji"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div v-if="loading" class="loading-container">
        <div class="loading-spinner"></div>
        <p>加载中，请稍候...</p>
      </div>
      
      <div v-else-if="favorites.length === 0" class="empty-container">
        <i class="iconfont icon-kongshuju"></i>
        <h3>收藏夹空空如也</h3>
        <p>快去收藏喜欢的引文吧</p>
        <router-link to="/quotes" class="btn-find">
          <button>发现引文</button>
        </router-link>
      </div>
      
      <div v-else class="favorite-list">
        <div v-for="favorite in favorites" :key="favorite.id" class="favorite-card">
          <div class="quote-content">"{{ favorite.quote?.content }}"</div>
          
          <div class="quote-author">
            - {{ favorite.quote?.author || '佚名' }}
            <span v-if="favorite.quoteSource" class="quotesource">《{{  favorite.quote?.source  }}》</span>
          </div>
          
          <div class="quote-meta">
            <div class="created-time">
              收藏于 {{ formatDateTime(favorite.createdTime) }}
            </div>
            <button 
              class="remove-btn"
              @click="removeFavorite(favorite)"
            >
              <i class="iconfont icon-shanchu"></i>
              取消收藏
            </button>
          </div>
        </div>
        
        <!-- 分页控件 -->
        <div class="pagination">
          <button 
            :disabled="pageNo <= 1" 
            class="pagination-btn prev"
            @click="changePage(pageNo - 1)"
          >
            <i class="iconfont icon-shangyiyeqianyiye"></i>
            上一页
          </button>
          
          <div class="page-info">
            <span>第 {{ pageNo }} / {{ totalPages }} 页</span>
            <span>共 {{ total }} 条记录</span>
          </div>
          
          <button 
            :disabled="pageNo >= totalPages" 
            class="pagination-btn next"
            @click="changePage(pageNo + 1)"
          >
            下一页
            <i class="iconfont icon-xiayiyehouyiye"></i>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import NavBar from '@/components/NavBar.vue'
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
/* 收藏夹选择器样式 */
.folder-selector {
  position: relative;
  max-width: 300px;
  margin: 0 auto;
  margin-top: 15px;
}

.current-folder {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 15px;
  background: #f7f8fa;
  border-radius: 8px;
  border: 1px solid #e5e6eb;
  cursor: pointer;
  transition: all 0.2s;
}

.current-folder:hover {
  background: #edf2ff;
  border-color: #c2d1ff;
}

.current-folder span {
  font-size: 16px;
  color: #1d2129;
  font-weight: 500;
}

.current-folder .iconfont {
  font-size: 14px;
  color: #86909c;
  transition: transform 0.3s;
}

.folder-list {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  margin-top: 8px;
  z-index: 10;
  max-height: 300px;
  overflow-y: auto;
}

.folder-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  cursor: pointer;
  transition: all 0.2s;
  border-bottom: 1px solid #f1f4f9;
}

.folder-item > div {
  display: flex;
  align-items: center;
  width: 100%;
}

.folder-item:last-child {
  border-bottom: none;
}

.folder-item:hover {
  background: #f7f8fa;
}

.folder-item.active {
  background: #edf2ff;
  color: #1e80ff;
}

.folder-item .iconfont {
  margin-right: 10px;
}

.folder-item .icon-wenjianjia {
  font-size: 18px;
  color: #ffc107;
}

.folder-item .icon-icon_moren {
  margin-left: auto;
  font-size: 16px;
  color: #1e80ff;
}

.folder-item span {
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 编辑状态样式 */
.folder-edit {
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 12px;
  background: #f8fafc;
  border-radius: 8px;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.05);
}

.folder-edit input {
  flex: 1;
  padding: 10px 14px;
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  font-size: 14px;
  transition: all 0.3s;
}

.folder-edit input:focus {
  border-color: #1e80ff;
  box-shadow: 0 0 0 2px rgba(30, 128, 255, 0.1);
  outline: none;
}

.char-count {
  font-size: 12px;
  color: #86909c;
  text-align: right;
  margin-top: 4px;
}

/* 编辑操作容器样式 */
.edit-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 12px;
  padding-top: 8px;
  border-top: 1px dashed #e5e7eb;
}

/* 确认按钮样式 */
.confirm-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #1e80ff;
  color: white;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 2px 6px rgba(30, 128, 255, 0.3);
  position: relative;
}

.confirm-btn:hover {
  background: #1171ee;
  transform: scale(1.05);
}

.confirm-btn:active {
  transform: scale(0.95);
}

.confirm-btn .iconfont {
  font-size: 18px;
  transition: transform 0.2s;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.confirm-btn:hover .iconfont {
  transform: translate(-50%, -50%) scale(1.1);
}

/* 取消按钮样式 */
.cancel-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f2f5;
  color: #606266;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.cancel-btn:hover {
  background: #e5e7eb;
  transform: scale(1.05);
}

.cancel-btn:active {
  transform: scale(0.95);
}

.cancel-btn .iconfont {
  font-size: 18px;
  transition: transform 0.2s;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.cancel-btn:hover .iconfont {
  transform: translate(-50%, -50%) scale(1.1);
}

.rename-btn {
  margin-left: auto;
  background: transparent;
  border: none;
  color: #86909c;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s;
}

.rename-btn:hover {
  color: #1e80ff;
  background: rgba(30, 128, 255, 0.1);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .folder-selector {
    max-width: 100%;
  }
  
  .folder-list {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 80%;
    max-height: 60vh;
  }
}
 
.favorite-list-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 24px;
}

.favorite-header {
  margin-bottom: 24px;
  text-align: center;
}

.favorite-header h1 {
  font-size: 28px;
  font-weight: 600;
  color: #1d2129;
  margin-bottom: 8px;
}

.loading-container,
.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  padding: 40px;
  text-align: center;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #f1f4f9;
  border-top-color: #1e80ff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 20px;
}

.empty-container .iconfont {
  font-size: 60px;
  color: #c9cdd4;
  margin-bottom: 16px;
}

.empty-container h3 {
  font-size: 20px;
  margin-bottom: 8px;
  color: #1d2129;
}

.empty-container p {
  color: #86909c;
  margin-bottom: 20px;
}

.btn-find button {
  padding: 10px 24px;
  background: #1e80ff;
  color: white;
  border: none;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-find button:hover {
  background: #1171ee;
}

.favorite-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.favorite-card {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  border: 1px solid #f1f4f9;
  position: relative;
}

.favorite-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1);
}

.quote-content {
  font-size: 18px;
  line-height: 1.8;
  margin-bottom: 16px;
  color: #1d2129;
}

.quote-author {
  font-size: 16px;
  color: #4e5969;
  margin-bottom: 16px;
  padding-left: 20px;
}

.quote-source {
  color: #86909c;
  font-style: italic;
}

.quote-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #f7f8fa;
  font-size: 14px;
  color: #86909c;
}

.remove-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: #fff0f0;
  color: #f53f3f;
  border: 1px solid #ffd0d0;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.remove-btn:hover {
  background: #ffe0e0;
}

.remove-btn .iconfont {
  font-size: 16px;
}

.pagination {
  display: flex;
  justify-content: center;
  gap: 20px;
  padding: 24px 0;
  align-items: center;
}

.pagination-btn {
  padding: 8px 20px;
  background: #fff;
  border: 1px solid #e5e6eb;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s;
  font-weight: 500;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-btn:hover:not(:disabled) {
  background: #1e80ff;
  color: white;
  border-color: #1e80ff;
}

.pagination-btn svg {
  width: 18px;
  height: 18px;
  fill: currentColor;
}

.page-info {
  font-size: 14px;
  color: #86909c;
  display: flex;
  flex-direction: column;
  align-items: center;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .favorite-list-container {
    padding: 16px;
  }
  
  .favorite-header h1 {
    font-size: 24px;
  }
  
  .quote-content {
    font-size: 16px;
  }
  
  .quote-author {
    font-size: 14px;
  }
  
  .quote-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .remove-btn {
    align-self: flex-end;
  }
  
  .pagination {
    flex-direction: column;
    gap: 10px;
  }
}

@media (max-width: 480px) {
  .favorite-card {
    padding: 16px;
  }
  
  .pagination-btn {
    padding: 6px 12px;
    font-size: 14px;
  }
}
</style>