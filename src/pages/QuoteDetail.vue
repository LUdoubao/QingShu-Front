<template>
  <div>
    <NavBar />
  <div class="quote-detail-container">
    <div class="back-container">
      <button class="back-btn" @click="goBack">
        <i class="iconfont icon-fanhui"></i>
        返回引文列表
      </button>
    </div>
    
    <!-- 引文详情卡片 -->
    <div class="quote-card" v-if="quote">
      <div class="quote-header">
        <div class="category-pill">{{ quote.categoryName }}</div>
        <div class="created-time">
          {{ formatDateTime(quote.createdTime) }}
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
          @click="showRelatedByTag(tag.id)"
        >
          {{ tag.name }}
        </span>
      </div>
      
      <div class="quote-meta">
        <div class="quote-stats">
          <!-- 点赞按钮 -->
          <button 
            class="action-btn like-btn"
            :class="{ liked: quote.isLiked }"
            @click.stop="toggleLike"
          >
            <span class="btn-icon">
              <i v-if="!quote.isLiked" class="iconfont icon-icon"></i>
              <i v-else class="iconfont icon-icon fill-red"></i>
            </span>
            <span>{{ quote.likeCount || 0 }}</span>
          </button>
          
          <!-- 收藏按钮 -->
          <button 
            class="action-btn favorite-btn"
            :class="[quote.isFavorited ? 'favorited' : '', folderLoading ? 'loading' : '']"
            @click.stop.prevent="handleFavoriteClick"
            title="收藏"
          >
            <span class="btn-icon">
              <i v-if="!quote.isFavorited" class="iconfont icon-shoucang"></i>
              <i v-else class="iconfont icon-shoucang1"></i>
            </span>
            <span v-if="!folderLoading">{{ quote.favoriteCount || 0 }}</span>
            <i v-else class="iconfont icon-jiazai animate-spin"></i>
          </button>
          
          <!-- 浏览量组件（核心修改点） -->
          <div class="stat-item">
            <ViewCount 
              :contentId="quote.id" 
              :fromList="false" 
              :author="isAuthor" 
            />
          </div>
          
          <div class="stat-item" @click="switchToComments">
            <i class="iconfont icon-pinglun"></i>
            <span>{{ totalCommentCount || 0 }}</span>
          </div>
          <!-- 分享按钮 -->
          <button 
            class="action-btn share-btn"
            @click.stop="showShareModal = true"
            title="分享"
          >
            <span class="btn-icon">
              <i class="iconfont icon-a-xianxingfenxiang"></i>
            </span>
            <span>分享</span>
          </button>
        </div>
      </div>
    </div>
    
    <!-- 引文拓展区域 -->
    <div class="quote-extension">
      <div class="extension-header">
        <h3>引文拓展</h3>
        <div class="extension-tabs">
          <button 
            v-for="tab in extensionTabs" 
            :key="tab.id"
            :class="{ active: activeTab === tab.id }"
            @click="changeTab(tab.id)"
          >
            {{ tab.name }}
          </button>
        </div>
      </div>
      
      <div v-if="extensions.length === 0 && aiError" class="empty-extension">
        <i class="iconfont icon-kongshuju"></i>
        <p>暂无拓展内容</p>
        <p class="hint">相关内容将在此处展示</p>
      </div>
      
      <div v-else>
        <div v-show="activeTab === 'related'" class="extension-content">
          <!-- 相关内容区域 -->
        </div>
        
        <!-- 背景信息标签页 -->
        <div v-show="activeTab === 'context'" class="extension-content">
          <!-- 背景信息区域 -->
        </div>
        
        <!-- 评论标签页 -->
        <div v-show="activeTab === 'comments'" class="extension-content comments-section">
          <!-- 评论输入框 -->
          <div class="comment-input">
            <textarea 
              v-model="newComment" 
              placeholder="发表你的评论..." 
              rows="3"
              maxlength="500"
            ></textarea>
            <div class="comment-input-footer">
              <span class="char-count">{{ newComment.length }}/500</span>
              <button 
                class="comment-submit-btn"
                :disabled="submittingComment || !newComment.trim()"
                @click="submitComment"
              >
                {{ submittingComment ? '发布中...' : '发表评论' }}
              </button>
            </div>
          </div>

          <!-- 评论列表 -->
          <div class="comment-list" v-if="comments.length > 0">
            <div 
              class="comment-item" 
              v-for="comment in comments" 
              :key="comment.commentId"
            >
              <div class="comment-header">
                <img 
                  :src="comment.user.avatarUrl || defaultAvatar" 
                  alt="用户头像" 
                  class="comment-avatar"
                >
                <div class="comment-user-info">
                  <div class="comment-username">{{ comment.user.nickname || '匿名用户' }}</div>
                  <div class="comment-time">{{ formatDateTime(comment.createdTime) }}</div>
                </div>
                <!-- <div v-if="isCurrentUser(comment.userId)" class="comment-actions">
                  <button 
                    class="delete-comment-btn"
                    @click.stop="deleteComment(comment.commentId)"
                  >
                    <i class="iconfont icon-shanchu"></i>
                  </button>
                </div> -->
              </div>
              
              <div class="comment-content">{{ comment.content }}</div>
              
              <div class="comment-actions-bar">
                <button 
                  class="comment-action-btn like-comment"
                  :class="{ liked: comment.like }"
                  @click.stop="toggleCommentLike(comment.commentId)"
                >
                  <i v-if="!comment.like" class="iconfont icon-icon"></i>
                  <i v-else class="iconfont icon-icon fill-red"></i>
                  <span>{{ comment.likeCount || 0 }}</span>
                </button>
                
                <button 
                  class="comment-action-btn reply-comment"
                  @click.stop="toggleReplyBox(comment.commentId)"
                >
                  <i class="iconfont icon-icon_reply"></i>
                  <span>回复</span>
                </button>
              </div>
              
              <!-- 回复输入框 -->
              <div 
                class="reply-input-container" 
                v-if="showReplyBox === comment.commentId"
              >
                <textarea 
                  v-model="replyContent[comment.commentId]" 
                  :placeholder="`回复 @${comment.user.nickname || '匿名用户'}...`" 
                  rows="2"
                  maxlength="300"
                ></textarea>
                <div class="reply-input-footer">
                  <span class="reply-char-count">{{ (replyContent[comment.commentId] || '').length }}/300</span>
                  <div class="reply-buttons">
                    <button 
                      class="cancel-reply-btn"
                      @click.stop="toggleReplyBox(null)"
                    >
                      取消
                    </button>
                    <button 
                      class="submit-reply-btn"
                      :disabled="submittingReply[comment.commentId] || !(replyContent[comment.commentId]?.trim())"
                      @click.stop="submitReply(comment.commentId, comment.postId, comment.userId)"
                    >
                      {{ submittingReply[comment.commentId] ? '回复中...' : '回复' }}
                    </button>
                  </div>
                </div>
              </div>
              
              <!-- 回复列表 -->
              <div class="reply-list" v-if="comment.replyList && comment.replyList.length > 0">
                <div 
                  class="reply-item" 
                  v-for="reply in comment.replyList" 
                  :key="reply.replyId"
                >
                  <img 
                    :src="reply.user.avatarUrl || defaultAvatar" 
                    alt="用户头像" 
                    class="reply-avatar"
                  >
                  <div class="reply-content-wrapper">
                    <div class="reply-header">
                      <span class="reply-username">{{ reply.user.nickname || '匿名用户' }}</span>
                      <span class="reply-time">{{ formatDateTime(reply.createdTime) }}</span>
                      <!-- <div v-if="isCurrentUser(reply.userId)" class="reply-actions">
                        <button 
                          class="delete-reply-btn"
                          @click.stop="deleteReply(comment.commentId, reply.replyId)"
                        >
                          <i class="iconfont icon-shanchu"></i>
                        </button>
                      </div> -->
                    </div>
                    <div class="reply-content">
                      <!-- reply.parentUserId &&  -->
                      <span v-if="reply.repliedNickname">
                        回复 <span class="reply-target">@{{ reply.repliedNickname }}</span>：
                      </span>
                      {{ reply.content }}
                    </div>
                    <div class="reply-actions-bar">
                      <button 
                        class="reply-action-btn like-reply"
                        :class="{ liked: reply.liked }"
                        @click.stop="toggleReplyLike(reply.replyId)"
                      >
                        <i v-if="!reply.liked" class="iconfont icon-icon"></i>
                        <i v-else class="iconfont icon-icon fill-red"></i>
                        <span>{{ reply.likeCount || 0 }}</span>
                      </button>
                      
                      <button 
                        class="reply-action-btn reply-to-reply"
                        @click.stop="replyToReply(comment.commentId, reply)"
                      >
                        <i class="iconfont icon-icon_reply"></i>
                        <span>回复</span>
                      </button>
                    </div>
                  </div>
                </div>
                
                <button 
                  v-if="comment.replyCount > comment.replyList.length"
                  class="load-more-replies"
                  @click="loadMoreReplies(comment.commentId)"
                >
                  查看更多回复 ({{ comment.replyCount - comment.replyList.length }})
                </button>
              </div>
            </div>

            <!-- 分页加载 -->
            <div v-if="hasMoreComments" class="load-more-comments">
              <button 
                class="load-more-btn"
                @click="loadMoreComments"
                :disabled="loadingMoreComments"
              >
                {{ loadingMoreComments ? '加载中...' : '加载更多评论' }}
              </button>
            </div>
          </div>

          <div v-else class="empty-comments">
            <i class="iconfont icon-kongshuju"></i>
            <p>暂无评论，快来抢沙发吧~</p>
          </div>
        </div>
        
        <!-- AI解读标签页 -->
        <div v-show="activeTab === 'ai'" class="extension-content">
          <div class="ai-analysis">
            <div v-if="aiLoading" class="ai-loading">
              <div class="loading-spinner"></div>
              <p>AI正在思考中，请稍候...</p>
            </div>
            
            <div v-else-if="aiError" class="ai-error">
              <i class="iconfont icon-cuowu"></i>
              <p>获取AI解读失败</p>
              <button class="retry-btn" @click="fetchAIAnalysis">重试</button>
            </div>
            
            <div v-else class="ai-content">
              <div class="ai-header">
                <i class="iconfont icon-zhinengsuanfa"></i>
                <h4>AI解读</h4>
              </div>
              <div class="markdown-content" :key="renderKey" v-html="renderedMarkdown"></div>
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
  <ShareLink 
    v-if="showShareModal"
    :visible="showShareModal"
    :quote="quote"
    @close="showShareModal = false"
  />
  </div>
