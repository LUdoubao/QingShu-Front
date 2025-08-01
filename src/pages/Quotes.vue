<template>
  <NavBar />
  <div class="create-action">
    <button class="btn-create" @click="goToCreate">
      <i class="iconfont icon-xinzeng"></i>
      新建引文
    </button>
  </div>
  <div class="quote-list-container">
    <!-- 筛选区域 -->
    <div class="filters-container">
      <!-- 分类选择器 -->
      <div class="filter-card">
        <h3>分类</h3>
        <div class="category-selector">
          <div class="category-input-container">
            <input 
              v-model="categorySearch"
              type="text" 
              placeholder="搜索分类..."
              @input="filterCategories"
            >
          </div>
          <div class="category-cloud">
            <div 
              v-for="category in filteredCategories" 
              :key="category.id"
              class="category-item"
              :class="{ selected: selectedCategoryId === category.id }"
              @click="toggleCategory(category.id)"
            >
              {{ category.name }}
              <span v-if="selectedCategoryId === category.id" class="checkmark">✓</span>
            </div>
          </div>
          <div v-if="selectedCategoryId" class="selected-category">
            <span>已选分类: </span>
            <span class="selected-category-name">
              {{ getCategoryName(selectedCategoryId) }}
              <span class="remove-category" @click.stop="removeCategory">×</span>
            </span>
          </div>
        </div>
      </div>
      
      <!-- 标签选择器 -->
      <div class="filter-card">
        <h3>标签</h3>
        <div class="tag-selector">
          <div class="tag-input-container">
            <input 
              v-model="tagSearch"
              type="text" 
              placeholder="搜索标签..."
              @input="filterTags"
            >
          </div>
          <div class="tag-cloud">
            <div 
              v-for="tag in filteredTags" 
              :key="tag.id"
              class="tag-item"
              :class="{ selected: selectedTags.has(tag.id) }"
              @click="toggleTag(tag.id)"
            >
              {{ tag.name }}
              <span v-if="selectedTags.has(tag.id)" class="checkmark">✓</span>
            </div>
          </div>
          <div v-if="selectedTags.size > 0" class="selected-tags">
            <span>已选标签: </span>
            <span 
              v-for="tagId in selectedTags" 
              :key="tagId" 
              class="selected-tag"
            >
              {{ getTagName(tagId) }}
              <span class="remove-tag" @click.stop="removeTag(tagId)">×</span>
            </span>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 引文列表 -->
    <div class="quote-list">
      <div v-if="loading" class="loading-container">
        <div class="loading-spinner"></div>
        <p>加载中，请稍候...</p>
      </div>
      
      <div v-else-if="quotes.length === 0" class="empty-container">
        <i class="iconfont icon-kongshuju"></i>
        <h3>未找到匹配的引文</h3>
        <p>请尝试其他分类或标签筛选条件</p>
        <button class="btn-reset" @click="resetFilters">重置筛选条件</button>
      </div>
      
      <div v-else>
        <div v-for="quote in quotes" :key="quote.id" class="quote-card"
          @click="viewQuoteDetail(quote.id)"
        >
          <div class="quote-content-area">
            <div class="quote-header">
            <div class="category-pill" v-if="quote.category"  @click.stop>
              {{ quote.category }}
            </div>
            <div class="created-time">
              {{ formatDateTime(quote.createdTime) }}
            </div>
            </div>
          
            <div class="quote-content">"{{ quote.content }}"</div>
          
            <div class="quote-author">
              - {{ quote.author || '佚名' }}
              <span v-if="quote.source" class="quote-source">《{{ quote.source }}》</span>
            </div>
            
            <div class="quote-tags">
              <span 
                v-for="tag in quote.tags" 
                :key="tag.id" 
                class="quote-tag"
                 @click.stop
              >
                {{ tag.name }}
              </span>
            </div>
          </div>
          
          
          <div class="quote-footer">
            <div class="actions">
              <button 
                class="action-btn like-btn"
                :class="{ liked: quote.isLiked }"
                 @click.stop="toggleLike(quote)" 
              >
                <span class="btn-icon">
                  <i v-if="!quote.isLiked" class="iconfont icon-icon"></i>
                  <i v-else class="iconfont icon-icon fill-red"></i>
                </span>
                <span>{{ quote.likeCount || 0 }}</span>
              </button>
              
              <!-- 修改收藏按钮 -->
              <button 
                class="action-btn favorite-btn"
                :class="[quote.isFavorited ? 'favorited' : '', folderLoading ? 'loading' : '']"
                @click.stop.prevent="handleFavoriteClick(quote)"
                title="收藏"
              >
                <span class="btn-icon">
                  <i 
                    v-if="!quote.isFavorited"
                    class="iconfont icon-shoucang"
                  ></i>
                  <i 
                    v-else
                    class="iconfont icon-shoucang1"
                  ></i>
                </span>
                <span v-if="!folderLoading">{{ quote.favoriteCount || 0 }}</span>
                <i v-else class="iconfont icon-jiazai animate-spin"></i>
              </button>
              
            </div>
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
            <span>共 {{ totalQuotes }} 条记录</span>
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
  <!-- 修改FavoritePanel用法：移除v-if，仅依赖内部条件 -->
  <FavoritePanel 
    v-show="showFavoritePanel" 
    :favoriteFolders="favoriteFolders"
    :currentQuote="selectedQuote"
    :show="showFavoritePanel" 
    @close="closeFavoritePanel"
    @confirm="handleFavoriteConfirm"
    @create="handleCreateFolder"
    @refresh="fetchFavoriteFolders"
  />
