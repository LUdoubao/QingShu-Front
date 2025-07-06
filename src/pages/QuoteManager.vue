<!-- src/pages/QuoteManager.vue -->
<template>
  <NavBar />
  <div class="page-container">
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
          <svg viewBox="0 0 24 24" class="empty-icon">
            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-8 14H7v-2h4v2zm0-4H7v-2h4v2zm0-4H7V7h4v2zm6 8h-4V7h4v10z"/>
          </svg>
          <h3>未找到匹配的引文</h3>
          <p>请尝试其他分类或标签筛选条件</p>
          <button class="btn-reset" @click="resetFilters">重置筛选条件</button>
        </div>
        
        <div v-else>
          <div v-for="quote in quotes" :key="quote.id" class="quote-card">
            <div class="quote-header">
              <div class="category-pill" v-if="quote.category">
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
                @click="applyTag(tag.id)"
              >
                {{ tag.name }}
              </span>
            </div>
            
            <div class="quote-footer">
              <div class="actions">
                <button class="action-btn edit-btn" @click="editQuote(quote.id)">
                  <svg viewBox="0 0 24 24">
                    <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.9959.9959 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                  </svg>
                  <span>编辑</span>
                </button>
                
                <button class="action-btn delete-btn" @click="confirmDelete(quote.id)">
                  <svg viewBox="0 0 24 24">
                    <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                  </svg>
                  <span>删除</span>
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
              <svg viewBox="0 0 24 24">
                <path d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6 1.41-1.41z"/>
              </svg>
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
              <svg viewBox="0 0 24 24">
                <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 删除确认对话框 -->
  <div v-if="showDeleteModal" class="modal-overlay">
    <div class="modal-container">
      <div class="modal-header">
        <h3>确认删除</h3>
        <button class="modal-close" @click="showDeleteModal = false">
          <svg viewBox="0 0 24 24">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        </button>
      </div>
      <div class="modal-body">
        <p>确定要删除这条引文吗？此操作无法撤销。</p>
      </div>
      <div class="modal-footer">
        <button class="btn-cancel" @click="showDeleteModal = false">取消</button>
        <button class="btn-confirm" @click="deleteQuote" :disabled="deleting">
          <span v-if="deleting" class="loading-spinner"></span>
          {{ deleting ? '删除中...' : '确认删除' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ElMessage } from 'element-plus'
import NavBar from '@/components/NavBar.vue'
import { ref, computed, watch, onMounted } from 'vue'
import axios from '@/api'
import { useRouter } from 'vue-router'
const router = useRouter()

// 状态数据
const quotes = ref([])
const categories = ref([])
const tags = ref([])
const categorySearch = ref('')
const tagSearch = ref('')
const selectedCategoryId = ref(null)
const selectedTags = ref(new Set())
const loading = ref(true)
const pageNo = ref(1)
const pageSize = ref(10)
const totalQuotes = ref(0)
const showDeleteModal = ref(false)
const quoteToDelete = ref(null)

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

// 初始化数据
onMounted(() => {
  fetchQuotes()
  fetchCategories()
  fetchTags()
})

// API请求
const fetchQuotes = async () => {
  loading.value = true
  try {
    const requestData = {
      page: pageNo.value,
      size: pageSize.value
    }
    
    if (selectedCategoryId.value) {
      requestData.categoryId = selectedCategoryId.value
    }
    
    if (selectedTags.value.size > 0) {
      requestData.tagIds = Array.from(selectedTags.value)
    }
    
    const response = await axios.post('/quote/pageManager', requestData)
    
    if (response.data.code === 200) {
      quotes.value = response.data.data.records.map(quote => {
        if (!quote.category) {
          quote.category = quote.categoryName || '';
        }
        if (quote.tags && !Array.isArray(quote.tags)) {
          quote.tags = Object.values(quote.tags)
        }
        return quote
      })
      totalQuotes.value = response.data.data.total
    }
  } catch (error) {
    console.error('加载引文列表失败:', error)
  } finally {
    loading.value = false
  }
}

const fetchCategories = async (searchText = '') => {
  try {
    const response = await axios.get('/category/list', {
      params: { categoryName: searchText || undefined }
    })
    if (response.data.code === 200) {
      categories.value = response.data.data
    }
  } catch (error) {
    console.error('加载分类失败:', error)
  }
}

const fetchTags = async (searchText = '') => {
  try {
    const response = await axios.get('/tag/list', {
      params: { tagName: searchText || undefined }
    })
    if (response.data.code === 200) {
      tags.value = response.data.data
    }
  } catch (error) {
    console.error('加载标签失败:', error)
  }
}

// 分类操作
const toggleCategory = (categoryId) => {
  selectedCategoryId.value = selectedCategoryId.value === categoryId ? null : categoryId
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

// 分页和筛选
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

// 状态数据
const deleting = ref(false) // 添加删除状态

// 删除操作
const confirmDelete = (quoteId) => {
  quoteToDelete.value = [quoteId] // 改为数组形式，与后端一致
  showDeleteModal.value = true
}

// 删除操作
const deleteQuote = async () => {
  if (!quoteToDelete.value || quoteToDelete.value.length === 0) {
    ElMessage.warning('请选择要删除的引文')
    return
  }
  deleting.value = true // 开始删除
  try {
    const response = await axios.post('/quote/delete', quoteToDelete.value)
    if (response.data.code === 200) {
      ElMessage.success('引文删除成功')
      showDeleteModal.value = false
      await fetchQuotes() // 等待列表刷新完成
    } else {
      ElMessage.error(response.data.message || '删除失败')
    }
  } catch (error) {
    console.error('删除引文失败:', error)
    ElMessage.error('删除失败，请稍后重试')
  } finally {
    deleting.value = false // 无论成功失败都重置状态
  }
}

// 编辑操作
const editQuote = (quoteId) => {
  router.push(`/quotes/edit/${quoteId}`)
}

// 工具函数
const formatDate = (dateString) => {
  const options = { year: 'numeric', month: 'short', day: 'numeric' }
  return new Date(dateString).toLocaleDateString('zh-CN', options)
}

// 搜索防抖
let categoryDebounceTimer = null
let tagDebounceTimer = null

const handleCategorySearch = () => {
  clearTimeout(categoryDebounceTimer)
  categoryDebounceTimer = setTimeout(() => {
    fetchCategories(categorySearch.value)
  }, 500)
}

const handleTagSearch = () => {
  clearTimeout(tagDebounceTimer)
  tagDebounceTimer = setTimeout(() => {
    fetchTags(tagSearch.value)
  }, 500)
}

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

// 监听器
watch(categorySearch, handleCategorySearch)
watch(tagSearch, handleTagSearch)
watch([selectedCategoryId, selectedTags], refreshQuotes)
</script>

<style scoped>
/* 新增删除中状态样式 */
.loading-spinner {
  display: inline-block;
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 1s linear infinite;
  margin-right: 6px;
}

/* 页面容器样式 */
.page-container {
  padding-top: 20px;
  max-width: 1400px;
  margin: 0 auto;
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

/* 筛选区域容器 */
.filters-container {
  position: sticky;
  top: 24px;
  align-self: start;
  height: calc(100vh - 48px);
  overflow-y: auto;
  width: 100%;
  box-sizing: border-box;
  scrollbar-width: none;
}

.filters-container::-webkit-scrollbar {
  display: none;
}

/* 筛选卡片 */
.filter-card {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  border: 1px solid #f0f2f5;
  overflow: hidden;
}

.filter-card h3 {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 14px;
  color: #333;
  border-left: 3px solid #1e80ff;
  padding-left: 8px;
}

/* 分类选择器 */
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

/* 标签选择器 */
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
  transition: transform 0.3s, box-shadow 0.3s;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  border: 1px solid #f1f4f9;
}

.quote-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1);
}