</template>

<script setup>
import NavBar from '@/components/NavBar.vue'
import FavoritePanel from '@/components/FavoritePanel.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from '@/api'
import { showToast } from '@/utils/toast'
import { useStore } from 'vuex'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import ViewCount from '@/components/ViewCount.vue'  // 引入浏览量组件
import ShareLink from '@/components/ShareLink.vue'

// 新增：判断是否为作者本人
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
  console.log(replyContent.value);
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
  console.log(parentId);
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
  // 预填回复内容，包含@用户
  // replyContent.value[commentId] = `@${reply.user.nickname} `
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
      throw new Error('未获取到有效的AI解读内容')
    } else {
      throw new Error('API返回空响应')
    }
  } catch (error) {
    console.error('获取AI解读失败:', error)
    aiError.value = true
    showToast('获取AI解读失败，请重试')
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
.share-btn {
  display: flex;
  align-items: center;
  gap: 4px;
}
/* 评论模块样式 */
.comments-section {
  margin-top: 20px;
}

.comment-input {
  margin-bottom: 20px;
}

.comment-input textarea {
  width: 100%;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 10px;
  resize: vertical;
  font-size: 14px;
  transition: border-color 0.2s;
}

.comment-input textarea:focus {
  outline: none;
  border-color: #1e80ff;
}

.comment-input-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.char-count {
  font-size: 12px;
  color: #86909c;
  margin-top: 8px;
}

.comment-submit-btn {
  margin-top: 10px;
  background-color: #1e80ff;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.comment-submit-btn:disabled {
  background-color: #c9cdd4;
  cursor: not-allowed;
}

.comment-submit-btn:not(:disabled):hover {
  background-color: #0e70e0;
}

.comment-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.comment-item {
  background: #f7f8fa;
  border-radius: 8px;
  padding: 16px;
  transition: transform 0.2s, box-shadow 0.2s;
}

.comment-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.comment-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.comment-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  margin-right: 12px;
}