</template>

<script setup>
import NavBar from '@/components/NavBar.vue'
import FavoritePanel from '@/components/FavoritePanel.vue'
import { ref, computed, watch, onMounted } from 'vue'
import axios from '@/api'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { showToast } from '@/utils/toast'

const router = useRouter()

const store = useStore()
onMounted(() => {
  console.log('FavoritePanel组件:', FavoritePanel)
})
// 状态数据
const showFavoritePanel = ref(false)
const selectedQuote = ref(null)
const favoriteFolders = ref([])
const folderLoading = ref(false)

// 添加查看引文详情方法
const viewQuoteDetail = (quoteId) => {
  router.push(`/quotes/${quoteId}`)
}

// 关闭面板方法
const closeFavoritePanel = () => {
  console.log('关闭收藏面板') // 调试日志
  showFavoritePanel.value = false
  selectedQuote.value = null
}

const handleFavoriteClick = async (quote) => {
  if (!store.state.user) {
    showToast('请先登录')
    return router.push('/login')
  }
  
  try {
    if (quote.isFavorited) {
      await removeFavorite(quote)
      showToast('已取消收藏')
    } else {
      selectedQuote.value = quote
      showFavoritePanel.value = true
    }
  } catch (error) {
    console.error('收藏操作异常:', error)
    showToast(error.response?.data?.message || '操作失败，请重试')
  } finally {
    console.groupEnd()
  }

}

// 处理收藏确认
const handleFavoriteConfirm = ({ quoteId, folderId }) => {
  addToFavorite(quoteId, folderId)
}

// 创建新收藏夹
const handleCreateFolder = async (folderName) => {
  if (!folderName?.trim()) {
    showToast('收藏夹名称不能为空')
    return
  }
   // 添加长度限制检查
  if (folderName.length > 20) {
    showToast('收藏夹名称不能超过20个字符')
    return
  }
  folderLoading.value = true
  try {
    const response = await axios.post('/favorite/folder/create', null, {
      params: { // 将参数作为URL查询参数传递
        userId: store.state.user.id,
        folderName: folderName.trim()
      }
    })
    if (response.data.code === 200) {
      showToast('收藏夹创建成功')
      await fetchFavoriteFolders()
    }
  } catch (error) {
    console.error('创建收藏夹失败:', error)
    showToast('创建失败，请重试')
  } finally {
    folderLoading.value = false
  }
}

// 收藏API调用
const addToFavorite = async (quoteId, folderId) => {
  try {
    const response = await axios.post('/favorite/add', null, {
      params: { // 将参数作为URL查询参数传递
        userId: store.state.user.id,
        quoteId: quoteId,
        folderId: folderId
      }
    })
    
    if (response.data.code === 200) {
      const quote = quotes.value.find(q => q.id === quoteId)
      if (quote) {
        quote.isFavorited = true
        // 重新获取该引文的收藏数量
        await fetchFavoriteCountsForQuote(quoteId)
      }
      showToast('收藏成功')
      closeFavoritePanel() // 关闭面板
    }
  } catch (error) {
    console.error('收藏失败:', error)
    showToast('收藏失败，请重试')
  }
}

