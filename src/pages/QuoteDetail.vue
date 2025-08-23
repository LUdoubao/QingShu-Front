<template>
  <div>
    <NavBar />
    <div class="max-w-4xl bg-amber-50 mx-auto px-4 sm:px-6 lg:px-8 py-8 mt-16">
      <!-- 返回按钮 -->
      <div class="mb-6">
        <button 
          class="flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-800 rounded-md hover:bg-amber-100 transition-colors"
          @click="goBack"
        >
          <i class="iconfont icon-fanhui"></i>
          返回引文列表
        </button>
      </div>
      
      <!-- 引文详情卡片 -->
      <div class="bg-white rounded-xl shadow-sm border border-amber-100 overflow-hidden mb-6" v-if="quote">
        <div class="p-6 sm:p-8">
          <!-- 分类和时间 -->
          <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-3">
            <span class="bg-amber-50 text-amber-700 px-4 py-1.5 rounded-full text-sm font-medium">
              {{ quote.categoryName }}
            </span>
            <span class="text-gray-500 text-sm">
              {{ formatDateTime(quote.createdTime) }}
            </span>
          </div>
          
          <!-- 引文内容 -->
          <div class="text-xl sm:text-2xl font-serif text-gray-800 italic text-center py-4 px-4 mb-6 border-y border-amber-50 whitespace-pre-wrap">
            {{ quote.content }}
          </div>
          
          <!-- 作者和来源 -->
          <div class="text-right text-gray-600 mb-6">
            <span class="block text-lg">- {{ quote.author || '佚名' }}</span>
            <span v-if="quote.source" class="text-gray-500 text-sm italic">《{{ quote.source }}》</span>
          </div>
          
          <!-- 标签 -->
          <div class="flex flex-wrap gap-2 mb-8">
            <span 
              v-for="tag in quote.tags" 
              :key="tag.id" 
              class="px-3 py-1.5 bg-amber-50 text-amber-700 rounded-full text-sm cursor-pointer hover:bg-amber-100 transition-colors"
              @click="showRelatedByTag(tag.id)"
            >
              {{ tag.name }}
            </span>
          </div>
          
          <!-- 操作按钮 -->
          <div class="flex justify-center gap-6 pt-4 border-t border-amber-50">
            <!-- 点赞按钮 -->
            <button 
              class="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-amber-50 transition-colors"
              :class="{ 'text-red-500': quote.isLiked }"
              @click.stop="toggleLike"
            >
              <i v-if="!quote.isLiked" class="iconfont icon-icon"></i>
              <i v-else class="iconfont icon-icon fill-red"></i>
              <span>{{ quote.likeCount || 0 }}</span>
            </button>
            
            <!-- 收藏按钮 -->
            <button 
              class="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-amber-50 transition-colors"
              :class="{ 'text-amber-500': quote.isFavorited }"
              @click.stop.prevent="handleFavoriteClick"
              title="收藏"
            >
              <i v-if="!quote.isFavorited" class="iconfont icon-shoucang"></i>
              <i v-else class="iconfont icon-shoucang1"></i>
              <span v-if="!folderLoading">{{ quote.favoriteCount || 0 }}</span>
              <i v-else class="iconfont icon-jiazai animate-spin"></i>
            </button>
            
            <!-- 浏览量组件 -->
            <div class="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-amber-50 transition-colors cursor-pointer">
              <ViewCount 
                :contentId="quote.id" 
                :fromList="false" 
                :author="isAuthor" 
              />
            </div>
            
            <!-- 评论按钮 -->
            <div class="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-amber-50 transition-colors cursor-pointer" @click="switchToComments">
              <i class="iconfont icon-pinglun"></i>
              <span>{{ totalCommentCount || 0 }}</span>
            </div>
            
            <!-- 分享按钮 -->
            <button 
              class="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-amber-50 transition-colors"
              @click.stop="showShareModal = true"
              title="分享"
            >
              <i class="iconfont icon-a-xianxingfenxiang"></i>
            </button>
          </div>
        </div>
      </div>
      
      <!-- 引文拓展区域 -->
      <div class="bg-white rounded-xl shadow-sm border border-amber-100 overflow-hidden">
        <!-- 拓展区域标题和标签页 -->
        <div class="p-6 border-b border-amber-50">
          <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h3 class="text-lg font-medium text-amber-800 flex items-center">
              <div class="w-1 h-5 bg-amber-500 rounded-full mr-2"></div>
              引文拓展
            </h3>
            <div class="flex flex-wrap gap-2">
              <button 
                v-for="tab in extensionTabs" 
                :key="tab.id"
                class="px-4 py-2 text-sm rounded-md transition-colors"
                :class="{ 
                  'bg-amber-100 text-amber-800': activeTab === tab.id,
                  'bg-amber-50 text-amber-700 hover:bg-amber-100': activeTab !== tab.id
                }"
                @click="changeTab(tab.id)"
              >
                {{ tab.name }}
              </button>
            </div>
          </div>
        </div>
        
        <!-- 空状态 -->
        <div v-if="extensions.length === 0 && aiError" class="py-16 flex flex-col items-center justify-center text-gray-500">
          <i class="iconfont icon-kongshuju text-4xl mb-4 text-amber-200"></i>
          <p class="mb-1">暂无拓展内容</p>
          <p class="text-sm text-gray-400">相关内容将在此处展示</p>
        </div>
        
        <!-- 内容区域 -->
        <div v-else class="p-6">
          <!-- 相关内容区域 -->
          <div v-show="activeTab === 'related'" class="space-y-4">
            <!-- 相关内容将在这里显示 -->
            <div class="py-16 flex flex-col items-center justify-center text-gray-500" v-if="relatedQuotes.length === 0">
              <i class="iconfont icon-kongshuju text-4xl mb-4 text-amber-200"></i>
              <p>暂无相关内容</p>
            </div>
          </div>
          
          <!-- 背景信息区域 -->
          <div v-show="activeTab === 'context'" class="space-y-4">
            <div class="py-16 flex flex-col items-center justify-center text-gray-500">
              <i class="iconfont icon-kongshuju text-4xl mb-4 text-amber-200"></i>
              <p>暂无背景信息</p>
            </div>
          </div>
          
          <!-- 评论区域 -->
          <div v-show="activeTab === 'comments'" class="space-y-6">
            <!-- 评论输入框 -->
            <div class="bg-amber-50 p-4 rounded-lg">
              <textarea 
                v-model="newComment" 
                placeholder="发表你的评论..." 
                rows="3"
                maxlength="500"
                class="w-full bg-white border border-amber-100 rounded-md px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-transparent resize-none"
              ></textarea>
              <div class="flex justify-between items-center mt-3">
                <span class="text-xs text-gray-500">{{ newComment.length }}/500</span>
                <button 
                  class="px-4 py-2 bg-amber-100 text-amber-800 rounded-md hover:bg-amber-200 transition-colors text-sm font-medium"
                  :disabled="submittingComment || !newComment.trim()"
                  @click="submitComment"
                >
                  {{ submittingComment ? '发布中...' : '发表评论' }}
                </button>
              </div>
            </div>

            <!-- 评论列表 -->
            <div v-if="comments.length > 0" class="space-y-5">
              <div 
                class="border border-amber-100 rounded-lg p-5 hover:shadow-sm transition-shadow" 
                v-for="comment in comments" 
                :key="comment.commentId"
              >
                <div class="flex justify-between items-start mb-3">
                  <div class="flex items-center gap-3">
                    <img 
                      :src="comment.user.avatarUrl || defaultAvatar" 
                      alt="用户头像" 
                      class="w-10 h-10 rounded-full object-cover"
                    >
                    <div>
                      <div class="font-medium text-gray-800">{{ comment.user.nickname || '匿名用户' }}</div>
                      <div class="text-xs text-gray-500">{{ formatDateTime(comment.createdTime) }}</div>
                    </div>
                  </div>
                  
                </div>
                
                <div class="text-gray-700 mb-4">
                  {{ comment.content }}
                </div>
                
                <div class="flex gap-4 text-sm">
                  <button 
                    class="flex items-center gap-1.5 text-gray-500 hover:text-red-500 transition-colors"
                    :class="{ 'text-red-500': comment.like }"
                    @click.stop="toggleCommentLike(comment.commentId)"
                  >
                    <i v-if="!comment.like" class="iconfont icon-icon"></i>
                    <i v-else class="iconfont icon-icon fill-red"></i>
                    <span>{{ comment.likeCount || 0 }}</span>
                  </button>
                  
                  <button 
                    class="flex items-center gap-1.5 text-gray-500 hover:text-amber-600 transition-colors"
                    @click.stop="toggleReplyBox(comment.commentId)"
                  >
                    <i class="iconfont icon-icon_reply"></i>
                    <span>回复</span>
                  </button>
                </div>
                
                <!-- 回复输入框 -->
                <div 
                  class="mt-4 pt-4 border-t border-amber-50" 
                  v-if="showReplyBox === comment.commentId"
                >
                  <textarea 
                    v-model="replyContent[comment.commentId]" 
                    :placeholder="`回复 @${comment.user.nickname || '匿名用户'}...`" 
                    rows="2"
                    maxlength="300"
                    class="w-full bg-white border border-amber-100 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-transparent resize-none"
                  ></textarea>
                  <div class="flex justify-between items-center mt-2">
                    <span class="text-xs text-gray-500">{{ (replyContent[comment.commentId] || '').length }}/300</span>
                    <div class="flex gap-2">
                      <button 
                        class="px-3 py-1 text-sm border border-amber-200 text-amber-700 rounded-md hover:bg-amber-50 transition-colors"
                        @click.stop="toggleReplyBox(null)"
                      >
                        取消
                      </button>
                      <button 
                        class="px-3 py-1 text-sm bg-amber-100 text-amber-800 rounded-md hover:bg-amber-200 transition-colors"
                        :disabled="submittingReply[comment.commentId] || !(replyContent[comment.commentId]?.trim())"
                        @click.stop="submitReply(comment.commentId, comment.postId, comment.userId)"
                      >
                        {{ submittingReply[comment.commentId] ? '回复中...' : '回复' }}
                      </button>
                    </div>
                  </div>
                </div>
                
                <!-- 回复列表 -->
                <div class="mt-4 space-y-4" v-if="comment.replyList && comment.replyList.length > 0">
                  <div 
                    class="bg-amber-50 p-3 rounded-md" 
                    v-for="reply in comment.replyList" 
                    :key="reply.replyId"
                  >
                    <div class="flex gap-2">
                      <img 
                        :src="reply.user.avatarUrl || defaultAvatar" 
                        alt="用户头像" 
                        class="w-8 h-8 rounded-full object-cover flex-shrink-0"
                      >
                      <div class="flex-1">
                        <div class="flex flex-wrap gap-2 items-center mb-1">
                          <span class="font-medium text-gray-800 text-sm">{{ reply.user.nickname || '匿名用户' }}</span>
                          <span class="text-xs text-gray-500">{{ formatDateTime(reply.createdTime) }}</span>
                          <!-- <div v-if="isCurrentUser(reply.userId)" class="ml-auto">
                            <button 
                              class="text-gray-400 hover:text-red-500 text-xs transition-colors"
                              @click.stop="deleteReply(comment.commentId, reply.replyId)"
                            >
                              <i class="iconfont icon-shanchu"></i>
                            </button>
                          </div> -->
                        </div>
                        <div class="text-gray-700 text-sm mb-2">
                          <span v-if="reply.repliedNickname" class="text-amber-600">
                            回复 @{{ reply.repliedNickname }}：
                          </span>
                          {{ reply.content }}
                        </div>
                        <div class="flex gap-4 text-xs">
                          <button 
                            class="flex items-center gap-1 text-gray-500 hover:text-red-500 transition-colors"
                            :class="{ 'text-red-500': reply.liked }"
                            @click.stop="toggleReplyLike(reply.replyId)"
                          >
                            <i v-if="!reply.liked" class="iconfont icon-icon"></i>
                            <i v-else class="iconfont icon-icon fill-red"></i>
                            <span>{{ reply.likeCount || 0 }}</span>
                          </button>
                          
                          <button 
                            class="flex items-center gap-1 text-gray-500 hover:text-amber-600 transition-colors"
                            @click.stop="replyToReply(comment.commentId, reply)"
                          >
                            <i class="iconfont icon-icon_reply"></i>
                            <span>回复</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <button 
                    v-if="comment.replyCount > comment.replyList.length"
                    class="text-amber-600 text-sm hover:underline w-full text-center py-2"
                    @click="loadMoreReplies(comment.commentId)"
                  >
                    查看更多回复 ({{ comment.replyCount - comment.replyList.length }})
                  </button>
                </div>
              </div>

              <!-- 加载更多评论 -->
              <div v-if="hasMoreComments" class="text-center py-4">
                <button 
                  class="px-6 py-2 border border-amber-200 text-amber-700 rounded-md hover:bg-amber-50 transition-colors text-sm"
                  @click="loadMoreComments"
                  :disabled="loadingMoreComments"
                >
                  {{ loadingMoreComments ? '加载中...' : '加载更多评论' }}
                </button>
              </div>
            </div>

            <div v-else class="py-16 flex flex-col items-center justify-center text-gray-500">
              <i class="iconfont icon-kongshuju text-4xl mb-4 text-amber-200"></i>
              <p>暂无评论，快来抢沙发吧~</p>
            </div>
          </div>
          
          <!-- AI解读区域 -->
          <div v-show="activeTab === 'ai'">
            <div class="bg-amber-50 rounded-lg p-6">
              <div v-if="aiLoading" class="flex flex-col items-center justify-center py-10">
                <div class="w-10 h-10 border-4 border-amber-200 border-t-amber-600 rounded-full animate-spin mb-4"></div>
                <p class="text-gray-500">AI正在思考中，请稍候...</p>
              </div>
              
              <div v-else-if="aiError" class="flex flex-col items-center justify-center py-10 text-center">
                <i class="iconfont icon-cuowu text-4xl mb-4 text-red-400"></i>
                <p class="text-gray-600 mb-4">获取AI解读失败</p>
                <button 
                  class="px-4 py-2 bg-amber-100 text-amber-800 rounded-md hover:bg-amber-200 transition-colors text-sm"
                  @click="fetchAIAnalysis"
                >
                  重试
                </button>
              </div>
              
              <div v-else>
                <div class="flex items-center gap-3 mb-6">
                  <i class="iconfont icon-zhinengsuanfa text-amber-500 text-xl"></i>
                  <h4 class="text-lg font-medium text-amber-800">AI解读</h4>
                </div>
                <div class="bg-white p-5 rounded-md border border-amber-100 markdown-content" :key="renderKey" v-html="renderedMarkdown"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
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
    
    <!-- 确认删除对话框 -->
    <ConfirmDialog
      v-if="showDeleteConfirm"
      :title="deleteDialogTitle"
      :content="deleteDialogContent"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
    
    <!-- 分享组件 -->
    <ShareLink 
      v-if="showShareModal"
      :visible="showShareModal"
      :quote="quote"
      @close="showShareModal = false"
    />
  </div>
  <!-- 移动端底部导航 -->
  <MobileBottomNav />