.comment-user-info {
  flex: 1;
}

.comment-username {
  font-weight: 500;
  color: #1d2129;
  margin-bottom: 4px;
}

.comment-time {
  font-size: 12px;
  color: #86909c;
}

.comment-actions {
  margin-left: 10px;
}

.delete-comment-btn {
  background: transparent;
  border: none;
  color: #86909c;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: color 0.2s, background-color 0.2s;
}

.delete-comment-btn:hover {
  color: #f53f3f;
  background-color: rgba(245, 63, 63, 0.1);
}

.comment-content {
  font-size: 15px;
  color: #1d2129;
  margin-bottom: 12px;
  line-height: 1.6;
}

.comment-actions-bar {
  display: flex;
  gap: 15px;
  margin-top: 8px;
}

.comment-action-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  background: transparent;
  border: none;
  color: #86909c;
  font-size: 13px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.2s;
}

.comment-action-btn:hover {
  color: #1e80ff;
  background-color: rgba(30, 128, 255, 0.1);
}

.comment-action-btn.liked {
  color: #f53f3f;
}

.reply-input-container {
  margin-top: 12px;
  padding: 12px;
  background-color: rgba(0, 0, 0, 0.02);
  border-radius: 6px;
}

.reply-input-container textarea {
  width: 100%;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 8px 12px;
  resize: vertical;
  font-size: 13px;
  min-height: 60px;
}

