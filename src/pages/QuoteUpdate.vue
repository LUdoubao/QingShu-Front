<!-- src/pages/QuoteUpdate.vue -->
<template>
  <NavBar />
  <div class="page-container">
    <div class="quote-edit-container">
      <div class="edit-header">
        <h2>编辑引文</h2>
        <button class="btn-back" @click="goBack">
          <svg viewBox="0 0 24 24">
            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
          </svg>
          返回列表
        </button>
      </div>
      
      <div v-if="loading" class="loading-container">
        <div class="loading-spinner"></div>
        <p>加载中，请稍候...</p>
      </div>
      
      <div v-else class="edit-form">
        <div class="form-group">
          <label for="quote-content">引文内容 <span class="required">*</span></label>
          <textarea
            id="quote-content"
            v-model="form.content"
            placeholder="请输入引文内容"
            rows="4"
            required
          ></textarea>
        </div>
        
        <div class="form-row">
          <div class="form-group">
            <label for="quote-author">作者</label>
            <input
              id="quote-author"
              v-model="form.author"
              type="text"
              placeholder="请输入作者"
            >
          </div>
          
          <div class="form-group">
            <label for="quote-source">来源</label>
            <input
              id="quote-source"
              v-model="form.source"
              type="text"
              placeholder="请输入来源（书籍、文章等）"
            >
          </div>
        </div>
        
        <div class="form-group">
          <label>分类</label>
          <div class="category-selector">
            <select v-model="form.categoryId">
              <option value="">-- 选择分类 --</option>
              <option 
                v-for="category in categories" 
                :key="category.id" 
                :value="category.id"
              >
                {{ category.name }}
              </option>
            </select>
          </div>
        </div>
        
        <div class="form-group">
          <label>标签</label>
          <div class="tag-selector">
            <div class="tag-input-container">
              <input 
                v-model="tagSearch"
                type="text" 
                placeholder="搜索标签..."
                @input="handleTagSearch"
              >
            </div>
            <div class="tag-cloud">
              <div 
                v-for="tag in filteredTags" 
                :key="tag.id"
                class="tag-item"
                :class="{ selected: form.tagIds.includes(tag.id) }"
                @click="toggleTag(tag.id)"
              >
                {{ tag.name }}
                <span v-if="form.tagIds.includes(tag.id)" class="checkmark">✓</span>
              </div>
            </div>
            <div v-if="form.tagIds.length > 0" class="selected-tags">
              <span>已选标签: </span>
              <template v-for="tagId in form.tagIds" :key="tagId">
                <span 
                  v-if="getTagName(tagId)" 
                  class="selected-tag"
                >
                  {{ getTagName(tagId) }}
                  <span class="remove-tag" @click.stop="removeTag(tagId)">×</span>
                </span>
              </template>
            </div>
          </div>
        </div>
        
        <div class="form-actions">
          <button class="btn-cancel" @click="goBack">取消</button>
          <button 
            class="btn-save" 
            @click="submitForm"
            :disabled="submitting"
          >
            <span v-if="submitting" class="loading-spinner"></span>
            {{ submitting ? '保存中...' : '保存更改' }}
          </button>
        </div>
      </div>
    </div>
  </div>
  <div v-if="toast.visible" class="toast" :class="toast.type">{{ toast.message }}</div>
</template>

<script setup>
import { reactive } from 'vue'
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from '@/api'
import NavBar from '@/components/NavBar.vue'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()

const toast = reactive({
  visible: false,
  message: '',
  type: 'success' // or 'error'
})

const showToast = (message, type = 'success') => {
  toast.message = message
  toast.type = type
  toast.visible = true
  setTimeout(() => {
    toast.visible = false
  }, 3000)
}

// 表单数据
const form = ref({
  id: '',
  content: '',
  author: '',
  source: '',
  categoryId: '',
  tagIds: []
})

const originalQuote = ref(null) // 保存原始引文数据

// 状态数据
const loading = ref(true)
const submitting = ref(false)
const categories = ref([])
const tags = ref([])
const tagSearch = ref('')
const allSelectedTags = ref([])  // 保存所有已选标签详情
let tagDebounceTimer = null

// 获取引文详情
const fetchQuoteDetail = async (id) => {
  try {
    const response = await axios.get(`/quote/detail/${id}`)
    if (response.data.code === 200) {
      const quote = response.data.data
      originalQuote.value = { ...quote } // 保存原始数据
      form.value = {
        id: quote.id,
        content: quote.content,
        author: quote.author || '',
        source: quote.source || '',
        categoryId: quote.categoryId || '',
        tagIds: quote.tags ? quote.tags.map(tag => tag.id) : []
      }
      allSelectedTags.value = quote.tags || []
    } else {
      ElMessage.error(response.data.message || '获取引文详情失败')
      router.push('/quotes')
    }
  } catch (error) {
    console.error('获取引文详情失败:', error)
    ElMessage.error('获取引文详情失败')
    router.push('/quotes')
  } finally {
    loading.value = false
  }
}

// 获取分类列表
const fetchCategories = async () => {
  try {
    const response = await axios.get('/category/list')
    if (response.data.code === 200) {
      categories.value = response.data.data
    }
  } catch (error) {
    console.error('加载分类失败:', error)
  }
}

// 获取标签列表（带搜索功能）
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
  }
}
// 标签搜索防抖处理
const handleTagSearch = () => {
  clearTimeout(tagDebounceTimer)
  tagDebounceTimer = setTimeout(() => {
    fetchTags(tagSearch.value)
  }, 500)
}

// 过滤标签
const filteredTags = computed(() => {
  return tags.value.filter(tag => 
    tag.name.toLowerCase().includes(tagSearch.value.toLowerCase())
  )
})