</template>

<script setup>
import NavBar from '@/components/NavBar.vue'
import MobileBottomNav from '@/components/MobileBottomNav.vue'
import FavoritePanel from '@/components/FavoritePanel.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from '@/api'
import { showToast } from '@/utils/toast'
import { useStore } from 'vuex'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import ViewCount from '@/components/ViewCount.vue'
import ShareLink from '@/components/ShareLink.vue'

// 判断是否为作者本人
const isAuthor = computed(() => {
  return store.state.user && quote.value && 
    store.state.user.id === quote.value.createdId
})
const showShareModal = ref(false)
const route = useRoute()
const router = useRouter()
const store = useStore()

// 评论相关数据
const comments = ref([])
const newComment = ref('')
const submittingComment = ref(false)
const hasMoreComments = ref(true)
const commentPage = ref(1)
const commentPageSize = ref(10)
const totalCommentCount = ref(0)
const loadingMoreComments = ref(false)

// 回复相关数据
const replyContent = ref({})
const submittingReply = ref({})
const showReplyBox = ref(null) // 存储当前显示回复框的评论ID
const defaultAvatar = 'https://picsum.photos/200/200?random=1'

// 删除确认对话框
const showDeleteConfirm = ref(false)
const deleteDialogTitle = ref('')
const deleteDialogContent = ref('')
const deleteTarget = ref({ type: '', commentId: null, replyId: null })