.reply-input-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
}

.reply-char-count {
  font-size: 12px;
  color: #86909c;
}

.reply-buttons {
  display: flex;
  gap: 10px;
}

.cancel-reply-btn {
  background: transparent;
  border: 1px solid #e5e7eb;
  color: #86909c;
  padding: 4px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s;
}

.cancel-reply-btn:hover {
  background-color: #f7f8fa;
}

.submit-reply-btn {
  background-color: #1e80ff;
  color: white;
  border: none;
  padding: 4px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  transition: background-color 0.2s;
}

.submit-reply-btn:disabled {
  background-color: #c9cdd4;
  cursor: not-allowed;
}

.submit-reply-btn:not(:disabled):hover {
  background-color: #0e70e0;
}

.reply-list {
  margin-top: 15px;
  padding-left: 16px;
  border-left: 2px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.reply-item {
  display: flex;
  padding: 8px 0;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.reply-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  margin-right: 10px;
  flex-shrink: 0;
}

.reply-content-wrapper {
  flex: 1;
}

.reply-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.reply-username {
  font-weight: 500;
  color: #1d2129;
  font-size: 13px;
}

.reply-time {
  font-size: 11px;
  color: #86909c;
  margin-left: 8px;
}

.reply-actions {
  margin-left: 10px;
}

.delete-reply-btn {
  background: transparent;
  border: none;
  color: #86909c;
  cursor: pointer;
  padding: 2px;
  border-radius: 4px;
  font-size: 12px;
  transition: color 0.2s;
}

.delete-reply-btn:hover {
  color: #f53f3f;
}

.reply-content {
  font-size: 13px;
  color: #4e5969;
  line-height: 1.5;
  margin-bottom: 6px;
}

.reply-target {
  color: #1e80ff;
  font-weight: 500;
}

.reply-actions-bar {
  display: flex;
  gap: 12px;
}

.reply-action-btn {
  display: flex;
  align-items: center;
  gap: 3px;
  background: transparent;
  border: none;
  color: #86909c;
  font-size: 12px;
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 3px;
  transition: all 0.2s;
}

.reply-action-btn:hover {
  color: #1e80ff;
  background-color: rgba(30, 128, 255, 0.1);
}

.reply-action-btn.liked {
  color: #f53f3f;
}

.load-more-replies {
  margin-top: 8px;
  background: transparent;
  border: none;
  color: #1e80ff;
  font-size: 12px;
  cursor: pointer;
  padding: 4px 0;
  text-align: left;
}

.load-more-replies:hover {
  text-decoration: underline;
}

.load-more-comments {
  text-align: center;
  margin-top: 20px;
  padding: 10px 0;
}

.load-more-btn {
  background: white;
  color: #1e80ff;
  border: 1px solid #1e80ff;
  padding: 8px 20px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 14px;
}

.load-more-btn:hover:not(:disabled) {
  background: #f0f7ff;
}

.load-more-btn:disabled {
  color: #c9cdd4;
  border-color: #c9cdd4;
  cursor: not-allowed;
}

.empty-comments {
  text-align: center;
  color: #86909c;
  padding: 40px 0;
}

.empty-comments .iconfont {
  font-size: 50px;
  margin-bottom: 16px;
  color: #c9cdd4;
}


/* 自定义格式样式 */
.markdown-content h2 {
  font-size: 1.5em;
  margin-top: 1.5em;
  margin-bottom: 0.8em;
  padding-bottom: 0.3em;
  border-bottom: 1px solid #eaecef;
}

.markdown-content h3 {
  font-size: 1.3em;
  margin-top: 1.3em;
  margin-bottom: 0.7em;
}

.markdown-content ul {
  list-style-type: disc;
  padding-left: 2em;
  margin-bottom: 1em;
}

.markdown-content li {
  margin-bottom: 0.5em;
}

.markdown-content strong {
  font-weight: 600;
}

/* 引文块样式 */
.markdown-content blockquote {
  border-left: 3px solid #1e80ff;
  padding-left: 1em;
  margin-left: 0;
  color: #4e5969;
  font-style: italic;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .markdown-content h2 {
    font-size: 1.4em;
  }
  
  .markdown-content h3 {
    font-size: 1.2em;
  }
}
/* 添加 Markdown 内容样式 */
.markdown-content {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  line-height: 1.6;
  color: #333;
}

/* 标题样式 */
.markdown-content h1,
.markdown-content h2,
.markdown-content h3,
.markdown-content h4,
.markdown-content h5,
.markdown-content h6 {
  margin-top: 24px;
  margin-bottom: 16px;
  font-weight: 600;
  line-height: 1.25;
}

.markdown-content h1 {
  font-size: 2em;
  border-bottom: 1px solid #eaecef;
  padding-bottom: 0.3em;
}

.markdown-content h2 {
  font-size: 1.5em;
  border-bottom: 1px solid #eaecef;
  padding-bottom: 0.3em;
}

.markdown-content h3 {
  font-size: 1.25em;
}

.markdown-content h4 {
  font-size: 1em;
}

.markdown-content h5 {
  font-size: 0.875em;
}

.markdown-content h6 {
  font-size: 0.85em;
  color: #6a737d;
}

/* 段落样式 */
.markdown-content p {
  margin-top: 0;
  margin-bottom: 16px;
}

/* 列表样式 */
.markdown-content ul,
.markdown-content ol {
  padding-left: 2em;
  margin-top: 0;
  margin-bottom: 16px;
}

.markdown-content ul {
  list-style-type: disc;
}

.markdown-content ol {
  list-style-type: decimal;
}

.markdown-content li {
  margin-bottom: 0.5em;
}

.markdown-content li > p {
  margin-top: 16px;
}

/* 代码块样式 */
.markdown-content pre {
  background-color: #f6f8fa;
  border-radius: 6px;
  padding: 16px;
  overflow: auto;
  margin-bottom: 16px;
  font-size: 85%;
  line-height: 1.45;
}

.markdown-content code {
  font-family: SFMono-Regular, Consolas, "Liberation Mono", Menlo, monospace;
  background-color: rgba(27,31,35,0.05);
  border-radius: 3px;
  padding: 0.2em 0.4em;
  font-size: 85%;
}

.markdown-content pre code {
  background: none;
  padding: 0;
  font-size: 100%;
}

/* 引用样式 */
.markdown-content blockquote {
  margin: 0;
  padding: 0 1em;
  color: #6a737d;
  border-left: 0.25em solid #dfe2e5;
}

/* 表格样式 */
.markdown-content table {
  display: block;
  width: 100%;
  overflow: auto;
  margin-bottom: 16px;
  border-collapse: collapse;
}

.markdown-content table th {
  font-weight: 600;
}

.markdown-content table th,
.markdown-content table td {
  padding: 6px 13px;
  border: 1px solid #dfe2e5;
}

.markdown-content table tr {
  background-color: #fff;
  border-top: 1px solid #c6cbd1;
}

.markdown-content table tr:nth-child(2n) {
  background-color: #f6f8fa;
}

/* 分隔线样式 */
.markdown-content hr {
  height: 0.25em;
  padding: 0;
  margin: 24px 0;
  background-color: #e1e4e8;
  border: 0;
}

/* 链接样式 */
.markdown-content a {
  color: #0366d6;
  text-decoration: none;
}

.markdown-content a:hover {
  text-decoration: underline;
}

/* 强调样式 */
.markdown-content strong {
  font-weight: 600;
}

.markdown-content em {
  font-style: italic;
}

/* 内联代码样式 */
.markdown-content :not(pre) > code {
  background-color: rgba(27,31,35,0.05);
  border-radius: 3px;
  padding: 0.2em 0.4em;
  font-size: 85%;
}

/* 图片样式 */
.markdown-content img {
  max-width: 100%;
  box-sizing: content-box;
  background-color: #fff;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .markdown-content {
    font-size: 15px;
  }
  
  .markdown-content h1 {
    font-size: 1.75em;
  }
  
  .markdown-content h2 {
    font-size: 1.5em;
  }
  
  .markdown-content h3 {
    font-size: 1.25em;
  }
  
  .markdown-content pre {
    padding: 12px;
    font-size: 80%;
  }
}
/* AI解读区域样式 */
.ai-analysis {
  background: #f8fafc;
  border-radius: 12px;
  padding: 24px;
  border: 1px solid #e5e7eb;
}