// 标签操作
const toggleTag = (tagId) => {
  const index = form.value.tagIds.indexOf(tagId)
   const selectedTag = tags.value.find(tag => tag.id === tagId)
  if (index === -1) {
    form.value.tagIds.push(tagId)
    if (selectedTag && !allSelectedTags.value.some(tag => tag.id === tagId)) {
      allSelectedTags.value.push(selectedTag)
    }
  } else {
    form.value.tagIds.splice(index, 1)
    allSelectedTags.value = allSelectedTags.value.filter(tag => tag.id !== tagId)
  }
}

// 构建更新前的引文对象
const buildBeforeQuoteVo = () => {
  if (!originalQuote.value) return null

  const category = categories.value.find(c => c.id === originalQuote.value.categoryId)

  return {
    id: originalQuote.value.id,
    content: originalQuote.value.content,
    author: originalQuote.value.author || '',
    source: originalQuote.value.source || '',
    categoryId: originalQuote.value.categoryId || '',
    categoryName: category ? category.name : '',
    tags: originalQuote.value.tags || []
  }
}

// 构建更新后的引文对象
const buildAfterQuoteVo = () => {
  const selectedCategory = categories.value.find(c => c.id === form.value.categoryId)

  return {
    id: form.value.id,
    content: form.value.content,
    author: form.value.author || '',
    source: form.value.source || '',
    categoryName: selectedCategory ? selectedCategory.name : '',
    categoryId: form.value.categoryId || '',
    tags: allSelectedTags.value.filter(tag => form.value.tagIds.includes(tag.id))
  }
}


const removeTag = (tagId) => {
  form.value.tagIds = form.value.tagIds.filter(id => id !== tagId)
}

const getTagName = (tagId) => {
 const tag = allSelectedTags.value.find(t => t.id === tagId)
  return tag ? tag.name : ''
}

// 表单提交
const submitForm = async () => {
  if (!form.value.content.trim()) {
    showToast('内容不能为空', 'error')
    return
  }

   // 新增：检查是否有选中的标签
  if (form.value.tagIds.length === 0) {
    showToast('请至少选择一个标签', 'error')
    return
  }

  submitting.value = true
  try {
    const updateDto = {
      quoteId: form.value.id,
      beforeQuoteVo: buildBeforeQuoteVo(),
      afterQuoteVo: buildAfterQuoteVo()
    }

    const response = await axios.post('/quote/update', updateDto)
    if (response.data.code === 200) {
      showToast('提交更新成功，请耐心等待审核', 'success')
      setTimeout(() => {
        router.push('/quotes/manager')
      }, 1000)
    } else {
      showToast(response.data.message || '更新失败', 'error')
    }
  } catch (error) {
    console.error('提交更新引文失败:', error)
    showToast('请求失败，请稍后重试', 'error')
  } finally {
    submitting.value = false
  }
}

// 返回列表
const goBack = () => {
  router.push('/quotes/manager')
}

// 初始化数据
onMounted(() => {
  if (route.params.id) {
    fetchQuoteDetail(route.params.id)
    fetchCategories()
    fetchTags()
  } else {
    ElMessage.warning('无效的引文ID')
    router.push('/quotes')
  }
})
</script>

<style scoped>
.toast {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: #333;
  color: #fff;
  padding: 12px 20px;
  border-radius: 8px;
  z-index: 9999;
  opacity: 0.95;
  font-size: 16px;
  min-width: 200px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}
.toast.success {
  background-color: #4caf50;
}
.toast.error {
  background-color: #f44336;
}
.page-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.quote-edit-container {
  background: #fff;
  border-radius: 12px;
  padding: 32px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.edit-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f2f5;
}

.edit-header h2 {
  font-size: 24px;
  color: #1d2129;
  margin: 0;
}

.btn-back {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: #f7f8fa;
  border: 1px solid #e5e6eb;
  border-radius: 6px;
  color: #4e5969;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-back:hover {
  background: #f0f2f5;
}

.btn-back svg {
  width: 20px;
  height: 20px;
  fill: currentColor;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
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

.edit-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 14px;
  color: #4e5969;
  font-weight: 500;
}

.required {
  color: #f53f3f;
}

.form-group input,
.form-group textarea,
.form-group select {
  padding: 12px 16px;
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  font-size: 14px;
  color: #1d2129;
  transition: all 0.3s;
  width: 100%;
  box-sizing: border-box;
}

.form-group textarea {
  min-height: 100px;
  resize: vertical;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  border-color: #1e80ff;
  box-shadow: 0 0 0 2px rgba(30, 128, 255, 0.1);
  outline: none;
}

/* 分类选择器 */
.category-selector select {
  appearance: none;
  background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 12px center;
  background-size: 16px;
  padding-right: 36px;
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

/* 表单操作按钮 */
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #f0f2f5;
}

.btn-cancel {
  padding: 12px 24px;
  background: #f7f8fa;
  border: 1px solid #e5e6eb;
  border-radius: 8px;
  color: #4e5969;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-cancel:hover {
  background: #f0f2f5;
}

.btn-save {
  padding: 12px 24px;
  background: #1e80ff;
  border: none;
  border-radius: 8px;
  color: white;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-save:hover {
  background: #1171ee;
}

.btn-save:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.btn-save .loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  margin: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .quote-edit-container {
    padding: 24px;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .form-actions {
    flex-direction: column-reverse;
  }
  
  .btn-cancel,
  .btn-save {
    width: 100%;
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .quote-edit-container {
    padding: 16px;
  }
  
  .edit-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .tag-cloud {
    grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
    display: grid;
  }
  
  .tag-item {
    text-align: center;
    padding: 6px;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>