const quote = ref(null) // 引文详情
const showFavoritePanel = ref(false)
const folderLoading = ref(false)
const favoriteFolders = ref([]) // 收藏夹列表
const extensions = ref([]) // 拓展内容
const activeTab = ref('related') // 默认激活"类似内容"标签
const relatedQuotes = ref([]) // 相关引文
const selectedQuote = ref(null) // 当前选中的引文
const aiContent = ref('') 
const aiLoading = ref(false) 
const aiError = ref('')

// 拓展标签
const extensionTabs = [
  { id: 'related', name: '类似内容' },
  { id: 'context', name: '背景信息' },
  { id: 'comments', name: '用户评论' },
  { id: 'ai', name: 'AI解读' }
]

// 切换到评论标签页
const switchToComments = () => {
  activeTab.value = 'comments'
}

// 检查是否为当前登录用户
const isCurrentUser = (userId) => {
  return store.state.user && store.state.user.id === userId
}

// 加载评论
const fetchComments = async (reset = false) => {
  if (!quote.value) return
  if (reset) {
    commentPage.value = 1
    comments.value = []
    hasMoreComments.value = true
  }

  try {
    const response = await axios.get('/comment/list', {
      params: {
        postId: quote.value.id,
        page: commentPage.value,
        size: commentPageSize.value,
        sortType: 'time'
      }
    })

    if (response.data.code === 200) {
      const data = response.data.data || {}
      const records = data.records || []
      totalCommentCount.value = data.total || 0
      
      // 为每条评论初始化回复相关数据
      records.forEach(comment => {
        if (!replyContent.value[comment.commentId]) {
          replyContent.value[comment.commentId] = ''
        }
        if (!submittingReply.value[comment.commentId]) {
          submittingReply.value[comment.commentId] = false
        }
      })
      
      if (data.total <= commentPageSize.value*commentPage.value) {
        hasMoreComments.value = false
      }
      comments.value.push(...records)
    } else {
      showToast('加载评论失败')
    }
  } catch (error) {
    console.error('加载评论失败:', error)
    showToast('加载评论失败')
  }
}