.ai-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 30px 0;
}

.ai-loading .loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #f1f4f9;
  border-top-color: #1e80ff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

.ai-loading p {
  color: #86909c;
  font-size: 14px;
}

.ai-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 30px 0;
  color: #f53f3f;
}

.ai-error .iconfont {
  font-size: 40px;
  margin-bottom: 16px;
}

.ai-error p {
  margin-bottom: 16px;
}

.retry-btn {
  padding: 8px 20px;
  background: #fff0f0;
  color: #f53f3f;
  border: 1px solid #ffd0d0;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.retry-btn:hover {
  background: #ffe0e0;
}

.ai-content {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.ai-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f1f4f9;
}

.ai-header .iconfont {
  font-size: 24px;
  color: #1e80ff;
}

.ai-header h4 {
  font-size: 18px;
  color: #1d2129;
  margin: 0;
}

.ai-text {
  font-size: 16px;
  line-height: 1.8;
  color: #4e5969;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .ai-analysis {
    padding: 16px;
  }
  
  .ai-content {
    padding: 16px;
  }
  
  .ai-text {
    font-size: 15px;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
/* 点赞和收藏按钮样式 */
.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #86909c;
  font-size: 14px;
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.2s;
}

.action-btn:hover {
  background: #f7f8fa;
  color: #1e80ff;
}