// 修改取消收藏方法
const removeFavorite = async (quote) => {
  try {
    const response = await axios.post('/favorite/remove', null, {
      params: { // 将参数作为URL查询参数传递
        quoteId: quote.id,
        userId: store.state.user.id // 添加当前用户ID
      }
    })
    
    if (response.data.code === 200) {
      quote.isFavorited = false
     // 重新获取该引文的收藏数量
      await fetchFavoriteCountsForQuote(quote.id)
      showToast('已取消收藏')
    }
  } catch (error) {
    console.error('取消收藏失败:', error)
    throw error // 抛出错误给上层处理
  }
}

// 新增：获取单个引文的收藏数量
const fetchFavoriteCountsForQuote = async (quoteId) => {
  try {
    const response = await axios.post('/favorite/quote/count', [quoteId])
    
    if (response.data.code === 200) {
      const count = response.data.data[quoteId] || 0
      const quote = quotes.value.find(q => q.id === quoteId)
      if (quote) {
        quote.favoriteCount = count
      }
    }
  } catch (error) {
    console.error('获取收藏数量失败:', error)
  }
}

// 获取用户收藏夹
const fetchFavoriteFolders = async () => {
  try {
    const userId = store.state.user?.id
    const response = await axios.get('/favorite/folder/list', {
      params: {  // 添加userId参数
        userId: userId
      }
    })
    
    if (response.data.code === 200) {
      favoriteFolders.value = response.data.data
    }
  } catch (error) {
    console.error('获取收藏夹失败:', error)
  }
}

// 初始化时获取收藏状态和收藏夹
onMounted(async () => {
  // 获取收藏夹
  fetchFavoriteFolders()
})

// 初始化时获取收藏状态
const fetchFavoriteStatus = async () => {
  if (!store.state.user) return
  try {
    const contentIds = quotes.value.map(q => q.id)

    if (contentIds.length === 0) return
    const response = await axios.post('/favorite/status', 
    contentIds, // 直接传数组作为请求体
      {
        params: { // userId作为查询参数
          userId: store.state.user.id
        }
      }
    )
    
    if (response.data.code === 200) {
     const statusMap = new Map(
        Object.entries(response.data.data).map(([quoteId, favorited]) => [
          Number(quoteId), // 将字符串键转为数字
          Boolean(favorited) // 确保是布尔值
        ])
      )
      quotes.value = quotes.value.map(quote => ({
        ...quote,
        isFavorited: statusMap.get(quote.id) || false
      }))
    }
  } catch (error) {
    console.error('获取收藏状态失败:', error)
  }
}

// 新增方法：批量获取收藏数量
const fetchFavoriteCounts = async () => {
  try {
    const quoteIds = quotes.value.map(q => q.id)
    if (quoteIds.length === 0) return
    
    const response = await axios.post('/favorite/quote/count', quoteIds)
    
    if (response.data.code === 200) {
      // 创建快速查找映射
      const countsMap = new Map(
        Object.entries(response.data.data).map(([quoteId, count]) => [
          Number(quoteId), 
          Number(count)
        ])
      )
      
      // 更新引文数据
      quotes.value = quotes.value.map(quote => ({
        ...quote,
        favoriteCount: countsMap.get(quote.id) || 0
      }))
    }
  } catch (error) {
    console.error('获取收藏数量失败:', error)
  }
}


// 状态数据
const quotes = ref([])
const categories = ref([]) // 分类列表
const tags = ref([]) // 标签列表
const categorySearch = ref('') // 分类搜索词
const tagSearch = ref('') // 标签搜索词
const selectedCategoryId = ref(null) // 选中的分类ID
const selectedTags = ref(new Set()) // 选中的标签ID集合
const loading = ref(true)
const pageNo = ref(1)
const pageSize = ref(10)
const totalQuotes = ref(0)

// 防抖相关状态
let categoryDebounceTimer = null
let tagDebounceTimer = null

// 计算属性
const filteredCategories = computed(() => {
  return categories.value.filter(category => 
    category.name.toLowerCase().includes(categorySearch.value.toLowerCase())
  )
})

const filteredTags = computed(() => {
  return tags.value.filter(tag => 
    tag.name.toLowerCase().includes(tagSearch.value.toLowerCase())
  )
})

const totalPages = computed(() => {
  return Math.ceil(totalQuotes.value / pageSize.value)
})

