<template>
  <NavBar />
  <div class="min-h-screen bg-amber-50 py-8 px-4 md:px-6 lg:px-8 mt-16">
    <div class="max-w-7xl mx-auto">
      <!-- 页面标题 -->
      <div class="mb-8 text-center">
        <div class="flex items-center justify-center mb-2">
          <div class="h-px bg-amber-200 flex-grow max-w-xs"></div>
          <h2 class="text-amber-800 font-serif text-2xl md:text-3xl mx-4">引文审核</h2>
          <div class="h-px bg-amber-200 flex-grow max-w-xs"></div>
        </div>
        <p class="text-amber-600/80 text-sm md:text-base italic">管理员专属 - 审核用户提交的引文</p>
      </div>
      
      <!-- 引文列表 -->
      <div class="space-y-6">
        <!-- 加载状态 -->
        <div v-if="loading" class="flex flex-col items-center justify-center py-20 bg-white/90 backdrop-blur-sm rounded-lg shadow-sm border border-amber-100">
          <div class="w-12 h-12 border-4 border-amber-200 border-t-amber-600 rounded-full animate-spin mb-4"></div>
          <p class="text-gray-500">加载中，请稍候...</p>
        </div>
        
        <!-- 空状态 -->
        <div v-else-if="quotes.length === 0" class="flex flex-col items-center justify-center py-20 bg-white/90 backdrop-blur-sm rounded-lg shadow-sm border border-amber-100 text-center">
          <i class="iconfont icon-kongshuju text-6xl text-amber-200 mb-4"></i>
          <h3 class="text-gray-700 text-xl mb-2">暂无待审核引文</h3>
          <p class="text-gray-500">当前没有需要审核的引文内容</p>
        </div>
        
        <!-- 引文列表 -->
        <div v-else class="space-y-6">
          <div 
            v-for="quote in quotes" 
            :key="quote.id" 
            class="bg-white/90 backdrop-blur-sm rounded-lg shadow-sm overflow-hidden border border-amber-100 transition-all duration-300 hover:shadow-md transform hover:-translate-y-1"
          >
            <div class="p-6">
              <!-- 分类和时间 -->
              <div class="flex justify-between items-center mb-4">
                <div 
                  v-if="quote.categoryName" 
                  class="bg-amber-100/50 text-amber-800 px-3 py-1 rounded-full text-xs font-medium"
                >
                  {{ quote.categoryName }}
                </div>
                <div class="text-gray-500 text-sm">
                  {{ formatDate(quote.createdTime) }}
                </div>
              </div>
              
              <!-- 引文内容 -->
              <div class="text-gray-800 text-lg md:text-xl italic mb-4 leading-relaxed font-serif whitespace-pre-wrap">
                {{ quote.content }}
              </div>
              
              <!-- 作者和来源 -->
              <div class="text-blue-700 mb-6 font-medium">
                - {{ quote.author || '佚名' }}
                <span v-if="quote.source" class="text-pink-600 italic ml-2">《{{ quote.source }}》</span>
              </div>
              
              <!-- 标签 -->
              <div class="flex flex-wrap gap-2 mb-6">
                <span 
                  v-for="tag in quote.tags" 
                  :key="tag.id" 
                  class="bg-amber-100/50 text-amber-800 px-3 py-1 rounded-full text-xs"
                >
                  {{ tag.name }}
                </span>
              </div>
              
              <!-- 审核操作按钮 -->
              <div class="flex justify-end pt-4 border-t border-amber-100 gap-3">
                <button 
                  class="px-4 py-2 border border-red-200 text-red-700 rounded-md hover:bg-red-50 transition-colors text-sm"
                  @click="handleVerify(quote.id, 'reject')"
                  :disabled="isProcessing"
                >
                  <span v-if="isProcessing && processingId === quote.id && action === 'reject'" class="w-3 h-3 border-2 border-red-700 border-t-transparent rounded-full animate-spin mr-1"></span>
                  拒绝
                </button>
                
                <button 
                  class="px-4 py-2 border border-green-200 bg-green-50 text-green-700 rounded-md hover:bg-green-100 transition-colors text-sm"
                  @click="handleVerify(quote.id, 'approve')"
                  :disabled="isProcessing"
                >
                  <span v-if="isProcessing && processingId === quote.id && action === 'approve'" class="w-3 h-3 border-2 border-green-700 border-t-transparent rounded-full animate-spin mr-1"></span>
                  通过
                </button>
              </div>
            </div>
          </div>
          
          <!-- 分页 -->
          <div class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 bg-white/90 backdrop-blur-sm rounded-lg shadow-sm p-4 border border-amber-100">
            <div class="text-gray-500 text-sm">
              共 {{ totalQuotes }} 条记录，第 {{ pageNo }} / {{ totalPages }} 页
            </div>
            <div class="flex gap-2">
              <button 
                :disabled="pageNo <= 1" 
                class="flex items-center gap-2 px-4 py-2 rounded-md border border-amber-200 text-amber-700 hover:bg-amber-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                @click="changePage(pageNo - 1)"
              >
                <i class="iconfont icon-shangyiyeqianyiye"></i>
                上一页
              </button>
              <button 
                :disabled="pageNo >= totalPages" 
                class="flex items-center gap-2 px-4 py-2 rounded-md border border-amber-200 text-amber-700 hover:bg-amber-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                @click="changePage(pageNo + 1)"
              >
                下一页
                <i class="iconfont icon-xiayiyehouyiye"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- 移动端底部导航 -->
  <MobileBottomNav />
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import axios from '@/api'
import NavBar from '@/components/NavBar.vue'
import MobileBottomNav from '@/components/MobileBottomNav.vue'
// 状态数据
const quotes = ref([])
const loading = ref(true)
const pageNo = ref(1)
const pageSize = ref(10)
const totalQuotes = ref(0)
const isProcessing = ref(false)
const processingId = ref(null)
const action = ref('')

