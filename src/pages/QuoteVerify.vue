<template>
  <NavBar />
  <div class="page-container">
    <div class="quote-verify-header">
      <h2>引文审核</h2>
      <p>管理员专属 - 审核用户提交的引文</p>
    </div>

    <div class="quote-list-container">
      <div class="quote-list">
        <div v-if="loading" class="loading-container">
          <div class="loading-spinner"></div>
          <p>加载中，请稍候...</p>
        </div>
        
        <div v-else-if="quotes.length === 0" class="empty-container">
          <svg viewBox="0 0 24 24" class="empty-icon">
            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-8 14H7v-2h4v2zm0-4H7v-2h4v2zm0-4H7V7h4v2zm6 8h-4V7h4v10z"/>
          </svg>
          <h3>暂无待审核引文</h3>
          <p>当前没有需要审核的引文内容</p>
        </div>
        
        <div v-else>
          <div v-for="quote in quotes" :key="quote.id" class="quote-card">
            <div class="quote-header">
              <div class="category-pill" v-if="quote.categoryName">
                {{ quote.categoryName }}
              </div>
              <div class="created-time">
                {{ formatDate(quote.createdTime) }}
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
              >
                {{ tag.name }}
              </span>
            </div>
            
            <div class="verify-actions">
              <button 
                class="btn-reject"
                @click="handleVerify(quote.id, 'reject')"
                :disabled="isProcessing"
              >
                <span v-if="isProcessing && processingId === quote.id && action === 'reject'" class="loading-spinner"></span>
                拒绝
              </button>
              <button 
                class="btn-approve"
                @click="handleVerify(quote.id, 'approve')"
                :disabled="isProcessing"
              >
                <span v-if="isProcessing && processingId === quote.id && action === 'approve'" class="loading-spinner"></span>
                通过
              </button>
            </div>
          </div>
          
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
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import axios from '@/api'
import NavBar from '@/components/NavBar.vue'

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

<style scoped>
.page-container {
  padding-top: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

.quote-verify-header {
  text-align: center;
  margin-bottom: 32px;
  padding: 0 24px;
}

.quote-verify-header h2 {
  font-size: 24px;
  font-weight: 600;
  color: #1d2129;
  margin-bottom: 8px;
}

.quote-verify-header p {
  color: #86909c;
  font-size: 14px;
}

.quote-list-container {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 24px;
}

/* 引文卡片样式 */
.quote-card {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  border: 1px solid #f1f4f9;
  transition: transform 0.3s, box-shadow 0.3s;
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
  transition: all 0.2s;
}

/* 审核操作按钮 */
.verify-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #f7f8fa;
}

.btn-approve,
.btn-reject {
  padding: 8px 24px;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-approve {
  background: #1e80ff;
  color: white;
  border: none;
}

.btn-approve:hover:not(:disabled) {
  background: #1171ee;
}

.btn-reject {
  background: #fff;
  color: #f53f3f;
  border: 1px solid #f53f3f;
}

.btn-reject:hover:not(:disabled) {
  background: #fff6f6;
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

/* 加载状态 */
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

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .quote-list-container {
    padding: 0 16px;
  }
  
  .verify-actions {
    flex-direction: column;
  }
  
  .btn-approve,
  .btn-reject {
    width: 100%;
  }
  
  .pagination {
    flex-direction: column;
    gap: 10px;
  }
  
  .quote-header {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }
}
</style>