const goToCreate = () => {
  router.push('/quotes/create')
}

// 初始化数据
onMounted(() => {
  fetchQuotes()
  fetchCategories() // 加载所有分类
  fetchTags() // 加载所有标签
})

// 在原有代码中添加点赞方法
const toggleLike = async (quote) => {
  try {
    // 立即更新UI（乐观更新）
    const wasLiked = quote.isLiked
    quote.isLiked = !wasLiked
    quote.likeCount = wasLiked ? quote.likeCount - 1 : quote.likeCount + 1
    const operatorUserId = store.state.user?.id
    // 调用后端接口
    console.log(quote.createdId)
    const response = await axios.post('/like/toggle', {
      userId: quote.createdId,        // 文案作者ID
      operatorUserId: operatorUserId, // 当前用户ID（需从store获取）
      entityType: 0,               // 0表示文案
      entityId: String(quote.id),          // 文案ID
      content: quote.content       // 文案内容（可选）
    })
    
    // 如果请求失败，回滚UI状态
    if (response.data.code !== 200) {
      quote.isLiked = wasLiked
      quote.likeCount = wasLiked ? quote.likeCount + 1 : quote.likeCount - 1
      throw new Error(response.data.message || '操作失败')
    }
    
    // 更新最新数据（确保一致性）
    quote.likeCount = response.data.data.currentCount
  } catch (error) {
    console.error('点赞操作失败:', error)
    // 可以添加Toast提示
    showToast(error.message || '点赞失败，请重试')
  }
}

// 初始化时批量获取点赞状态
const fetchLikeStatus = async () => {
  try {
    const contentIds = quotes.value.map(q => q.id)
    if (contentIds.length === 0) return
    const operatorUserId = store.state.user?.id
    console.log('当前用户ID:', operatorUserId)
    const response = await axios.post('/like/status', {
      userId: operatorUserId,
      entities: contentIds.map(id => ({
        entityType: 0, // 0表示文案
        entityId: String(id)
      }))
    })
    if (response.data.code === 200) {
      // 创建快速查找映射
      const statusMap = new Map(
        response.data.data.results.map(item => [
          item.entityId, 
          { liked: item.liked, count: item.count }
        ])
      )
      console.log('获取到的点赞状态:', Array.from(statusMap.entries()))
      // 更新引文数据
      quotes.value = quotes.value.map(quote => ({
        ...quote,
        isLiked: statusMap.get(String(quote.id))?.liked || false,
        likeCount: statusMap.get(String(quote.id))?.count || 0
      }))
    }
  } catch (error) {
    console.error('获取点赞状态失败:', error)
  }
}

// API请求
const fetchQuotes = async () => {
  loading.value = true
  try {
    const requestData = {
      page: pageNo.value,
      size: pageSize.value
    }
    
    // 添加筛选条件
    if (selectedCategoryId.value) {
      requestData.categoryId = selectedCategoryId.value
    }
    
    if (selectedTags.value.size > 0) {
      requestData.tagIds = Array.from(selectedTags.value)
    }
    
    const response = await axios.post('/quote/page', requestData)
    
    if (response.data.code === 200) {
      quotes.value = response.data.data.records.map(quote => ({
        ...quote,
        isLiked: false,  // 初始化为false
        likeCount: 0,    // 初始化为0
        isFavorited: false, // 初始化为false
        favoriteCount: 0,   // 初始化为0
        category: quote.categoryName || '',
        tags: Array.isArray(quote.tags) ? quote.tags : Object.values(quote.tags || {})
      }))
      totalQuotes.value = response.data.data.total
      // 并行获取所有状态
      await Promise.all([
        fetchLikeStatus(),
        fetchFavoriteStatus(),
        fetchFavoriteCounts() // 新增：获取收藏数量
      ])
    }
  } catch (error) {
    console.error('加载引文列表失败:', error)
    if (error.response && error.response.data) {
      console.error('后端错误详情:', error.response.data)
    }
  } finally {
    loading.value = false
  }
}

// 分类获取函数
const fetchCategories = async (searchText = '') => {
  try {
    const response = await axios.get('/category/list', {
      params: {
        categoryName: searchText || undefined
      }
    })
    
    if (response.data.code === 200) {
      categories.value = response.data.data
    }
  } catch (error) {
    console.error('加载分类失败:', error)
    if (error.response && error.response.data) {
      console.error('后端错误详情:', error.response.data)
    }
  }
}

