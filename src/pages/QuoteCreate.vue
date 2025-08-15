<template>
  <NavBar />
  <div class="min-h-screen bg-amber-50 py-12 px-4 md:px-6 lg:px-8 mt-10">
    <!-- 信纸容器 -->
    <div class="max-w-2xl mx-auto bg-white/90 backdrop-blur-sm rounded-lg shadow-md overflow-hidden transform transition-all duration-300 hover:shadow-lg border border-amber-100">
      <!-- 信纸顶部装饰 -->
      <div class="h-4 bg-gradient-to-r from-amber-100 via-amber-200 to-amber-100"></div>
      
      <!-- 信头 -->
      <div class="p-6 md:p-8 border-b border-amber-100">
        <div class="flex items-center justify-center mb-2">
          <div class="h-px bg-amber-200 flex-grow max-w-xs"></div>
          <h1 class="text-amber-800 font-serif text-xl md:text-2xl mx-4 text-center">执翎</h1>
          <div class="h-px bg-amber-200 flex-grow max-w-xs"></div>
        </div>
        <p class="text-amber-600/80 text-center text-sm md:text-base italic">记录那些触动心灵的文字</p>
      </div>
      
      <!-- 表单主体 -->
      <form @submit.prevent="submitForm" class="p-6 md:p-8 space-y-6">
        <!-- 内容输入 -->
        <div class="space-y-2">
          <label for="content" class="block text-amber-800 font-medium text-sm">引文内容 <span class="text-red-500">*</span></label>
          <textarea
            id="content"
            v-model="form.content"
            placeholder="请输入您想记录的引文内容...&#10;支持换行，直接按Enter键即可"
            rows="5"
            required
            class="w-full px-4 py-3 rounded-md border border-amber-200 bg-amber-50/50 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-transparent transition-all resize-y font-serif whitespace-pre-wrap"
          ></textarea>
          <p class="text-xs text-amber-600/70">
            提示：按Enter键可换行，内容将保留换行格式
          </p>
        </div>
        
        <!-- 作者和来源 -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="space-y-2">
            <label for="author" class="block text-amber-800 font-medium text-sm">作者</label>
            <input
              id="author"
              v-model="form.author"
              type="text"
              placeholder="写下作者的名字"
              class="w-full px-4 py-2 rounded-md border border-amber-200 bg-amber-50/50 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-transparent transition-all"
            >
          </div>
          <div class="space-y-2">
            <label for="source" class="block text-amber-800 font-medium text-sm">来源</label>
            <input
              id="source"
              v-model="form.source"
              type="text"
              placeholder="如书籍、文章或演讲"
              class="w-full px-4 py-2 rounded-md border border-amber-200 bg-amber-50/50 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-transparent transition-all"
            >
          </div>
        </div>
        
        <!-- 是否原创选择 -->
        <div class="space-y-2">
          <label class="block text-amber-800 font-medium text-sm">是否为原创 <span class="text-red-500">*</span></label>
          <div class="flex gap-6 pt-1">
            <label class="inline-flex items-center cursor-pointer">
              <input
                type="radio"
                value="1"
                v-model="form.original"
                required
                class="w-4 h-4 text-amber-600 focus:ring-amber-200 border-amber-300"
              >
              <span class="ml-2 text-gray-700">原创</span>
            </label>
            <label class="inline-flex items-center cursor-pointer">
              <input
                type="radio"
                value="0"
                v-model="form.original"
                required
                class="w-4 h-4 text-amber-600 focus:ring-amber-200 border-amber-300"
              >
              <span class="ml-2 text-gray-700">非原创</span>
            </label>
          </div>
          <p class="text-xs text-amber-600/70 mt-1 italic">
            原创内容可设置更精细的分享权限控制，非原创内容默认公开分享
          </p>
        </div>
        
        <!-- 分类选择 -->
        <div class="space-y-2">
          <label class="block text-amber-800 font-medium text-sm">分类 <span class="text-red-500">*</span></label>
          <div class="space-y-3">
            <select 
              v-model="form.categoryId"
              required
              @change="resetNewCategory"
              class="w-full px-4 py-2 rounded-md border border-amber-200 bg-amber-50/50 text-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-transparent transition-all  bg-no-repeat bg-right bg-center pr-8"
            >
              <option value="" disabled>选择分类</option>
              <option 
                v-for="category in categories" 
                :key="category.id" 
                :value="category.id"
              >
                {{ category.name }}
              </option>
              
            </select>
            <input
              v-if="showNewCategoryInput"
              v-model="newCategoryName"
              type="text"
              placeholder="输入新分类名称"
              required
              class="w-full px-4 py-2 rounded-md border border-amber-200 bg-amber-50/50 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-transparent transition-all"
            >
          </div>
        </div>
        
        <!-- 标签选择 -->
        <div class="space-y-2">
          <label class="block text-amber-800 font-medium text-sm">标签</label>
          <div class="space-y-3">
            <!-- 已选标签 -->
            <div class="flex flex-wrap gap-2 min-h-[40px]">
              <span 
                v-for="tagId in form.tagIds" 
                :key="tagId"
                class="inline-flex items-center px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-xs"
              >
                {{ getTagName(tagId) }}
                <span @click="removeTag(tagId)" class="ml-2 cursor-pointer hover:text-red-500 transition-colors">×</span>
              </span>
            </div>
            
            <!-- 标签输入 -->
            <div class="relative">
              <input
                v-model="tagSearch"
                type="text"
                placeholder="搜索或创建标签..."
                @input="filterTags"
                @keydown.enter.prevent="handleTagInput"
                class="w-full px-4 py-2 rounded-md border border-amber-200 bg-amber-50/50 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-transparent transition-all pr-24"
              >
              <button 
                v-if="tagSearch && !filteredTags.some(t => t.name === tagSearch)"
                type="button"
                class="absolute right-2 top-1/2 -translate-y-1/2 bg-amber-600 hover:bg-amber-700 text-white text-xs px-3 py-1 rounded-full transition-colors"
                @click="createTag"
              >
                添加
              </button>
            </div>
            
            <!-- 标签选项 -->
            <div v-if="filteredTags.length > 0" class="flex flex-wrap gap-2 max-h-40 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-amber-200">
              <div 
                v-for="tag in filteredTags" 
                :key="tag.id"
                class="px-3 py-1.5 rounded-full text-sm cursor-pointer transition-all hover:bg-amber-100/50 hover:text-amber-700 border border-amber-100"
                :class="{ 
                  'bg-amber-100 text-amber-800': form.tagIds.includes(tag.id) 
                }"
                @click="toggleTag(tag.id)"
              >
                {{ tag.name }}
                <span v-if="form.tagIds.includes(tag.id)" class="ml-1">✓</span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 表单操作 -->
        <div class="flex justify-end gap-4 pt-4 border-t border-amber-100 mt-4">
          <button 
            type="button" 
            class="px-5 py-2 border border-amber-200 text-amber-700 rounded-md hover:bg-amber-50 transition-colors"
            @click="cancelCreate"
          >
            取消
          </button>
          <button 
            type="submit" 
            class="px-5 py-2 bg-amber-600 text-white rounded-md hover:bg-amber-700 transition-colors flex items-center gap-2"
            :disabled="isSubmitting"
          >
            <span v-if="isSubmitting" class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            {{ isSubmitting ? '提交中...' : '创建引文' }}
          </button>
        </div>
      </form>
      
      <!-- 信纸底部装饰 -->
      <div class="h-4 bg-gradient-to-r from-amber-100 via-amber-200 to-amber-100"></div>
    </div>
    
    <!-- 装饰元素 - 增加书信感 -->
    <div class="max-w-2xl mx-auto mt-8 text-center text-amber-700 text-sm italic">
      <p>写下那些值得被记住的话语</p>
    </div>
  </div>
</template>

<script setup>
import NavBar from '@/components/NavBar.vue'
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from '@/api'
import { showToast } from '@/utils/toast'

const router = useRouter()

// 表单数据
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

// 表单提交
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
    // 提交引文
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
    showToast('创建引文失败:' + error.response.data.message)
    console.error('创建引文失败:', error.response.data.message)
  } finally {
    isSubmitting.value = false
  }
}

// 取消创建
const cancelCreate = () => {
  router.go(-1)
}
</script>
    