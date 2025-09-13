<template>
  <!-- 模板部分保持不变 -->
  <NavBar />
  <div class="min-h-screen bg-amber-50 py-8 px-4 md:px-6 lg:px-8 mt-16">
    <div class="max-w-4xl mx-auto">
      <!-- 页面标题 -->
      <div class="mb-6 flex justify-between items-center">
        <div class="flex items-center">
          <div class="h-px bg-amber-200 w-12 mr-4"></div>
          <h2 class="text-amber-800 font-serif text-2xl">编辑引文</h2>
        </div>
        <button 
          class="flex items-center gap-2 px-4 py-2 bg-white border border-amber-200 rounded-md text-amber-700 hover:bg-amber-50 transition-colors text-sm"
          @click="goBack"
        >
          <i class="iconfont icon-fanhui1"></i>
          返回列表
        </button>
      </div>
      
      <!-- 编辑卡片 -->
      <div class="bg-white/90 backdrop-blur-sm rounded-lg shadow-sm border border-amber-100 overflow-hidden">
        <!-- 加载状态 -->
        <div v-if="loading" class="flex flex-col items-center justify-center py-20">
          <div class="w-12 h-12 border-4 border-amber-200 border-t-amber-600 rounded-full animate-spin mb-4"></div>
          <p class="text-gray-500">加载中，请稍候...</p>
        </div>
        
        <!-- 编辑表单 -->
        <div v-else class="p-6 md:p-8">
          <form @submit.prevent="submitForm" class="space-y-6">
            <!-- 引文内容 -->
            <div>
              <label for="quote-content" class="block text-gray-700 mb-2 text-sm font-medium">
                引文内容 <span class="text-red-500">*</span>
              </label>
              <textarea
                id="quote-content"
                v-model="form.content"
                placeholder="请输入引文内容"
                rows="4"
                required
                class="w-full px-4 py-3 rounded-md border border-amber-200 bg-amber-50/50 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-transparent transition-all resize-y min-h-[120px]"
              ></textarea>
            </div>
            
            <!-- 作者和来源 -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label for="quote-author" class="block text-gray-700 mb-2 text-sm font-medium">
                  作者
                </label>
                <input
                  id="quote-author"
                  v-model="form.author"
                  type="text"
                  placeholder="请输入作者"
                  class="w-full px-4 py-3 rounded-md border border-amber-200 bg-amber-50/50 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-transparent transition-all"
                >
              </div>
              
              <div>
                <label for="quote-source" class="block text-gray-700 mb-2 text-sm font-medium">
                  来源
                </label>
                <input
                  id="quote-source"
                  v-model="form.source"
                  type="text"
                  placeholder="请输入来源（书籍、文章等）"
                  class="w-full px-4 py-3 rounded-md border border-amber-200 bg-amber-50/50 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-transparent transition-all"
                >
              </div>
            </div>
            
            <!-- 分类选择 -->
            <div>
              <label class="block text-gray-700 mb-2 text-sm font-medium">
                分类
              </label>
              <div class="relative">
                <select 
                  v-model="form.categoryId"
                  class="w-full px-4 py-3 rounded-md border border-amber-200 bg-amber-50/50 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-transparent transition-all appearance-none pr-10"
                >
                  <option value="">-- 选择分类 --</option>
                  <option 
                    v-for="category in categories" 
                    :key="category.id" 
                    :value="category.id"
                  >
                    {{ category.name }}
                  </option>
                </select>
                <div class="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                  <i class="iconfont icon-xialajiantou text-amber-500"></i>
                </div>
              </div>
            </div>
            
            <!-- 标签选择 -->
            <div>
              <label class="block text-gray-700 mb-2 text-sm font-medium">
                标签
              </label>
              <div class="space-y-4">
                <!-- 标签搜索 -->
                <div>
                  <input 
                    v-model="tagSearch"
                    type="text" 
                    placeholder="搜索标签..."
                    @input="handleTagSearch"
                    class="w-full px-4 py-3 rounded-md border border-amber-200 bg-amber-50/50 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-transparent transition-all"
                  >
                </div>
                
                <!-- 标签列表 -->
                <div class="flex flex-wrap gap-2 max-h-40 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-amber-200">
                  <div 
                    v-for="tag in filteredTags" 
                    :key="tag.id"
                    class="px-3 py-2 rounded-full text-sm cursor-pointer transition-all hover:bg-amber-100/50 hover:text-amber-700 border border-amber-100"
                    :class="{ 'bg-amber-100 text-amber-800': form.tagIds.includes(tag.id) }"
                    @click="toggleTag(tag)"
                  >
                    {{ tag.name }}
                    <span v-if="form.tagIds.includes(tag.id)" class="ml-1">✓</span>
                  </div>
                </div>
                
                <!-- 已选标签 -->
                <div v-if="form.tagIds.length > 0" class="pt-2 border-t border-amber-100">
                  <div class="text-gray-500 text-sm mb-2">已选标签:</div>
                  <div class="flex flex-wrap gap-2">
                    <div 
                      v-for="tagId in form.tagIds" 
                      :key="tagId" 
                      class="inline-flex items-center bg-amber-100/30 text-amber-700 px-3 py-1 rounded-full text-sm"
                    >
                      {{ getTagName(tagId) || '未知标签' }}
                      <span 
                        class="ml-2 cursor-pointer hover:text-red-500 transition-colors" 
                        @click.stop="removeTag(tagId)"
                      >×</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- 表单操作按钮 -->
            <div class="flex justify-end gap-4 pt-4 border-t border-amber-100">
              <button 
                type="button"
                class="px-6 py-3 border border-amber-200 text-amber-700 rounded-md hover:bg-amber-50 transition-colors"
                @click="goBack"
              >
                取消
              </button>
              <button 
                type="submit"
                class="px-6 py-3 bg-amber-100 text-amber-800 rounded-md hover:bg-amber-200 transition-colors font-medium"
                :disabled="submitting"
              >
                <span v-if="submitting" class="w-4 h-4 border-2 border-amber-800 border-t-transparent rounded-full animate-spin mr-2"></span>
                {{ submitting ? '保存中...' : '保存更改' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
  
  <!-- 提示框 -->
  <div 
    v-if="toast.visible" 
    class="fixed top-50% left-1/2 transform -translate-x-1/2 -translate-y-1/2 px-6 py-3 rounded-lg text-white z-50 shadow-lg transition-opacity duration-300"
    :class="toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'"
  >
    {{ toast.message }}
  </div>
</template>

<script setup>
import { reactive } from 'vue'
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from '@/api'
import NavBar from '@/components/NavBar.vue'
import { ElMessage } from 'element-plus'
import { showToast } from '@/utils/toast'

const route = useRoute()
const router = useRouter()

const toast = reactive({
  visible: false,
  message: '',
  type: 'success' // or 'error'
})

// 表单数据
const form = ref({
  id: '',
  content: '',
  author: '',
  source: '',
  categoryId: '',
  tagIds: [],
    createdId: ''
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
        tagIds: quote.tags ? quote.tags.map(tag => tag.id) : [],
          createdId: quote.createdId
      }
      allSelectedTags.value = quote.tags || []
      
      // 确保标签数据完整性
      syncSelectedTags()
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
      // 构造请求参数，与后端TagQuery类对应
      const params = {
          tagName: searchText || undefined
      };

      const response = await axios.post('/tag/list', params);
    if (response.data.code === 200) {
      tags.value = response.data.data
      // 同步标签数据，确保已选标签信息完整
      syncSelectedTags()
    }
  } catch (error) {
    console.error('加载标签失败:', error)
  }
}

// 同步已选标签数据，确保所有已选标签都在allSelectedTags中
const syncSelectedTags = () => {
  if (!tags.value.length || !form.value.tagIds.length) return
  
  form.value.tagIds.forEach(tagId => {
    // 检查是否已有该标签信息
    const exists = allSelectedTags.value.some(tag => tag.id === tagId)
    if (!exists) {
      // 从标签列表中查找并添加
      const tag = tags.value.find(t => t.id === tagId)
      if (tag) {
        allSelectedTags.value.push(tag)
      }
    }
  })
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

// 标签操作 - 修改为接收整个标签对象而非仅ID
const toggleTag = (tag) => {
  if (!tag || !tag.id) {
    console.warn('无效的标签数据:', tag)
    return
  }
  
  const index = form.value.tagIds.indexOf(tag.id)
  if (index === -1) {
    // 添加标签
    form.value.tagIds.push(tag.id)
    if (!allSelectedTags.value.some(t => t.id === tag.id)) {
      allSelectedTags.value.push(tag)
    }
  } else {
    // 移除标签
    form.value.tagIds.splice(index, 1)
    allSelectedTags.value = allSelectedTags.value.filter(t => t.id !== tag.id)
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
    original: originalQuote.value.original || 0,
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
    original: originalQuote.value.original || 0,
    categoryId: form.value.categoryId || '',
    tags: allSelectedTags.value.filter(tag => form.value.tagIds.includes(tag.id)),
      createdId: form.value.createdId
  }
}

// 移除标签
const removeTag = (tagId) => {
  if (typeof tagId === 'undefined') return
  
  form.value.tagIds = form.value.tagIds.filter(id => id !== tagId)
  allSelectedTags.value = allSelectedTags.value.filter(tag => tag.id !== tagId)
}

// 获取标签名称 - 增加错误处理
const getTagName = (tagId) => {
  if (typeof tagId === 'undefined') {
    console.warn('tagId is undefined')
    return ''
  }
  
  // 先从已选标签中查找
  const tag = allSelectedTags.value.find(t => t.id === tagId)
  if (tag) return tag.name
  
  // 如果已选标签中没有，从所有标签中查找
  const allTag = tags.value.find(t => t.id === tagId)
  if (allTag) return allTag.name
  
  // 如果都找不到，返回空并记录警告
  console.warn(`Tag with id ${tagId} not found`)
  return ''
}

// 表单提交
const submitForm = async () => {
  if (!form.value.content.trim()) {
    showToast('内容不能为空')
    return
  }

  // 检查是否有选中的标签
  if (form.value.tagIds.length === 0) {
    showToast('请至少选择一个标签')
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
      showToast('提交更新成功，请耐心等待审核')
      setTimeout(() => {
        router.push('/quotes/manager')
      }, 1000)
    } else {
      showToast(response.data.message || '更新失败')
    }
  } catch (error) {
    showToast('请求失败，请稍后重试')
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

// 监听标签ID变化，确保数据同步
watch(() => form.value.tagIds, () => {
  syncSelectedTags()
})
</script>
    