// 标签获取函数
const fetchTags = async (searchText = '') => {
  try {
    const response = await axios.get('/tag/list', {
      params: {
        tagName: searchText || undefined
      }
    })
    
    if (response.data.code === 200) {
      tags.value = response.data.data
    }
  } catch (error) {
    console.error('加载标签失败:', error)
    if (error.response && error.response.data) {
      console.error('后端错误详情:', error.response.data)
    }
  }
}

// 分类操作
const toggleCategory = (categoryId) => {
  if (selectedCategoryId.value === categoryId) {
    selectedCategoryId.value = null
  } else {
    selectedCategoryId.value = categoryId
  }
  refreshQuotes()
}

const removeCategory = () => {
  selectedCategoryId.value = null
  refreshQuotes()
}

const getCategoryName = (categoryId) => {
  const category = categories.value.find(c => c.id === categoryId)
  return category ? category.name : '未知分类'
}

// 标签操作
const toggleTag = (tagId) => {
  if (selectedTags.value.has(tagId)) {
    selectedTags.value.delete(tagId)
  } else {
    selectedTags.value.add(tagId)
  }
  refreshQuotes()
}

const removeTag = (tagId) => {
  selectedTags.value.delete(tagId)
  refreshQuotes()
}

const applyTag = (tagId) => {
  selectedTags.value.clear()
  selectedTags.value.add(tagId)
  refreshQuotes()
}

const getTagName = (tagId) => {
  const tag = tags.value.find(t => t.id === tagId)
  return tag ? tag.name : '未知标签'
}

// 筛选和分页
const refreshQuotes = () => {
  pageNo.value = 1
  fetchQuotes()
}

const changePage = (newPage) => {
  pageNo.value = newPage
  fetchQuotes()
}

const resetFilters = () => {
  selectedCategoryId.value = null
  selectedTags.value.clear()
  categorySearch.value = ''
  tagSearch.value = ''
  refreshQuotes()
}

// 工具函数
const formatDate = (dateString) => {
  const options = { year: 'numeric', month: 'short', day: 'numeric' }
  return new Date(dateString).toLocaleDateString('zh-CN', options)
}

// 分类搜索防抖
const handleCategorySearch = () => {
  clearTimeout(categoryDebounceTimer)
  categoryDebounceTimer = setTimeout(() => {
    fetchCategories(categorySearch.value)
  }, 500)
}

// 标签搜索防抖
const handleTagSearch = () => {
  clearTimeout(tagDebounceTimer)
  tagDebounceTimer = setTimeout(() => {
    fetchTags(tagSearch.value)
  }, 500)
}

// 监听搜索输入变化
watch(categorySearch, () => {
  handleCategorySearch()
})

watch(tagSearch, () => {
  handleTagSearch()
})

// 监听筛选条件变化
watch([selectedCategoryId, selectedTags], () => {
  refreshQuotes()
})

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
</script>

<style scoped>
/* 添加点击区域样式 */
.quote-content-area {
  cursor: pointer;
  transition: all 0.2s;
}

.quote-content-area:hover {
  opacity: 0.9;
}

/* 确保操作按钮区域不继承点击效果 */
.quote-footer {
  pointer-events: auto;
}

/* 新增收藏按钮样式 */
/* 确保按钮可点击 */
.action-btn {
  position: relative;
  z-index: 10;
  pointer-events: auto;
}

/* 防止事件被拦截 */
.quote-footer {
  pointer-events: auto;
}

/* 面板z-index */
.favorite-panel-overlay {
  z-index: 1000;
}

