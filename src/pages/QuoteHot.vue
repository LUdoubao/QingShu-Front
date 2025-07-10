<template>
  <div class="hot-content-page">
    <NavBar />
    
    <div class="container">
      <h1 class="page-title">热门文案排行榜</h1>
      
      <div class="filter-controls">
        <div class="filter-item">
          <label for="limit-select">显示数量：</label>
          <select id="limit-select" v-model="limit" @change="fetchHotContents">
            <option value="10">10条</option>
            <option value="20">20条</option>
            <option value="50">50条</option>
          </select>
        </div>
        
        <div class="filter-item">
          <button class="refresh-btn" @click="fetchHotContents">
            <svg viewBox="0 0 24 24">
              <path d="M17.65 6.35A8 8 0 106.3 17.7h.01a7.95 7.95 0 008.34 1.69 8 8 0 003.3-13z"/>
            </svg>
            刷新
          </button>
        </div>
      </div>
      
      <div v-if="loading" class="loading-container">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>
      
      <div v-else-if="error" class="error-container">
        <svg viewBox="0 0 24 24" class="error-icon">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
        </svg>
        <p>{{ error }}</p>
        <button class="retry-btn" @click="fetchHotContents">重试</button>
      </div>
      
      <div v-else-if="hotContents.length === 0" class="empty-container">
        <svg viewBox="0 0 24 24" class="empty-icon">
          <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-8 14H7v-2h4v2zm0-4H7v-2h4v2zm0-4H7V7h4v2zm6 8h-4V7h4v10z"/>
        </svg>
        <p>暂无热门文案</p>
      </div>
      
      <div v-else class="hot-content-list">
        <div v-for="(item, index) in hotContents" :key="item.id" class="hot-content-item">
          <div class="rank-info">
            <div class="rank-number" :class="{
              'rank-1': index === 0,
              'rank-2': index === 1,
              'rank-3': index === 2
            }">
              {{ index + 1 }}
            </div>
            <div class="rank-change" :class="{
              'up': item.rankChange > 0,
              'down': item.rankChange < 0,
              'new': item.rankChange === null
            }">
              <span v-if="item.rankChange > 0">↑ {{ item.rankChange }}</span>
              <span v-else-if="item.rankChange < 0">↓ {{ Math.abs(item.rankChange) }}</span>
              <span v-else>新上榜</span>
            </div>
          </div>
          
          <div class="content-info">
            <div class="content-header">
              <h3 class="content-title">
                <router-link :to="`/quotes/detail/${item.id}`">{{ item.content }}</router-link>
              </h3>
              <div class="like-count">
                <svg viewBox="0 0 24 24">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
                <span>{{ item.likeCount }}</span>
              </div>
            </div>
            
            <div class="content-meta">
              <span class="author" v-if="item.author">- {{ item.author }}</span>
              <span class="source" v-if="item.source">《{{ item.source }}》</span>
              <span class="category">{{ item.categoryName }}</span>
            </div>
            
            <div class="content-tags">
              <span v-for="tag in item.tags" :key="tag.id" class="tag">
                {{ tag.name }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from '@/api'
import NavBar from '@/components/NavBar.vue'

const limit = ref(10)
const hotContents = ref([])
const loading = ref(false)
const error = ref(null)

const fetchHotContents = async () => {
  try {
    loading.value = true
    error.value = null
    
    const response = await axios.get('/like/hot', {
      params: { limit: limit.value }
    })
    
    if (response.data.code === 200 && response.data.data) {
      // 获取原始数据
      const rawData = response.data.data[0]?.hotContents || []
      
      // 按照likeCount降序排序
      hotContents.value = rawData.sort((a, b) => {
        return b.likeCount - a.likeCount
      })
    } else {
      throw new Error(response.data.message || '获取数据失败')
    }
  } catch (err) {
    error.value = err.message || '加载热门排行榜失败'
    console.error('获取热门排行榜失败:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchHotContents()
})
</script>

<style scoped>
.hot-content-page {
  background-color: #f8f9fa;
  min-height: 100vh;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.page-title {
  font-size: 28px;
  color: #333;
  margin-bottom: 30px;
  text-align: center;
}

.filter-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 15px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.filter-item {
  display: flex;
  align-items: center;
}

label {
  margin-right: 10px;
  font-weight: 500;
}

select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.refresh-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: #1e80ff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.refresh-btn:hover {
  background: #1171ee;
}

.refresh-btn svg {
  width: 16px;
  height: 16px;
  fill: currentColor;
}

.loading-container,
.error-container,
.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f1f4f9;
  border-top-color: #1e80ff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 20px;
}

.error-icon,
.empty-icon {
  width: 60px;
  height: 60px;
  margin-bottom: 20px;
}

.error-icon {
  fill: #f53f3f;
}

.empty-icon {
  fill: #86909c;
}

.retry-btn {
  padding: 10px 20px;
  margin-top: 20px;
  background: #1e80ff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.hot-content-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.hot-content-item {
  display: flex;
  gap: 20px;
  padding: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  transition: transform 0.2s;
}

.hot-content-item:hover {
  transform: translateY(-3px);
}

.rank-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 60px;
}

.rank-number {
  font-size: 24px;
  font-weight: bold;
  color: #666;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}

.rank-1 {
  background: #ffd700;
  color: white;
}

.rank-2 {
  background: #c0c0c0;
  color: white;
}

.rank-3 {
  background: #cd7f32;
  color: white;
}

.rank-change {
  font-size: 12px;
  margin-top: 5px;
  padding: 2px 6px;
  border-radius: 4px;
}

.up {
  background: #e6ffed;
  color: #1a7f37;
}

.down {
  background: #ffebe9;
  color: #cf222e;
}

.new {
  background: #f1f4f9;
  color: #666;
}

.content-info {
  flex: 1;
}

.content-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.content-title {
  margin: 0;
  font-size: 18px;
}

.content-title a {
  color: #333;
  text-decoration: none;
}

.content-title a:hover {
  color: #1e80ff;
  text-decoration: underline;
}

.like-count {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #f53f3f;
  font-weight: bold;
}

.like-count svg {
  width: 18px;
  height: 18px;
  fill: currentColor;
}

.content-meta {
  display: flex;
  gap: 15px;
  font-size: 14px;
  color: #666;
  margin-bottom: 10px;
}

.author {
  font-style: italic;
}

.source {
  color: #1e80ff;
}

.category {
  background: #f1f4f9;
  padding: 2px 8px;
  border-radius: 4px;
}

.content-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  font-size: 12px;
  padding: 4px 10px;
  background: #f1f4f9;
  color: #1e80ff;
  border-radius: 4px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 768px) {
  .container {
    padding: 15px;
  }
  
  .hot-content-item {
    flex-direction: column;
    gap: 10px;
  }
  
  .rank-info {
    flex-direction: row;
    justify-content: space-between;
  }
  
  .content-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .content-meta {
    flex-wrap: wrap;
    gap: 8px;
  }
}
</style>