.like-btn:hover {
  color: #f53f3f;
}

.like-btn:hover svg {
  fill: #f53f3f;
}

.like-btn.liked {
  color: #f53f3f;
}

.like-btn.liked svg {
  fill: #f53f3f;
}

.favorite-btn:hover {
  color: #FFC107;
}

.favorite-btn:hover .iconfont {
  color: #FFC107;
}

.favorite-btn.favorited {
  color: #FFC107;
}

.favorite-btn.favorited .iconfont {
  color: #FFC107;
}

.fill-red {
  fill: #f53f3f;
}

/* 详情页容器 */
.quote-detail-container {
  max-width: 800px;
  margin: 24px auto;
  padding: 0 24px;
}

/* 返回按钮 */
.back-container {
  margin-bottom: 24px;
}

.back-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #f0f2f5;
  border: none;
  border-radius: 6px;
  padding: 10px 20px;
  font-size: 14px;
  color: #606266;
  cursor: pointer;
  transition: all 0.2s;
}

.back-btn:hover {
  background: #e5e7eb;
}

/* 卡片样式 */
.quote-card {
  background: #fff;
  border-radius: 12px;
  padding: 32px;
  margin-bottom: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  border: 1px solid #f1f4f9;
  position: relative;
}

.quote-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.category-pill {
  background: rgba(30, 128, 255, 0.1);
  color: #1e80ff;
  padding: 6px 14px;
  border-radius: 50px;
  font-size: 14px;
  font-weight: 500;
}