/* 收藏按钮基本样式 */
.favorite-btn {
  position: relative;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

/* 未收藏状态 */
.favorite-btn .icon-shoucang {
  font-size: 18px;
  color: #86909c;
  transition: transform 0.3s ease;
}

/* 已收藏状态 */
.favorite-btn.favorited .icon-shoucang1 {
  font-size: 18px;
  color: #FFC107;
  position: relative;
  top: -1px;
}

/* 收藏按钮悬停效果 */
.favorite-btn:hover {
  background: rgba(255, 193, 7, 0.1);
}
.favorite-btn:hover .icon-shoucang {
  color: #FFC107;
  transform: scale(1.1);
}

/* 收藏动画效果 */
.favorite-btn:active .btn-icon {
  transform: scale(0.95);
}
.favorite-btn.favorited .btn-icon {
  animation: favoritePop 0.4s ease;
}

/* 收藏加载动画 */
.favorite-btn.loading .icon-jiazai {
  font-size: 16px;
  color: #FFC107;
}
@keyframes favoritePop {
  0% { transform: scale(1); }
  50% { transform: scale(1.3); }
  100% { transform: scale(1); }
}
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
.animate-spin {
  animation: spin 1s linear infinite;
}

/* 更醒目的黄色 */
.fill-yellow {
  color: #FFC107 !important;
}

.icon-kongshuju{
  font-size: 50px;
}
/* 新增点赞按钮样式 */
.like-btn.liked,
.like-btn:hover {
  color: #f53f3f;
}

.like-btn.liked svg,
.like-btn:hover svg {
  fill: #f53f3f;
}

.fill-red {
  fill: #f53f3f;
}
/* 新增页面容器样式 */
.page-container {
  padding-top: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

/* 调整quote-list-container的padding */
.quote-list-container {
  padding: 0 24px;
}

/* 添加按钮样式 */
.create-action {
  display: flex;
  padding: 0 24px;
  justify-content: flex-end;
  margin-bottom: 20px;
  margin-top: 20px; /* 添加顶部外边距 */
}

.btn-create {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: #1e80ff;
  color: white;
  border: none;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-create:hover {
  background: #1171ee;
}

.btn-create svg {
  width: 18px;
  height: 18px;
  fill: currentColor;
}
/* 整体容器调整 */
.quote-list-container {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 24px;
  max-width: 1400px;
  margin: 0 auto;
  padding: 24px;
}

/* 筛选区域容器 - 修复显示问题 */
.filters-container {
  position: sticky;
  top: 24px;
  align-self: start;
  height: calc(100vh - 48px);
  overflow-y: auto;
  width: 100%;
  box-sizing: border-box;
  scrollbar-width: none; /* 隐藏滚动条 */
}

.filters-container::-webkit-scrollbar {
  display: none; /* 隐藏Webkit浏览器的滚动条 */
}

/* 筛选卡片 - 增加边距和圆角 */
.filter-card {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  border: 1px solid #f0f2f5;
  overflow: hidden;
}

/* 标题样式 - 匹配移动端设计 */
.filter-card h3 {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 14px;
  color: #333;
  border-left: 3px solid #1e80ff;
  padding-left: 8px;
}

/* ----------------- 分类选择器 ----------------- */
.category-selector {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.category-input-container input {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  color: #606266;
  background: #fff;
  box-sizing: border-box;
  transition: all 0.3s;
}

.category-input-container input:focus {
  border-color: #1e80ff;
  box-shadow: 0 0 0 2px rgba(30, 128, 255, 0.1);
  outline: none;
}

.category-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;
}

.category-item {
  padding: 8px 14px;
  background: #f7f8fa;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
  box-sizing: border-box;
  border: 1px solid #ebeef5;
  color: #606266;
}

.category-item:hover {
  background: #ecf5ff;
  border-color: #d9ecff;
  color: #1e80ff;
}

.category-item.selected {
  background: #1e80ff;
  color: white;
  font-weight: 500;
  border-color: #1e80ff;
}

.category-item .checkmark {
  margin-left: 4px;
  font-weight: bold;
  font-size: 14px;
}

.selected-category {
  display: flex;
  align-items: center;
  margin-top: 10px;
  padding-top: 12px;
  border-top: 1px dashed #f1f4f9;
  font-size: 13px;
  color: #909399;
}

.selected-category-name {
  display: inline-flex;
  align-items: center;
  margin-left: 8px;
  padding: 4px 10px;
  background: #ecf5ff;
  border: 1px solid #d9ecff;
  border-radius: 4px;
  color: #1e80ff;
  font-weight: 500;
  font-size: 12px;
}

.remove-category {
  cursor: pointer;
  margin-left: 6px;
  font-size: 14px;
  font-weight: bold;
}

/* ----------------- 标签选择器 ----------------- */
.tag-selector {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.tag-input-container input {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  color: #606266;
  background: #fff;
  box-sizing: border-box;
  transition: all 0.3s;
}

.tag-input-container input:focus {
  border-color: #1e80ff;
  box-shadow: 0 0 0 2px rgba(30, 128, 255, 0.1);
  outline: none;
}

.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;
}

.tag-item {
  padding: 8px 14px;
  background: #f7f8fa;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
  box-sizing: border-box;
  border: 1px solid #ebeef5;
  color: #606266;
}

.tag-item:hover {
  background: #ecf5ff;
  border-color: #d9ecff;
  color: #1e80ff;
}

.tag-item.selected {
  background: #1e80ff;
  color: white;
  font-weight: 500;
  border-color: #1e80ff;
}

.tag-item .checkmark {
  margin-left: 4px;
  font-weight: bold;
  font-size: 14px;
}

.selected-tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  padding-top: 12px;
  border-top: 1px dashed #f1f4f9;
  font-size: 13px;
  color: #909399;
}

.selected-tag {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  background: #ecf5ff;
  border: 1px solid #d9ecff;
  border-radius: 4px;
  color: #1e80ff;
  font-weight: 500;
  font-size: 12px;
}

.remove-tag {
  cursor: pointer;
  margin-left: 6px;
  font-size: 14px;
  font-weight: bold;
}

/* 引文列表样式 */
.quote-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.quote-card {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  border: 1px solid #f1f4f9;
  position: relative;
}

/* 新增分类样式 */
.quote-category {
  background: rgba(30, 128, 255, 0.1);
  color: #1e80ff;
  padding: 4px 12px;
  border-radius: 50px;
  font-size: 12px;
  font-weight: 500;
  margin-bottom: 12px;
  display: inline-block;
}

.quote-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1);
}