// 提交评论
const submitComment = async () => {
  if (!store.state.user) {
    showToast('请先登录')
    return router.push('/login')
  }

  const content = newComment.value.trim()
  if (!content) {
    console.log('评论内容不能为空')
    showToast('评论内容不能为空')
    return
  }

  submittingComment.value = true
  try {
    // 构造符合后端CommentDTO要求的请求参数
    const requestData = {
      content: content,
      postId: quote.value.id,  // 原quoteId对应后端的postId
    }

    const response = await axios.post('/comment/create', requestData)

    if (response.data.code === 200) {
      showToast('评论发布成功')
      newComment.value = ''
      // 重新加载评论，true表示强制刷新
      fetchComments(true)
      // 更新评论总数
      totalCommentCount.value++
    } else {
      showToast(response.data.message || '发布失败')
    }
  } catch (error) {
    console.error('评论发布失败:', error.response.data.message)
    showToast('评论发布失败，'+ error.response.data.message)
  } finally {
    submittingComment.value = false
  }
}

// 加载更多评论
const loadMoreComments = () => {
  if (loadingMoreComments.value) return
  loadingMoreComments.value = true
  commentPage.value++
  fetchComments().finally(() => {
    loadingMoreComments.value = false
  })
}

// 切换回复框显示状态
const toggleReplyBox = (commentId) => {
  if (!store.state.user) {
    showToast('请先登录')
    return router.push('/login')
  }
  
  // 如果点击的是当前显示回复框的评论，则隐藏
  if (showReplyBox.value === commentId) {
    showReplyBox.value = null
  } else {
    // 否则显示该评论的回复框
    showReplyBox.value = commentId
    // 清空回复内容
    replyContent.value[commentId] = ''
  }
}

