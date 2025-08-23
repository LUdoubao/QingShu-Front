<template>
  <NavBar />
  <div class="container bg-amber-50 mx-auto px-4 py-6 mt-16">
    <!-- 主内容区 -->
    <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <!-- 筛选侧边栏 -->
      <div class="lg:col-span-1">
          <div class="sticky top-24 space-y-6">
            <!-- 分类筛选 -->
            <div class="bg-white/90 backdrop-blur-sm rounded-lg shadow-sm p-5 border border-amber-100">
              <h3 class="text-amber-800 font-serif text-lg mb-4 flex items-center">
                <i class="iconfont icon-fenlei mr-2"></i>分类
              </h3>
              
              <div class="space-y-4">
                <!-- 分类搜索 -->
                <div>
                  <input 
                    v-model="categorySearch"
                    type="text" 
                    placeholder="搜索分类..."
                    @input="filterCategories"
                    class="w-full px-4 py-2 rounded-md border border-amber-200 bg-amber-50/50 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-transparent transition-all"
                  >
                </div>
                
                <!-- 分类列表 -->
                <div class="flex flex-wrap gap-2 max-h-60 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-amber-200">
                  <div 
                    v-for="category in filteredCategories" 
                    :key="category.id"
                    class="px-3 py-1.5 rounded-full text-sm cursor-pointer transition-all hover:bg-amber-100/50 hover:text-amber-700 border border-amber-100"
                    :class="{ 'bg-amber-100 text-amber-800': selectedCategoryId === category.id }"
                    @click="toggleCategory(category.id)"
                  >
                    {{ category.name }}
                    <span v-if="selectedCategoryId === category.id" class="ml-1">✓</span>
                  </div>
                </div>
                
                <!-- 已选分类 -->
                <div v-if="selectedCategoryId" class="pt-2 border-t border-amber-100">
                  <div class="text-gray-500 text-sm">已选分类:</div>
                  <div class="mt-1 inline-flex items-center bg-amber-100/30 text-amber-700 px-3 py-1 rounded-full text-sm">
                    {{ getCategoryName(selectedCategoryId) }}
                    <span 
                      class="ml-2 cursor-pointer hover:text-red-500 transition-colors" 
                      @click.stop="removeCategory"
                    >×</span>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- 标签筛选 -->
            <div class="bg-white/90 backdrop-blur-sm rounded-lg shadow-sm p-5 border border-amber-100">
              <h3 class="text-amber-800 font-serif text-lg mb-4 flex items-center">
                <i class="iconfont icon-biaoqian mr-2"></i>标签
              </h3>
              
              <div class="space-y-4">
                <!-- 标签搜索 -->
                <div>
                  <input 
                    v-model="tagSearch"
                    type="text" 
                    placeholder="搜索标签..."
                    @input="filterTags"
                    class="w-full px-4 py-2 rounded-md border border-amber-200 bg-amber-50/50 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-transparent transition-all"
                  >
                </div>
                
                <!-- 标签列表 -->
                <div class="flex flex-wrap gap-2 max-h-60 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-amber-200">
                  <div 
                    v-for="tag in filteredTags" 
                    :key="tag.id"
                    class="px-3 py-1.5 rounded-full text-sm cursor-pointer transition-all hover:bg-amber-100/50 hover:text-amber-700 border border-amber-100"
                    :class="{ 'bg-amber-100 text-amber-800': selectedTags.has(tag.id) }"
                    @click="toggleTag(tag.id)"
                  >
                    {{ tag.name }}
                    <span v-if="selectedTags.has(tag.id)" class="ml-1">✓</span>
                  </div>
                </div>
                
                <!-- 已选标签 -->
                <div v-if="selectedTags.size > 0" class="pt-2 border-t border-amber-100">
                  <div class="text-gray-500 text-sm mb-2">已选标签:</div>
                  <div class="flex flex-wrap gap-2">
                    <div 
                      v-for="tagId in selectedTags" 
                      :key="tagId" 
                      class="inline-flex items-center bg-amber-100/30 text-amber-700 px-3 py-1 rounded-full text-sm"
                    >
                      {{ getTagName(tagId) }}
                      <span 
                        class="ml-2 cursor-pointer hover:text-red-500 transition-colors" 
                        @click.stop="removeTag(tagId)"
                      >×</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
      </div>
      
      <!-- 引文列表 -->
      <div class="lg:col-span-2">
        <!-- 加载状态 -->
        <div v-if="loading" class="flex flex-col items-center justify-center py-20">
          <div class="w-12 h-12 border-4 border-amber-200 border-t-amber-600 rounded-full animate-spin mb-4"></div>
          <p class="text-gray-500">加载中，请稍候...</p>
        </div>
        
        <!-- 空状态 -->
        <div v-else-if="quotes.length === 0" class="flex flex-col items-center justify-center py-20 text-center">
          <i class="iconfont icon-kongshuju text-6xl text-amber-200 mb-4"></i>
          <h3 class="text-gray-700 text-xl mb-2">未找到匹配的引文</h3>
          <p class="text-gray-500 mb-6">请尝试其他分类或标签筛选条件</p>
          <button 
            class="bg-amber-100 hover:bg-amber-200 text-amber-700 px-4 py-2 rounded-lg transition-all"
            @click="resetFilters"
          >
            重置筛选条件
          </button>
        </div>
        
        <!-- 引文列表 -->
        <div v-else class="space-y-6">
          <div 
            v-for="quote in quotes" 
            :key="quote.id" 
            class="bg-white/90  backdrop-blur-sm rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
          >
            <div class="p-6">
              <!-- 创建者信息 -->
              <div class="flex items-center justify-between mb-4">
                <div class="flex items-center gap-3" @click.stop="navigateToUserProfile(quote.createdId)"
                >
                  <img 
                    :src="quote.userInfo.avatarUrl || '/images/default-avatar.jpg'" 
                    :alt="quote.userInfo.nickname" 
                    class="w-10 h-10 rounded-full object-cover border border-amber-100"
                  >
                  <div>
                    <span class="text-gray-800 font-medium">{{ quote.userInfo.nickname || '未知用户' }}</span>
                    <div v-if="quote.original == 1" class="inline-flex items-center ml-2">
                      <span class="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full">原创</span>
                    </div>
                  </div>
                </div>
                
                <!-- 关注按钮 -->
                <button 
                  v-if="store.state.user && store.state.user.id !== quote.createdId"
                  class="text-sm px-3 py-1.5 rounded-full transition-all text-white font-medium"
                  :class="quote.follow 
                    ? 'bg-gray-400 hover:bg-gray-500' 
                    : 'bg-amber-500 hover:bg-amber-600'"
                  @click.stop="toggleFollow(quote)"
                  :disabled="followLoading[quote.createdId]"
                >
                  <span v-if="followLoading[quote.createdId]">
                    <i class="iconfont icon-jiazai animate-spin mr-1"></i>
                  </span>
                  <span v-else>{{ quote.follow ? '已关注' : '关注' }}</span>
                </button>
              </div>

              <!-- 分类和时间 -->
              <div class="flex justify-between items-center mb-4">
                <div 
                  v-if="quote.category" 
                  class="bg-amber-100/50 text-amber-800 px-3 py-1 rounded-full text-xs font-medium"
                  @click.stop
                >
                  {{ quote.category }}
                </div>
                <div class="text-gray-500 text-sm">
                  {{ formatDateTime(quote.createdTime) }}
                </div>
              </div>
              
              <!-- 引文内容 -->
              <div class="text-gray-800 text-lg md:text-xl italic mb-4 leading-relaxed font-serif whitespace-pre-wrap"
              @click="viewQuoteDetail(quote.id)"
              >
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
                  @click.stop
                >
                  {{ tag.name }}
                </span>
              </div>
              
              <!-- 操作按钮 -->
              <div class="flex justify-between items-center pt-4 border-t border-amber-100">
                <div class="flex gap-4">
                  <!-- 点赞按钮 -->
                  <button 
                    class="flex items-center gap-2 text-gray-500 hover:text-red-500 transition-colors"
                    :class="{ 'text-red-500': quote.isLiked }"
                    @click.stop="toggleLike(quote)"
                  >
                    <i v-if="!quote.isLiked" class="iconfont icon-icon"></i>
                    <i v-else class="iconfont icon-icon"></i>
                    <span>{{ quote.likeCount || 0 }}</span>
                  </button>
                  
                  <!-- 收藏按钮 -->
                  <button 
                    class="flex items-center gap-2 text-gray-500 hover:text-amber-600 transition-colors"
                    :class="[quote.isFavorited ? 'text-amber-600' : '', folderLoading ? 'opacity-70' : '']" 
                    @click.stop.prevent="handleFavoriteClick(quote)"
                    title="收藏"
                  >
                    <i v-if="!quote.isFavorited" class="iconfont icon-shoucang"></i>
                    <i v-else class="iconfont icon-shoucang1 text-amber-600 transition-colors"></i>
                    <span v-if="!folderLoading">{{ quote.favoriteCount || 0 }}</span>
                    <i v-else class="iconfont icon-jiazai animate-spin"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 分页 -->
          <div class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
            <div class="text-gray-500 text-sm">
              共 {{ totalQuotes }} 条记录，第 {{ pageNo }} / {{ totalPages }} 页
            </div>
            <div class="flex gap-2">
              <button 
                :disabled="pageNo <= 1" 
                class="flex items-center gap-2 px-4 py-2 rounded-lg border border-amber-200 text-amber-700 hover:bg-amber-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                @click="changePage(pageNo - 1)"
              >
                <i class="iconfont icon-shangyiyeqianyiye"></i>
                上一页
              </button>
              <button 
                :disabled="pageNo >= totalPages" 
                class="flex items-center gap-2 px-4 py-2 rounded-lg border border-amber-200 text-amber-700 hover:bg-amber-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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
  <!-- 收藏面板 -->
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
  <!--提示窗口-->
  <Tips />