.quote-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
  color: #86909c;
  font-size: 14px;
}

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

.quote-tag:hover {
  background: #1e80ff;
  color: white;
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
}

.action-btn svg {
  width: 18px;
  height: 18px;
  fill: currentColor;
}

.edit-btn:hover {
  color: #1e80ff;
}

.delete-btn:hover {
  color: #f53f3f;
}

/* 分页控件 */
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

/* 加载和空状态 */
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

/* 删除确认模态框 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-container {
  background: white;
  border-radius: 12px;
  width: 100%;
  max-width: 400px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-bottom: 1px solid #f0f2f5;
}

.modal-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: #1d2129;
  margin: 0;
}

.modal-close {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
}

.modal-close svg {
  width: 20px;
  height: 20px;
  fill: #86909c;
}

.modal-body {
  padding: 24px;
}

.modal-body p {
  color: #4e5969;
  margin: 0;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid #f0f2f5;
}

.btn-cancel {
  padding: 8px 16px;
  background: white;
  border: 1px solid #e5e6eb;
  border-radius: 6px;
  color: #4e5969;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-cancel:hover {
  background: #f7f8fa;
}

.btn-confirm {
  padding: 8px 16px;
  background: #f53f3f;
  border: none;
  border-radius: 6px;
  color: white;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-confirm:hover {
  background: #e63a3a;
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
  
  .modal-container {
    max-width: 90%;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>