// 初始化加载
onMounted(() => {
  fetchVerifyQuotes()
})

// 获取待审核引文
const fetchVerifyQuotes = async () => {
  loading.value = true
  try {
    const response = await axios.post('/quote/verify/list', {
      page: pageNo.value,
      size: pageSize.value
    })
    
    if (response.data.code === 200) {
      quotes.value = response.data.data.records
      totalQuotes.value = response.data.data.total
    }
  } catch (error) {
    console.error('加载审核列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 处理审核
const handleVerify = async (quoteId, verifyAction) => {
  if (isProcessing.value) return
  
  isProcessing.value = true
  processingId.value = quoteId
  action.value = verifyAction
  
  try {
    const currentQuote = quotes.value.find(q => q.id === quoteId)
    const tagIds = currentQuote?.tags?.map(tag => tag.id) || []
    const createdId = currentQuote.createdId
    const content = currentQuote.content

    const response = await axios.post('/quote/verify', {
      id: quoteId,
      status: verifyAction === 'approve' ? 1 : 0, // 1通过 0拒绝
      tagIds: tagIds, // 添加标签ID集合
      createdId: createdId, // 创建人
      content: content//内容
    })
    
    if (response.data.code === 200) {
      // 审核成功后从列表中移除
      quotes.value = quotes.value.filter(q => q.id !== quoteId)
      totalQuotes.value -= 1
    }
  } catch (error) {
    console.error('审核操作失败:', error)
  } finally {
    isProcessing.value = false
    processingId.value = null
    action.value = ''
  }
}

// 分页
const changePage = (newPage) => {
  pageNo.value = newPage
  fetchVerifyQuotes()
}

// 工具函数
const formatDate = (dateString) => {
  const options = { year: 'numeric', month: 'short', day: 'numeric' }
  return new Date(dateString).toLocaleDateString('zh-CN', options)
}

const totalPages = computed(() => {
  return Math.ceil(totalQuotes.value / pageSize.value)
})
</script>
    