</template>

<script setup>
import NavBar from '@/components/NavBar.vue'
import MobileBottomNav from '@/components/MobileBottomNav.vue'
import FavoritePanel from '@/components/FavoritePanel.vue'
import Tips from '@/components/Tips.vue'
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
const followLoading = ref({}) // 跟踪关注操作的加载状态


// 新增：导航到用户个人主页方法
const navigateToUserProfile = async (userId) => {
  try {
    // 检查用户是否登录
    if (!store.state.user) {
      showToast('请先登录查看个人主页')
      return router.push('/login')
    }
    
    // 检查目标用户是否存在
    if (!userId) {
      showToast('用户信息不存在')
      return
    }
    
    // 检查权限（示例：假设某些用户信息需要关注后才能查看）
    const hasPermission = await checkUserProfilePermission(userId)
    
    if (hasPermission) {
      // 有权限，导航到个人主页
      router.push(`/user/profile/${userId}`)
    } else {
      // 无权限，提示关注
      showToast('请先关注该用户以查看其主页')
    }
  } catch (error) {
    console.error('导航到个人主页失败:', error)
    showToast('无法访问该用户主页')
  }
}
// 新增：检查访问个人主页的权限
const checkUserProfilePermission = async (targetUserId) => {
  try {
    // 如果是访问自己的主页，直接通过
    if (store.state.user.id === targetUserId) {
      return true
    }
    
    // 调用API检查权限或关注状态
    const response = await axios.get('/user/profile/permission', {
      params: {
        targetUserId: targetUserId
      }
    })
    
    return response.data.code === 200 && response.data.data.hasPermission
  } catch (error) {
    console.error('检查个人主页权限失败:', error)
    return false
  }
}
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
// 关注/取消关注用户
const toggleFollow = async (quote) => {
  if (!store.state.user) {
    showToast('请先登录')
    return router.push('/login')
  }
  
  // 保存当前ID用于后续操作
  const targetUserId = quote.createdId;
  
  // 设置加载状态
  followLoading.value = {
    ...followLoading.value,
    [targetUserId]: true
  }
  
  try {
    // 保存当前状态用于回滚
    const wasFollowing = quote.follow
    
    // 立即更新UI（乐观更新）
    quote.follow = !wasFollowing
    
    // 更新列表中所有相同创建者的关注状态
    quotes.value.forEach(item => {
      if (item.createdId === targetUserId) {
        item.follow = !wasFollowing
      }
    })
    
    // 执行API请求
    let response;
    if (wasFollowing) {
      // 取消关注
      response = await axios.post(`/user/relations/unfollow?targetUserId=${Number(targetUserId)}`)
    } else {
      // 关注
      response = await axios.post(`/user/relations/follow?targetUserId=${Number(targetUserId)}`)
    }
    
    // 检查响应状态
    if (response.data.code !== 200) {
      // 请求失败，回滚UI状态
      quote.follow = wasFollowing
      quotes.value.forEach(item => {
        if (item.createdId === targetUserId) {
          item.follow = wasFollowing
        }
      })
      showToast(response.data.message || '操作失败')
    } else {
      // 请求成功，显示提示
      showToast(quote.follow ? '关注成功' : '已取消关注')
    }
  } catch (error) {
    console.error('关注操作失败:', error)
    // 出错时回滚UI状态
    quote.follow = !quote.follow
    quotes.value.forEach(item => {
      if (item.createdId === targetUserId) {
        item.follow = !item.follow
      }
    })
    showToast(error.response?.data?.message || '操作失败，请重试')
  } finally {
    // 清除加载状态
    followLoading.value = {
      ...followLoading.value,
      [targetUserId]: false
    }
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
onMounted(() => {
  // 确保DOM渲染完成后处理滚动
  nextTick(() => {
    // 强制设置容器高度
    const container = document.querySelector('.quotes-container');
    if (container) {
      container.style.height = 'auto';
      container.style.minHeight = '100vh';
    }
    
    // 重置可能被锁定的滚动
    document.body.style.overflow = 'auto';
    window.scrollTo(0, 0); // 重置滚动位置
    
    // 触发重绘
    container?.offsetHeight; // 读取高度触发重绘
  });
});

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
.quotes-container {
  /* 确保容器可以正常滚动 */
  overflow: visible;
}

/* 检查是否有全局样式导致滚动问题并覆盖 */
:deep(body), :deep(html) {
  overflow: auto !important;
  height: auto !important;
}

/* 增强可点击元素的视觉反馈 */
.cursor-pointer {
  cursor: pointer;
}

/* 为用户信息添加悬停效果 */
:deep(.user-info-hover:hover) {
  color: #d97706; /* 琥珀色，与主题一致 */
  transition: color 0.2s ease;
}
</style>