// 回复评论
const submitReply = async (parentId, postId, repliedUserId) => {
  if (!store.state.user) {
    showToast('请先登录')
    return router.push('/login')
  }

  const content = replyContent.value[parentId]?.trim()
  if (!content) {
    showToast('回复内容不能为空')
    return
  }

  submittingReply.value[parentId] = true
  try {
    const response = await axios.post('/comment/create', {
      parentId,
      content,
      postId,
      repliedUserId
    })

    if (response.data.code === 200) {
      showToast('回复成功')
      // 隐藏回复框
      showReplyBox.value = null
      // 清空回复内容
      replyContent.value[parentId] = ''
      
      // 更新该评论的回复列表
      const commentIndex = comments.value.findIndex(c => c.commentId === parentId)
      if (commentIndex !== -1) {
        // 重新加载评论，true表示强制刷新
        fetchComments(true)
      }
    } else {
      showToast(response.data.message || '回复失败')
    }
  } catch (error) {
    console.error('回复失败:', error.response.data.message)
    showToast('回复失败:' + error.response.data.message)
  } finally {
    submittingReply.value[parentId] = false
  }
}

// 回复特定回复
const replyToReply = (commentId, reply) => {
  if (!store.state.user) {
    showToast('请先登录')
    return router.push('/login')
  }
  
  // 显示回复框
  showReplyBox.value = commentId
  // 滚动到回复框
  setTimeout(() => {
    const replyInput = document.querySelector(`.reply-input-container textarea`)
    if (replyInput) {
      replyInput.focus()
    }
  }, 0)
}

// 加载更多回复
const loadMoreReplies = async (commentId) => {
  try {
    const commentIndex = comments.value.findIndex(c => c.commentId === commentId)
    if (commentIndex === -1) return
    
    const comment = comments.value[commentIndex]
    const currentReplyCount = comment.replyList?.length || 0
    
    const response = await axios.get('/comment/replies', {
      params: {
        commentId,
        page: Math.floor(currentReplyCount / 5) + 1,
        size: 5
      }
    })
    
    if (response.data.code === 200) {
      const newReplies = response.data.data?.records || []
      if (!comment.replyList) {
        comment.replyList = []
      } 
      if(Math.floor(currentReplyCount / 5) + 1 == 1) {
        comment.replyList = []
      }
      comment.replyList.push(...newReplies)
    } else {
      showToast('加载回复失败')
    }
  } catch (error) {
    console.error('加载回复失败:', error)
    showToast('加载回复失败')
  }
}

// 评论点赞/取消点赞
const toggleCommentLike = async (commentId) => {
  if (!store.state.user) {
    showToast('请先登录')
    return router.push('/login')
  }
  
  try {
    const commentIndex = comments.value.findIndex(c => c.commentId === commentId)
    if (commentIndex === -1) return
    
    const comment = comments.value[commentIndex]
    const wasLiked = comment.like
    // 先更新UI
    comment.like = !wasLiked
    comment.likeCount = wasLiked 
      ? (comment.likeCount || 0) - 1 
      : (comment.likeCount || 0) + 1
    
    // 调用API
    const response = await axios.post(`/comment/${commentId}/like`)
    
    if (response.data.code !== 200) {
      // 回滚UI
      comment.like = wasLiked
      comment.likeCount = wasLiked 
        ? (comment.likeCount || 0) + 1 
        : (comment.likeCount || 0) - 1
      throw new Error(response.data.message || '操作失败')
    }
  } catch (error) {
    showToast(error.message || '操作失败，请重试')
  }
}

// 回复点赞/取消点赞
const toggleReplyLike = async (replyId) => {
  if (!store.state.user) {
    showToast('请先登录')
    return router.push('/login')
  }
  
  try {
    // 查找回复所在的评论和索引
    let commentIndex = -1
    let replyIndex = -1
    
    for (let i = 0; i < comments.value.length; i++) {
      const comment = comments.value[i]
      if (comment.replyList) {
        const idx = comment.replyList.findIndex(r => r.replyId === replyId)
        if (idx !== -1) {
          commentIndex = i
          replyIndex = idx
          break
        }
      }
    }
    
    if (commentIndex === -1 || replyIndex === -1) return
    
    const reply = comments.value[commentIndex].replyList[replyIndex]
    const wasLiked = reply.liked
    
    // 先更新UI
    reply.liked = !wasLiked
    reply.likeCount = wasLiked 
      ? (reply.likeCount || 0) - 1 
      : (reply.likeCount || 0) + 1
    
    // 调用API
    const response = await axios.post(`/comment/${replyId}/like`)
    if (response.data.code !== 200) {
      // 回滚UI
      reply.liked = wasLiked
      reply.likeCount = wasLiked 
        ? (reply.likeCount || 0) + 1 
        : (reply.likeCount || 0) - 1
      throw new Error(response.data.message || '操作失败')
    }
  } catch (error) {
    showToast(error.message || '操作失败，请重试')
  }
}

