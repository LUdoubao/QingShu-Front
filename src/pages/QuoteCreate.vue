<template>
  <NavBar />
  <div class="quote-create-container">
    <div class="quote-create-card">
      <!-- 头部 -->
      <div class="create-header">
        <h2>创建新引文</h2>
        <p>分享您喜欢的名言佳句</p>
      </div>
      
      <!-- 表单主体 -->
      <form @submit.prevent="submitForm" class="quote-form">
        <!-- 内容输入 -->
        <div class="form-group">
          <label for="content">引文内容 *</label>
          <textarea
            id="content"
            v-model="form.content"
            placeholder="请输入引文内容..."
            rows="4"
            required
          ></textarea>
        </div>
        
        <!-- 作者和来源 -->
        <div class="form-row">
          <div class="form-group">
            <label for="author">作者</label>
            <input
              id="author"
              v-model="form.author"
              type="text"
              placeholder="请输入作者"
            >
          </div>
          <div class="form-group">
            <label for="source">来源</label>
            <input
              id="source"
              v-model="form.source"
              type="text"
              placeholder="如书籍、电影等"
            >
          </div>
        </div>
        
        <!-- 是否原创选择 -->
        <div class="form-group">
          <label>是否为原创 *</label>
          <div class="original-selector">
            <label class="original-option">
              <input
                type="radio"
                value="1"
                v-model="form.original"
                required
              >
              <span class="option-text">原创</span>
            </label>
            <label class="original-option">
              <input
                type="radio"
                value="0"
                v-model="form.original"
                required
              >
              <span class="option-text">非原创</span>
            </label>
          </div>
          <p class="original-hint">
            原创内容可设置更精细的分享权限控制，非原创内容默认公开分享
          </p>
        </div>
        
        <!-- 分类选择 -->
        <div class="form-group">
          <label>分类 *</label>
          <div class="select-with-create">
            <select 
              v-model="form.categoryId"
              required
              @change="resetNewCategory"
            >
              <option value="" disabled>选择分类</option>
              <option 
                v-for="category in categories" 
                :key="category.id" 
                :value="category.id"
              >
                {{ category.name }}
              </option>
              <option value="new">+ 新建分类</option>
            </select>
            <input
              v-if="showNewCategoryInput"
              v-model="newCategoryName"
              type="text"
              placeholder="输入新分类名称"
              required
              class="create-input"
            >
          </div>
        </div>
        
        <!-- 标签选择 -->
        <div class="form-group">
          <label>标签</label>
          <div class="tags-selector">
            <div class="selected-tags">
              <span 
                v-for="tagId in form.tagIds" 
                :key="tagId"
                class="tag-pill"
              >
                {{ getTagName(tagId) }}
                <span @click="removeTag(tagId)" class="remove-tag">×</span>
              </span>
            </div>
            <div class="tag-input-container">
              <input
                v-model="tagSearch"
                type="text"
                placeholder="搜索或创建标签..."
                @input="filterTags"
                @keydown.enter.prevent="handleTagInput"
              >
              <button 
                v-if="tagSearch && !filteredTags.some(t => t.name === tagSearch)"
                type="button"
                class="add-tag-btn"
                @click="createTag"
              >
                添加
              </button>
            </div>
            <div v-if="filteredTags.length > 0" class="tag-options">
              <div 
                v-for="tag in filteredTags" 
                :key="tag.id"
                class="tag-option"
                :class="{ selected: form.tagIds.includes(tag.id) }"
                @click="toggleTag(tag.id)"
              >
                {{ tag.name }}
                <span v-if="form.tagIds.includes(tag.id)" class="checkmark">✓</span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 表单操作 -->
        <div class="form-actions">
          <button 
            type="button" 
            class="btn-cancel"
            @click="cancelCreate"
          >
            取消
          </button>
          <button 
            type="submit" 
            class="btn-submit"
            :disabled="isSubmitting"
          >
            <span v-if="isSubmitting" class="loading-spinner"></span>
            {{ isSubmitting ? '提交中...' : '创建引文' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import NavBar from '@/components/NavBar.vue'
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from '@/api'

const router = useRouter()

// 表单数据 - 增加original字段
const form = ref({
  content: '',
  author: '',
  source: '',
  categoryId: '',
  tagIds: [],
  selectTags: [],
  original: '0'  // 默认非原创
})

// 分类相关
const categories = ref([])
const newCategoryName = ref('')
const showNewCategoryInput = computed(() => form.value.categoryId === 'new')

// 标签相关
const tags = ref([])
const tagSearch = ref('')
const filteredTags = ref([])

// 状态
const isSubmitting = ref(false)

// 初始化加载
onMounted(async () => {
  await fetchCategories()
  await fetchTags()
})

// 获取分类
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

// 获取标签
const fetchTags = async (searchText = '') => {
  try {
    const response = await axios.get('/tag/list', {
      params: {
        tagName: searchText || undefined
      }
    })
    if (response.data.code === 200) {
      tags.value = response.data.data
      filteredTags.value = tags.value
    }
  } catch (error) {
    console.error('加载标签失败:', error)
  }
}

// 过滤标签
const filterTags = () => {
  const searchTerm = tagSearch.value.trim().toLowerCase()
  
  if (!searchTerm) {
    filteredTags.value = [...tags.value]
    return
  }
  
  // 本地过滤
  const localFiltered = tags.value.filter(tag => 
    tag.name.toLowerCase().includes(searchTerm)
  )
  
  // 如果本地找不到匹配项，触发API搜索
  if (localFiltered.length === 0) {
    console.log('本地无匹配标签，发起API搜索...')
    fetchTags(searchTerm)
  } else {
    filteredTags.value = localFiltered
  }
}

// 标签操作
const toggleTag = (tagId) => {
  const index = form.value.tagIds.indexOf(tagId)
  const selectTag = tags.value.filter(tag => tag.id == tagId);
  form.value.selectTags.push(selectTag);
  if (index === -1) {
    form.value.tagIds.push(tagId)
  } else {
    form.value.tagIds.splice(index, 1)
  }
  tagSearch.value = ''
  filteredTags.value = tags.value
}

const removeTag = (tagId) => {
  form.value.tagIds = form.value.tagIds.filter(id => id !== tagId)
  form.value.selectTags = form.value.selectTags.filter(tag => tag.id !== tagId);
}

const getTagName = (tagId) => {
  const tags = form.value.selectTags.flat()
  const tag = tags.find(t => t.id === tagId)
  return tag ? tag.name : '未知标签'
}

const handleTagInput = () => {
  if (tagSearch.value && !tags.value.some(t => t.name === tagSearch.value)) {
    createTag()
  }
}

const createTag = async () => {
  if (!tagSearch.value) return
  
  try {
    const response = await axios.post('/tag/create', { name: tagSearch.value })
    if (response.data.code === 200) {
      const newTag = response.data.data
      console.log(newTag)
      tags.value.push(newTag)
      form.value.tagIds.push(newTag.id)
      tagSearch.value = ''
      filteredTags.value = tags.value
    }
  } catch (error) {
    console.error('创建标签失败:', error)
  }
} 

// 分类操作
const resetNewCategory = () => {
  newCategoryName.value = ''
}

const createCategory = async () => {
  if (!newCategoryName.value) return
  
  try {
    const response = await axios.post('/category/create', { name: newCategoryName.value })
    if (response.data.code === 200) {
      const newCategory = response.data.data
      categories.value.push(newCategory)
      form.value.categoryId = newCategory.id
      newCategoryName.value = ''
    }
  } catch (error) {
    console.error('创建分类失败:', error)
  }
}

// 表单提交 - 包含original参数
const submitForm = async () => {
  if (isSubmitting.value) return
  isSubmitting.value = true
  
  try {
    // 处理新建分类
    if (form.value.categoryId === 'new') {
      await createCategory()
      if (!form.value.categoryId) {
        isSubmitting.value = false
        return
      }
    }
    // 提交引文，包含original参数
    const response = await axios.post('/quote/create', {
      content: form.value.content,
      author: form.value.author,
      source: form.value.source,
      categoryId: form.value.categoryId,
      tagIds: form.value.tagIds,
      original: form.value.original === '1' ? 1 : 0
    })
    
    if (response.data.code === 200) {
      router.push('/quotes')
    }
  } catch (error) {
    console.error('创建引文失败:', error)
  } finally {
    isSubmitting.value = false
  }
}

// 取消创建
const cancelCreate = () => {
  router.go(-1)
}
</script>

<style scoped>
/* 调整容器padding以适配导航栏 */
.quote-create-container {
  padding-top: 80px; /* 给导航栏留出空间 */
  min-height: calc(100vh - 80px);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 24px;
  background: linear-gradient(135deg, #f7f9fc 0%, #e6ecf0 100%);
}

.quote-create-card {
  background: white;
  border-radius: 12px;
  width: 100%;
  max-width: 700px;
  padding: 32px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  animation: slideIn 0.3s ease-out;
}

.create-header {
  margin-bottom: 24px;
  text-align: center;
}

.create-header h2 {
  font-size: 24px;
  font-weight: 600;
  color: #1d2129;
  margin-bottom: 8px;
}

.create-header p {
  color: #86909c;
  font-size: 14px;
}

/* 表单样式 */
.quote-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 14px;
  font-weight: 500;
  color: #4e5969;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

textarea,
input,
select {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #e4e6eb;
  border-radius: 6px;
  font-size: 14px;
  transition: all 0.2s;
  box-sizing: border-box;
}

textarea:focus,
input:focus,
select:focus {
  border-color: #1e80ff;
  box-shadow: 0 0 0 2px rgba(30, 128, 255, 0.1);
  outline: none;
}

textarea {
  resize: vertical;
  min-height: 100px;
}

/* 是否原创选择器样式 */
.original-selector {
  display: flex;
  gap: 20px;
  margin-top: 8px;
}

.original-option {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.original-option input {
  width: auto;
  margin-right: 8px;
}

.option-text {
  font-size: 14px;
  color: #1d2129;
}

.original-hint {
  margin: 8px 0 0 0;
  font-size: 12px;
  color: #86909c;
  line-height: 1.5;
}

/* 分类选择 */
.select-with-create {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.create-input {
  margin-top: 8px;
}

/* 标签选择器 */
.tags-selector {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.selected-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 32px;
}

.tag-pill {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  background: rgba(30, 128, 255, 0.1);
  color: #1e80ff;
  border-radius: 50px;
  font-size: 13px;
}

.remove-tag {
  margin-left: 6px;
  cursor: pointer;
  font-weight: bold;
  transition: color 0.2s;
}

.remove-tag:hover {
  color: #f53f3f;
}

.tag-input-container {
  position: relative;
  display: flex;
}

.tag-input-container input {
  padding-right: 70px;
  flex: 1;
}

.add-tag-btn {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  background: #1e80ff;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 4px 10px;
  font-size: 12px;
  cursor: pointer;
  transition: background 0.2s;
}

.add-tag-btn:hover {
  background: #1171ee;
}

.tag-options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.tag-option {
  padding: 6px 14px;
  background: #f7f8fa;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid #ebeef5;
}

.tag-option:hover {
  background: #ecf5ff;
  border-color: #d9ecff;
}

.tag-option.selected {
  background: #1e80ff;
  color: white;
  border-color: #1e80ff;
}

.checkmark {
  margin-left: 6px;
  font-weight: bold;
}

/* 表单操作按钮 */
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #f1f4f9;
}

.btn-cancel,
.btn-submit {
  padding: 10px 24px;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 14px;
}

.btn-cancel {
  background: white;
  border: 1px solid #e5e6eb;
  color: #4e5969;
}

.btn-cancel:hover {
  background: #f7f8fa;
}

.btn-submit {
  background: #1e80ff;
  border: none;
  color: white;
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-submit:hover:not(:disabled) {
  background: #1171ee;
}

.btn-submit:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

/* 动画 */
@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .quote-create-container {
    padding: 16px;
  }
  
  .quote-create-card {
    padding: 24px;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .form-actions {
    flex-direction: column;
  }
  
  .btn-cancel,
  .btn-submit {
    width: 100%;
  }
  
  .tag-input-container {
    flex-direction: column;
  }
  
  .add-tag-btn {
    position: relative;
    margin-top: 8px;
    width: 100%;
    transform: none;
    top: auto;
    right: auto;
  }
}

@media (max-width: 480px) {
  .quote-create-card {
    padding: 16px;
  }
  
  .create-header h2 {
    font-size: 20px;
  }
  
  .form-group label {
    font-size: 13px;
  }
  
  textarea,
  input,
  select {
    padding: 10px 12px;
    font-size: 13px;
  }
}
</style>