.created-time {
  color: #86909c;
  font-size: 14px;
}

.quote-content {
  font-size: 22px;
  line-height: 1.8;
  margin-bottom: 24px;
  color: #1d2129;
  font-style: italic;
  text-align: center;
  padding: 0 40px;
}

.quote-author {
  font-size: 18px;
  color: #4e5969;
  margin-bottom: 24px;
  text-align: right;
  padding-right: 40px;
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
  padding: 6px 16px;
  background: rgba(30, 128, 255, 0.1);
  color: #1e80ff;
  border-radius: 50px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.quote-tag:hover {
  background: rgba(30, 128, 255, 0.2);
}

.quote-meta {
  margin-bottom: 24px;
}

.quote-stats {
  display: flex;
  justify-content: center;
  gap: 30px;
  color: #86909c;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: color 0.2s;
}

.stat-item:hover {
  color: #1e80ff;
}

/* 引文拓展区域 */
.quote-extension {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  border: 1px solid #f1f4f9;
}

.extension-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  border-bottom: 1px solid #f1f4f9;
  padding-bottom: 15px;
}

.extension-header h3 {
  font-size: 18px;
  color: #1d2129;
  border-left: 3px solid #1e80ff;
  padding-left: 12px;
  margin: 0;
}

.extension-tabs {
  display: flex;
  gap: 10px;
}

.extension-tabs button {
  padding: 6px 15px;
  background: #f7f8fa;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.extension-tabs button:hover,
.extension-tabs button.active {
  background: #1e80ff;
  color: white;
  border-color: #1e80ff;
}

.empty-extension {
  text-align: center;
  padding: 40px 0;
  color: #86909c;
}

.empty-extension .iconfont {
  font-size: 50px;
  margin-bottom: 16px;
  color: #c9cdd4;
}

.hint {
  font-size: 14px;
  margin-top: 8px;
  color: #a8abb2;
}

/* 相关引文列表 */
.extension-content {
  padding: 15px;
}

.related-quotes h4 {
  font-size: 16px;
  margin-bottom: 15px;
  color: #1d2129;
  padding-left: 8px;
  border-left: 2px solid #1e80ff;
}

.related-quotes ul {
  list-style-type: none;
  padding: 0;
  margin: 0;
}

.related-quotes li {
  padding: 10px 0;
  border-bottom: 1px solid #f0f2f5;
}

.related-quotes li:last-child {
  border-bottom: none;
}

.related-quotes a {
  color: #1e80ff;
  text-decoration: none;
  display: block;
  padding: 8px 12px;
  border-radius: 4px;
  transition: all 0.2s;
}

.related-quotes a:hover {
  background: #f0f7ff;
  text-decoration: underline;
}

.empty-content {
  text-align: center;
  padding: 30px 0;
  color: #86909c;
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .quote-detail-container {
    padding: 0 16px;
  }
  
  .quote-card {
    padding: 24px;
  }
  
  .quote-content {
    font-size: 20px;
    padding: 0 10px;
  }
  
  .quote-author {
    padding-right: 10px;
  }
  
  .quote-tag {
    padding: 4px 12px;
  }
  
  .quote-actions {
    flex-direction: column;
    gap: 12px;
  }
  
  .action-btn {
    justify-content: center;
  }
  
  .extension-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .extension-tabs {
    width: 100%;
    justify-content: center;
    flex-wrap: wrap;
  }
}

@media (max-width: 480px) {
  .quote-content {
    font-size: 18px;
  }
  
  .quote-author {
    font-size: 16px;
  }
  
  .quote-actions {
    gap: 10px;
  }
  
  .action-btn {
    padding: 8px 16px;
    font-size: 14px;
  }
  
  .extension-tabs button {
    padding: 5px 10px;
    font-size: 12px;
  }
}
</style>