// 显示删除确认对话框
const showDeleteDialog = (type, commentId, replyId = null) => {
  deleteTarget.value = { type, commentId, replyId }
  
  if (type === 'comment') {
    deleteDialogTitle.value = '删除评论'
    deleteDialogContent.value = '确定要删除这条评论吗？删除后将无法恢复。'
  } else {
    deleteDialogTitle.value = '删除回复'
    deleteDialogContent.value = '确定要删除这条回复吗？删除后将无法恢复。'
  }
  
  showDeleteConfirm.value = true
}

// 确认删除
const confirmDelete = async () => {
  const { type, commentId, replyId } = deleteTarget.value
  
  try {
    let response
    
    if (type === 'comment') {
      // 删除评论
      response = await axios.post('/comment/delete', {
        commentId,
        userId: store.state.user.id
      })
      
      // 从评论列表中移除
      const commentIndex = comments.value.findIndex(c => c.commentId === commentId)
      if (commentIndex !== -1) {
        comments.value.splice(commentIndex, 1)
        totalCommentCount.value--
      }
    } else {
      // 删除回复
      response = await axios.post('/comment/reply/delete', {
        replyId,
        userId: store.state.user.id
      })
      
      // 从回复列表中移除
      const commentIndex = comments.value.findIndex(c => c.id === commentId)
      if (commentIndex !== -1) {
        const comment = comments.value[commentIndex]
        const replyIndex = comment.replyList.findIndex(r => r.id === replyId)
        if (replyIndex !== -1) {
          comment.replyList.splice(replyIndex, 1)
          comment.replyCount--
        }
      }
    }
    
    if (response.data.code === 200) {
      showToast(`${type === 'comment' ? '评论' : '回复'}删除成功`)
    } else {
      throw new Error(response.data.message || '删除失败')
    }
  } catch (error) {
    showToast(error.message || '删除失败，请重试')
  } finally {
    showDeleteConfirm.value = false
  }
}

// 取消删除
const cancelDelete = () => {
  showDeleteConfirm.value = false
}

// 删除评论
const deleteComment = (commentId) => {
  showDeleteDialog('comment', commentId)
}

// 删除回复
const deleteReply = (commentId, replyId) => {
  showDeleteDialog('reply', commentId, replyId)
}

// 监听切换到评论标签时加载评论
watch(activeTab, (newTab) => {
  if (newTab === 'comments') {
    fetchComments(true)
  }
})

// 自定义解析函数，将特定格式转换为标准 Markdown
const parseCustomFormat = (text) => {
  if (!text) return ''
  
  // 将文本分割为行
  const lines = text.split('\n')
  let markdown = ''
  let inList = false
  let listLevel = 0
  
  for (let line of lines) {
    // 处理标题
    if (line.match(/^\d+\.\s+[^\d]+$/)) {
      // 一级标题（如 "1. 引文赏析"）
      const title = line.replace(/^\d+\.\s+/, '')
      markdown += `## ${title}\n\n`
      inList = false
      listLevel = 0
    }
    else if (line.match(/^\d+\.\d+\s+[^\d]+$/)) {
      // 二级标题（如 "1.1 语言特色分析"）
      const title = line.replace(/^\d+\.\d+\s+/, '')
      markdown += `### ${title}\n\n`
      inList = false
      listLevel = 0
    }
    else if (line.match(/^\s{2,}-/)) {
      // 列表项（带缩进）
      const indent = line.match(/^\s+/)?.[0]?.length || 0
      const level = Math.floor(indent / 2)
      const content = line.trim().replace(/^-/, '').trim()
      
      // 处理列表层级变化
      if (level > listLevel) {
        for (let i = listLevel; i < level; i++) {
          markdown += '  '.repeat(i) + '- \n'
        }
      } else if (level < listLevel) {
        markdown += '\n'
      }
      
      markdown += '  '.repeat(level) + `- ${content}\n`
      inList = true
      listLevel = level
    }
    else if (line.match(/^\*\*[^*]+\*\*:/)) {
      // 加粗的标题（如 "**语言特色分析**："）
      const title = line.replace(/\*\*/g, '').replace(/:$/, '')
      markdown += `### ${title}\n\n`
      inList = false
      listLevel = 0
    }
    else if (line.match(/^\s*\*\*[^*]+\*\*/)) {
      // 加粗的列表项（如 "**双关修辞**："）
      const content = line.trim().replace(/\*\*/g, '**')
      if (inList) {
        markdown += '  '.repeat(listLevel) + `- ${content}\n`
      } else {
        markdown += `- ${content}\n`
        inList = true
        listLevel = 0
      }
    }
    else if (line.trim() === '') {
      // 空行
      markdown += '\n'
      inList = false
      listLevel = 0
    }
    else {
      // 普通段落
      markdown += `${line}\n\n`
      inList = false
      listLevel = 0
    }
  }
  
  return markdown
}

