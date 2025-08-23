<template>
  <div class="hot-content-page bg-gray-50 min-h-screen mt-16">
    <NavBar />
    
    <div class="container bg-amber-50 max-w-6xl mx-auto px-4 py-8">
      <h1 class="page-title text-3xl font-bold text-gray-800 mb-8 text-center">热门文案排行榜</h1>
      
      <div class="filter-controls bg-white rounded-xl shadow-sm border border-amber-100 p-4 mb-6">
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div class="filter-item flex items-center">
            <label for="limit-select" class="text-gray-700 mr-3">显示数量：</label>
            <select 
              id="limit-select" 
              v-model="limit" 
              @change="fetchHotContents"
              class="border border-amber-200 rounded-md px-3 py-2 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-transparent"
            >
              <option value="10">10条</option>
              <option value="20">20条</option>
              <option value="50">50条</option>
            </select>
          </div>
          
          <div class="filter-item">
            <button 
              class="refresh-btn flex items-center gap-2 px-4 py-2 bg-amber-100 text-amber-800 rounded-md hover:bg-amber-200 transition-colors"
              @click="fetchHotContents"
            >
              <i class="iconfont icon-shuaxin"></i>
              刷新
            </button>
          </div>
        </div>
      </div>
      
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container bg-white rounded-xl shadow-sm border border-amber-100 p-10 flex flex-col items-center justify-center">
        <div class="w-10 h-10 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin mb-4"></div>
        <p class="text-gray-500">加载中...</p>
      </div>
      
      <!-- 错误状态 -->
      <div v-else-if="error" class="error-container bg-white rounded-xl shadow-sm border border-amber-100 p-10 flex flex-col items-center justify-center text-center">
        <i class="iconfont icon-cuowutishi text-5xl text-red-400 mb-4"></i>
        <p class="text-gray-600 mb-6">{{ error }}</p>
        <button 
          class="retry-btn px-4 py-2 bg-amber-100 text-amber-800 rounded-md hover:bg-amber-200 transition-colors"
          @click="fetchHotContents"
        >
          重试
        </button>
      </div>
      
      <!-- 空状态 -->
      <div v-else-if="hotContents.length === 0" class="empty-container bg-white rounded-xl shadow-sm border border-amber-100 p-10 flex flex-col items-center justify-center">
        <i class="iconfont icon-kongshuju text-5xl text-amber-200 mb-4"></i>
        <p class="text-gray-500">暂无热门文案</p>
      </div>
      
      <!-- 热门文案列表 -->
      <div v-else class="hot-content-list space-y-4">
        <div 
          v-for="(item, index) in hotContents" 
          :key="item.id" 
          class="hot-content-item bg-white rounded-xl shadow-sm border border-amber-100 p-5 hover:shadow-md transition-shadow"
        >
          <div class="flex flex-col sm:flex-row gap-4">
            <!-- 排名信息 -->
            <div class="rank-info flex flex-col items-center sm:items-start min-w-[60px]">
              <div 
                class="rank-number w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg mb-2"
                :class="{
                  'bg-amber-500': index === 0,
                  'bg-gray-400': index === 1,
                  'bg-amber-700': index === 2,
                  'bg-gray-300 text-gray-700': index >= 3
                }"
              >
                {{ index + 1 }}
              </div>
              
              <div 
                class="rank-change text-xs px-2 py-1 rounded-full"
                :class="{
                  'bg-green-50 text-green-700': item.rankChange > 0,
                  'bg-red-50 text-red-700': item.rankChange < 0,
                  'bg-gray-50 text-gray-600': item.rankChange === null
                }"
              >
                <span v-if="item.rankChange > 0">↑ {{ item.rankChange }}</span>
                <span v-else-if="item.rankChange < 0">↓ {{ Math.abs(item.rankChange) }}</span>
                <span v-else>新上榜</span>
              </div>
            </div>
            
            <!-- 内容信息 -->
            <div class="content-info flex-1">
              <div class="content-header flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-3">
                <h3 class="content-title text-lg font-medium text-gray-800">
                  <router-link 
                    :to="`/quotes/${item.id}`"
                    class="hover:text-amber-600 transition-colors"
                  >
                    {{ item.content }}
                  </router-link>
                </h3>
                <div class="like-count flex items-center gap-1.5 text-red-500 font-medium">
                  <i class="iconfont icon-dianzanshu"></i>
                  <span>{{ item.likeCount }}</span>
                </div>
              </div>
              
              <div class="content-meta flex flex-wrap gap-x-4 gap-y-2 text-sm text-gray-600 mb-4">
                <span class="author italic" v-if="item.author">- {{ item.author }}</span>
                <span class="source text-amber-600" v-if="item.source">《{{ item.source }}》</span>
                <span class="category bg-amber-50 px-2.5 py-0.5 rounded-md text-amber-700">{{ item.categoryName }}</span>
              </div>
              
              <div class="content-tags flex flex-wrap gap-2">
                <span 
                  v-for="tag in item.tags" 
                  :key="tag.id" 
                  class="tag text-xs px-3 py-1 bg-amber-50 text-amber-700 rounded-full hover:bg-amber-100 transition-colors cursor-pointer"
                >
                  {{ tag.name }}
                </span>
              </div>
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
import { ref, onMounted } from 'vue'
import axios from '@/api'
import NavBar from '@/components/NavBar.vue'
import MobileBottomNav from '@/components/MobileBottomNav.vue'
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
    console.log(err.message)
    error.value = '加载热门排行榜失败'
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
/* 仅保留必要的动画和图标样式，其他均使用Tailwind */
.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>