/* 修改头部样式 */
.quote-header {
  display: flex;
  justify-content: space-between; /* 左右两端对齐 */
  align-items: center; /* 垂直居中 */
  margin-bottom: 16px;
}

 /* 分类标签样式保持不变 */
.category-pill {
  background: rgba(30, 128, 255, 0.1);
  color: #1e80ff;
  padding: 4px 12px;
  border-radius: 50px;
  font-size: 12px;
  font-weight: 500;
}
/* 新增时间样式 */
.created-time {
  color: #86909c;
  font-size: 12px;
  order: 2; /* 时间在右 */
  text-align: right;
  white-space: nowrap;
}

.quote-content {
  font-size: 18px;
  line-height: 1.7;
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

.quote-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
}

.quote-tag {
  padding: 4px 10px;
  background: rgba(30, 128, 255, 0.1);
  color: #1e80ff;
  border-radius: 50px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.quote-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #f7f8fa;
}

.actions {
  display: flex;
  gap: 16px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #86909c;
  font-size: 14px;
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.2s;
}

.action-btn:hover {
  background: #f7f8fa;
  color: #1e80ff;
}

.action-btn svg {
  width: 18px;
  height: 18px;
  fill: currentColor;
}

.like-btn:hover svg {
  fill: #f53f3f;
  color: #f53f3f;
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

.empty-icon {
  width: 60px;
  height: 60px;
  margin-bottom: 16px;
  fill: #86909c;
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

.btn-reset {
  padding: 10px 20px;
  background: #1e80ff;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s;
}

.btn-reset:hover {
  background: #1171ee;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .quote-list-container {
    grid-template-columns: 1fr;
  }
  
  .filters-container {
    position: static;
    height: auto;
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding-bottom: 10px;
    overflow-y: visible;
  }
  
  .filter-card {
    min-width: 100%;
    margin-bottom: 0;
  }
}

@media (max-width: 768px) {
  .quote-list-container {
    padding: 16px;
  }
  
  .filters-container {
    gap: 12px;
  }
  
  .quote-header {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }
  
  .pagination {
    flex-direction: column;
    gap: 10px;
  }
  
  .page-info {
    text-align: center;
  }
  
  /* 移动端优化 - 分类和标签网格 */
  .category-cloud,
  .tag-cloud {
    grid-template-columns: repeat(auto-fill, minmax(60px, 1fr));
    display: grid;
  }
  
  .category-item,
  .tag-item {
    text-align: center;
    padding: 6px;
  }
}

@media (max-width: 480px) {
  .quote-content {
    font-size: 16px;
  }
  
  .quote-author {
    font-size: 14px;
  }
  
  .filter-card {
    padding: 12px;
  }
  
  .category-input-container input,
  .tag-input-container input {
    padding: 8px 12px;
  }
}
</style>