// 渲染后的 Markdown 内容
const renderedMarkdown = computed(() => {
  if (!aiContent.value) {
    return ''
  }
  
  try {
    // 检查内容是否被包裹在代码块中
    let markdownContent = aiContent.value
    
    // 尝试提取代码块中的内容
    const codeBlockMatch = aiContent.value.match(/```markdown([\s\S]*?)```/i)
    if (codeBlockMatch && codeBlockMatch[1]) {
      markdownContent = codeBlockMatch[1].trim()
    }
    
    // 处理 HTML 实体
    markdownContent = decodeHtmlEntities(markdownContent)
    
    // 解析 Markdown
    const rawHtml = marked.parse(markdownContent)
    const sanitizedHtml = DOMPurify.sanitize(rawHtml)
    
    return sanitizedHtml
  } catch (error) {
    console.error('Markdown 解析错误:', error)
    return '<p class="error">解析内容时出错: ' + error.message + '</p>'
  }
})

// HTML 实体解码函数
function decodeHtmlEntities(text) {
  const entities = {
    '&quot;': '"',
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&nbsp;': ' ',
    '&#39;': "'",
    '&#34;': '"',
    '&#38;': '&',
    '&#60;': '<',
    '&#62;': '>',
    '&#160;': ' '
  }
  
  return text.replace(/&(?:quot|amp|lt|gt|nbsp|#39|#34|#38|#60|#62|#160);/g, match => {
    return entities[match] || match
  })
}

// 切换标签页
const changeTab = (tabId) => {
  activeTab.value = tabId
  
  // 当切换到AI解读标签时，自动获取AI分析
  if (tabId === 'ai' && !aiContent.value && !aiLoading.value) {
    fetchAIAnalysis()
  }
}

// 获取AI解读
const fetchAIAnalysis = async () => {
  if (!quote.value) return
  
  aiLoading.value = true
  aiError.value = false
  aiContent.value = '' // 重置内容
  
  // 检查是否包含 ID 为 31 的标签
  const isPoetry = quote.value.tags && quote.value.tags.some(tag => tag.id === 31) 
    ? "true" 
    : "false"
  
  try {
    const response = await axios.post('/ai/appreciation', {
      userId: store.state.user.id,
      content: quote.value.content,
      source: quote.value.source || '',
      author: quote.value.author || '',
      model: '',
      id: quote.value.id,
      twice: '',
      isPoetry: isPoetry || "false"
    })
    
    if (response.data  && response.data.data) {
      aiContent.value = response.data.data
    } else if (response.data) {
      console.warn('响应数据格式不符:', response.data)
      showToast(response.data.message?response.data.message:'获取AI解读失败，请重试')
    } else {
      showToast(response.data.message?response.data.message:'获取AI解读失败，请重试')
    }
  } catch (error) {
    console.error('获取AI解读失败:', error)
    aiError.value = true
    showToast(response.data.message?response.data.message:'获取AI解读失败，请重试')
  } finally {
    aiLoading.value = false
  }
}

// 强制重新渲染
const renderKey = ref(0)
const forceRerender = () => {
  renderKey.value += 1
}

// 加载引文详情
const fetchQuoteDetail = async () => {
  try {
    const response = await axios.get(`/quote/detail/${route.params.id}`)
    if (response.data.code === 200) {
      quote.value = {
        ...response.data.data,
        tags: Array.isArray(response.data.data.tags) ? response.data.data.tags : []
      }
      // 检查登录状态，如果已登录则获取收藏和点赞状态
      if (store.state.user) {
        await fetchFavoriteStatus()
        await fetchLikeStatus()
        await fetchFavoriteCountsForQuote()
        await fetchComments(true)
      }
    } else {
      showToast('加载引文详情失败')
    }
  } catch (error) {
    console.error('加载引文详情失败:', error)
    showToast('加载详情失败，请重试')
  }
}


// 获取收藏状态
const fetchFavoriteStatus = async () => {
  try {
    const response = await axios.post('/favorite/status', [quote.value.id], {
      params: { userId: store.state.user.id }
    })
    
    if (response.data.code === 200) {
      const statusMap = new Map(
        Object.entries(response.data.data).map(([qId, favorited]) => [
          Number(qId),
          Boolean(favorited)
        ])
      )
      quote.value.isFavorited = statusMap.get(quote.value.id) || false
    }
  } catch (error) {
    console.error('获取收藏状态失败:', error)
  }
}

// 获取点赞状态
const fetchLikeStatus = async () => {
  try {
    const contentIds = [quote.value.id]
    const response = await axios.post('/like/status', {
      userId: store.state.user.id,
      entities: contentIds.map(id => ({
        entityType: 0, // 0表示文案
        entityId: String(id)
      }))
    })
    
    if (response.data.code === 200) {
      const statusMap = new Map(
        response.data.data.results.map(item => [
          item.entityId, 
          { liked: item.liked, count: item.count }
        ])
      )
      const status = statusMap.get(String(quote.value.id))
      if (status) {
        quote.value.isLiked = status.liked
        quote.value.likeCount = status.count
      }
    }
  } catch (error) {
    console.error('获取点赞状态失败:', error)
  }
}

// 获取收藏数量
const fetchFavoriteCountsForQuote = async () => {
  try {
    const response = await axios.post('/favorite/quote/count', [quote.value.id])
    if (response.data.code === 200) {
      quote.value.favoriteCount = response.data.data[quote.value.id] || 0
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
      params: { userId }
    })
    
    if (response.data.code === 200) {
      favoriteFolders.value = response.data.data
    }
  } catch (error) {
    console.error('获取收藏夹失败:', error)
  }
}

// 点赞/取消点赞
const toggleLike = async () => {
  if (!store.state.user) {
    showToast('请先登录')
    return router.push('/login')
  }
  
  try {
    const wasLiked = quote.value.isLiked
    quote.value.isLiked = !wasLiked
    quote.value.likeCount = wasLiked ? quote.value.likeCount - 1 : quote.value.likeCount + 1
    
    // 调用API
    const response = await axios.post('/like/toggle', {
      userId: quote.value.createdId, // 文案作者ID
      operatorUserId: store.state.user.id, // 当前用户ID
      entityType: 0, // 0表示文案
      entityId: String(quote.value.id),
      content: quote.value.content
    })
    
    if (response.data.code !== 200) {
      // 回滚状态
      quote.value.isLiked = wasLiked
      quote.value.likeCount = wasLiked ? quote.value.likeCount + 1 : quote.value.likeCount - 1
      throw new Error(response.data.message || '操作失败')
    }
    
    // 更新最新数据（确保一致性）
    quote.value.likeCount = response.data.data.currentCount
  } catch (error) {
    showToast(error.message || '点赞失败，请重试')
  }
}

// 收藏操作
const handleFavoriteClick = async () => {
  if (!store.state.user) {
    showToast('请先登录')
    return router.push('/login')
  }
  
  try {
    if (quote.value.isFavorited) {
      // 取消收藏
      await removeFavorite()
      showToast('已取消收藏')
    } else {
      // 显示收藏面板
      selectedQuote.value = quote.value
      showFavoritePanel.value = true
    }
  } catch (error) {
    console.error('收藏操作失败:', error)
    showToast(error.message || '操作失败，请重试')
  }
}

// 取消收藏
const removeFavorite = async () => {
  try {
    const response = await axios.post('/favorite/remove', null, {
      params: {
        quoteId: quote.value.id,
        userId: store.state.user.id
      }
    })
    
    if (response.data.code === 200) {
      quote.value.isFavorited = false
      await fetchFavoriteCountsForQuote()
      showToast('已取消收藏')
    }
  } catch (error) {
    console.error('取消收藏失败:', error)
    throw error
  }
}

// 处理收藏确认
const handleFavoriteConfirm = ({ quoteId, folderId }) => {
  addToFavorite(quoteId, folderId)
}

// 收藏API调用
const addToFavorite = async (quoteId, folderId) => {
  try {
    const response = await axios.post('/favorite/add', null, {
      params: {
        userId: store.state.user.id,
        quoteId: quoteId,
        folderId: folderId
      }
    })
    
    if (response.data.code === 200) {
      quote.value.isFavorited = true
      await fetchFavoriteCountsForQuote()
      showToast('收藏成功')
      closeFavoritePanel()
    }
  } catch (error) {
    console.error('收藏失败:', error)
    showToast('收藏失败，请重试')
  }
}

// 创建新收藏夹
const handleCreateFolder = async (folderName) => {
  if (!folderName?.trim()) {
    showToast('收藏夹名称不能为空')
    return
  }
  
  if (folderName.length > 20) {
    showToast('收藏夹名称不能超过20个字符')
    return
  }
  
  folderLoading.value = true
  try {
    const response = await axios.post('/favorite/folder/create', null, {
      params: {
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

// 关闭收藏面板
const closeFavoritePanel = () => {
  showFavoritePanel.value = false
  selectedQuote.value = null
}

// 格式化时间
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

// 返回上一页
const goBack = () => {
  router.push('/quotes')
}

// 查看相关标签的引文
const showRelatedByTag = (tagId) => {
  router.push(`/quotes?tag=${tagId}`)
}

// 挂载时加载数据
onMounted(() => {
  fetchQuoteDetail()
  // 如果是登录状态，初始化收藏夹
  if (store.state.user) {
    fetchFavoriteFolders()
  }
})
</script>

<style scoped>
/* 仅保留必要的自定义样式，其他都使用Tailwind */
.markdown-content h2 {
  @apply text-xl font-semibold mt-6 mb-4 pb-2 border-b border-gray-200 text-gray-800;
}

.markdown-content h3 {
  @apply text-lg font-semibold mt-5 mb-3 text-gray-800;
}

.markdown-content p {
  @apply my-4 text-gray-700 leading-relaxed;
}

.markdown-content ul {
  @apply list-disc pl-6 my-4 text-gray-700;
}

.markdown-content li {
  @apply my-2;
}

.markdown-content blockquote {
  @apply border-l-4 border-amber-300 pl-4 italic text-gray-600 my-4;
}

.markdown-content strong {
  @apply font-semibold text-gray-800;
}

.markdown-content a {
  @apply text-amber-600 hover:underline;
}

.fill-red {
  fill: #ef4444;
}

/* 动画效果 */
.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>
