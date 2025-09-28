<template>
    <NavBar/>

    <!-- 抖音风格动态流容器 - 确保占满整个屏幕 -->
    <div class="relative h-screen w-screen overflow-hidden bg-black p-0 m-0">
        <!-- 动态流滚动容器 -->
        <div
            ref="feedContainer"
            class="h-full w-full flex flex-col"
            @touchstart="handleTouchStart"
            @touchmove="handleTouchMove"
            @touchend="handleTouchEnd"
        >
            <!-- 动态卡片 - 全屏展示 -->
            <div
                v-for="(dynamic, index) in dynamicList"
                :key="dynamic.id"
                :class="['absolute inset-0', index === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0']"
                :style="{
                    transform: index === currentIndex ? 'translateY(0)' :
                               index < currentIndex ? 'translateY(-100%)' : 'translateY(100%)',
                    transition: 'transform 0.3s ease-out, opacity 0.3s ease-out'
                }"
            >
                <!-- 动态内容区 - 确保占满屏幕 -->
                <div class="h-full w-full flex" >
                    <!-- 左侧主要内容区 - 占满剩余空间 -->
                    <div class="flex-1 overflow-hidden relative w-full h-full flex flex-col">
                        <!-- 中间引文详情区域 - 核心内容区 
                             添加动态位移: 当评论区显示且导航栏可见时上移，距离等于评论区高度(60vh)
                        -->
                        <div class="flex-1 flex items-center justify-center z-10 px-6 py-12 md:px-12 relative"
                             :style="showComments ? { 
                                 transform: 'translateY(-30vh)',
                                 transition: 'transform 0.3s ease-out'
                             } : ''">
                     

                            <!-- 可自定义宽度的内容容器 -->
                            <div :style="{
                                width: '80%',
                                maxWidth: contentMaxWidth,
                                transition: 'max-width 0.2s ease'
                             }"
                                 class="mx-auto relative z-10">
                                <!-- 加载状态 -->
                                <div v-if="loadingQuoteDetail" class="flex justify-center items-center h-64">
                                    <div class="w-10 h-10 border-4 border-purple-400 border-t-transparent rounded-full animate-spin"></div>
                                </div>

                                <!-- 引文详情内容 -->
                                <div v-else-if="currentQuote" class="space-y-8 text-white transition-all duration-500 animate-fadeIn"
                                @click="handleQuoteClick(currentQuote.id)">
                                    <div class="py-4 sm:py-6 lg:py-10 border-b">
                                        <div class="text-lg sm:text-xl md:text-2xl font-serif italic text-center whitespace-pre-wrap leading-relaxed">
                                            {{ currentQuote?.content }}
                                        </div>
                                        <div class="mt-4 sm:mt-6 text-center">
                                            ——
                                            <span v-if="currentQuote?.author">{{ currentQuote?.author + ' ' }}</span>
                                            <span v-if="currentQuote?.source && currentQuote?.source">·</span>
                                            <span v-if="currentQuote?.source">《{{ currentQuote?.source }}》</span>
                                        </div>
                                    </div>

                                </div>

                                <!-- 加载失败 -->
                                <div v-else class="text-center text-white py-16 max-w-md mx-auto">
                                    <div class="w-16 h-16 bg-red-600/20 rounded-full flex items-center justify-center mb-6 mx-auto">
                                        <i class="iconfont icon-error text-2xl text-red-400"></i>
                                    </div>
                                    <h3 class="text-lg font-medium mb-2">无法加载引文详情</h3>
                                    <p class="text-gray-400 text-sm mb-4">请检查网络连接后重试</p>
                                    <button
                                        @click="fetchQuoteDetail(dynamic.targetId)"
                                        class="px-4 py-2 bg-purple-600/30 hover:bg-purple-600/50 text-purple-200 rounded-full text-sm transition-all duration-300"
                                    >
                                        重试
                                    </button>
                                </div>
                            </div>
                        </div>

                        <!-- 底部内容区 -->
                        <div class="absolute bottom-0 left-0 right-0 px-4 py-4 pb-20 text-white" v-if="!hiddenNav">
                            <!-- 用户名和操作 -->
                            <div class="flex items-center mb-2">
                                <div
                                    class="w-8 h-8 rounded-full overflow-hidden border-2 border-white mr-2"
                                >
                                    <img
                                        :src="dynamic.actorAvatar || 'https://picsum.photos/id/237/200'"
                                        alt="用户头像"
                                        class="w-full h-full object-cover"
                                    >
                                </div>
                                <span class="font-medium">{{ dynamic.actorName }}</span>
                            </div>
                            <p class="text-xs text-gray-300">
                                {{ dynamic.contentSummary }}
                            </p>
                            <!-- 标签 -->
                            <div class="flex flex-wrap">
                                        <span
                                            v-for="tag in currentQuote?.tags"
                                            :key="tag.id"
                                            class="px-1 py-1.5 text-purple-200 text-xs md:text-sm "
                                        >
                                            #{{ tag.name }}
                                        </span>
                            </div>
                            <!-- 时间信息 -->
                            <p class="text-xs text-gray-300">
                                {{ formatDateTime(dynamic.eventTime) }}
                            </p>
                        </div>
                    </div>

                    <!-- 右侧互动区 -->
                    <div class="absolute right-0 bottom-0 w-14 flex flex-col items-center justify-end pb-16 space-y-6 z-20" v-if="!hiddenNav">
                        <!-- 头像 -->
                        <div
                            class="w-10 h-10 rounded-full overflow-hidden border-2 border-white"
                            @click.stop="navigateToUserProfile(dynamic.actorId)"
                        >
                            <img
                                :src="dynamic.actorAvatar || 'http://82.157.246.233/api/public/oss/files?fileKey=k2025-26i1q0Ga5wwxHKUkRW23xmb62PZgdFUl57v6O'"
                                alt="用户头像"
                                class="w-full h-full object-cover"
                            >
                        </div>

                        <!-- 点赞按钮 -->
                        <button class="flex flex-col items-center text-white"
                        @click.stop="toggleLike">
                            <div class="w-10 h-10 flex items-center justify-center text-2xl">
                                 <i v-if="!currentQuote?.isLiked" class="iconfont icon-dianzan transition-all duration-300"></i>
                                <i v-else class="iconfont icon-dianzan1 text-red-600 transition-all duration-300"
                                    :class="{ 'like-animation': currentQuote.justLiked }"
                                                @animationend="currentQuote.justLiked = false"
                                ></i>
                            </div>
                            <span class="text-xs mt-1 transition-all duration-300"
                                                :class="{ 'text-red-600': currentQuote?.isLiked }"
                            >{{ currentQuote?.likeCount || 0 }}</span>
                        </button>

                        <!-- 收藏按钮 -->
                        <button class="flex flex-col items-center text-white"
                        @click.stop.prevent="handleFavoriteClick">
                            <div class="w-10 h-10 flex items-center justify-center text-2xl">
                                <i v-if="!currentQuote?.isFavorited" class="iconfont  icon-shoucang"></i>
                                <i v-else class="iconfont icon-shoucang1 text-amber-500"></i>
                            </div>
                            <span class="text-xs mt-1">{{ currentQuote?.favoriteCount || 0 }}</span>
                            
                        </button>
                        
                        <!-- 评论按钮 -->
                        <button class="flex flex-col items-center text-white"
                        @click.stop="openComments">
                            <div class="w-10 h-10 flex items-center justify-center text-2xl">
                                <i class="iconfont icon-pinglun"></i>
                            </div>
                            <span class="text-xs mt-1">{{ totalCommentCount || 0 }}</span>
                        </button>

                        <!-- 分享按钮 -->
                        <button class="flex flex-col items-center text-white"
                          @click.stop="showShareModal = true"
                        >
                            <div class="w-10 h-10 flex items-center justify-center text-2xl">
                                <i class="iconfont icon-a-xianxingfenxiang"></i>
                            </div>
                        </button>

                        <!-- 更多按钮 -->
                        <button class="flex flex-col items-center text-white" @click="handleMoreClick">
                            <div class="w-10 h-10 flex items-center justify-center">
                                <i class="iconfont icon-gengduo text-xl"></i>
                            </div>
                        </button>
                    </div>
                </div>
            </div>

            <!-- 加载状态 -->
            <div v-if="loading && dynamicList.length === 0" class="absolute inset-0 flex flex-col items-center justify-center bg-black">
                <div class="w-10 h-10 border-4 border-white border-t-red-500 rounded-full animate-spin"></div>
                <p class="mt-3 text-white text-sm">加载中...</p>
            </div>

            <!-- 加载更多提示 -->
            <div v-if="loading && dynamicList.length > 0" class="absolute bottom-20 left-1/2 transform -translate-x-1/2 flex flex-col items-center">
                <div class="w-8 h-8 border-4 border-white border-t-red-500 rounded-full animate-spin"></div>
            </div>

            <!-- 空状态 -->
            <div v-if="!loading && dynamicList.length === 0" class="absolute inset-0 bg-black flex flex-col items-center justify-center text-center p-6">
                <div class="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mb-4">
                    <i class="iconfont icon-kongshuju text-white text-2xl"></i>
                </div>
                <h3 class="text-lg font-medium text-white mb-2">还没有关注的人</h3>
                <router-link to="/quotes" class="text-red-500 hover:underline flex items-center mt-2">
                    <span>去发现更多内容</span>
                    <i class="fa fa-arrow-right ml-1"></i>
                </router-link>
            </div>
        </div>

        <!-- 刷新提示 -->
        <div v-if="pullDownProgress > 0" class="absolute top-16 left-1/2 transform -translate-x-1/2 flex flex-col items-center">
            <div class="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin" :style="{ opacity: pullDownProgress / 100 }"></div>
            <p class="mt-2 text-white text-sm" :style="{ opacity: pullDownProgress / 100 }">
                {{ pullDownProgress > 70 ? '松开刷新' : '下拉刷新' }}
            </p>
        </div>

        <!-- 评论区 - 抖音风格侧边滑出（下半屏） -->
        <div 
            v-if="showComments" 
            class="fixed inset-0 bg-black bg-opacity-70 z-50 transition-opacity duration-300"
             @click="closeComments"
        >
            <!-- 评论区容器 - 仅占屏幕下半部分 -->
            <div 
                class="absolute right-0 bottom-0 w-full max-w-md bg-gray-900 text-white transform transition-transform 
                duration-300 ease-out h-[60vh] rounded-t-2xl shadow-[0_-2px_10px_rgba(0,0,0,0.3)]"
                :class="{ 'translate-y-0': showComments, 'translate-y-full': !showComments }"
                @click.stop
            >
                <!-- 评论区头部 -->
                <div class="border-b border-gray-800 px-4 py-3 flex items-center justify-between">
                    <h3 class="font-medium">评论 ({{ totalCommentCount || 0 }})</h3>
                    <button @click="closeComments" class="text-gray-400 hover:text-white">
                        <i class="iconfont icon-guanbi text-xl"></i>
                    </button>
                </div>

                <!-- 评论列表区域 - 调整高度以适应下半屏 -->
                <div class="h-[calc(100%-110px)] overflow-y-auto px-4 py-2">
                    <div v-if="comments.length > 0" class="space-y-4">
                        <div 
                            v-for="comment in comments" 
                            :key="comment.commentId"
                            class="py-3 border-b border-gray-800 last:border-0"
                        >
                            <div class="flex gap-3">
                                <img 
                                    :src="comment.user.avatarUrl || 'https://picsum.photos/id/237/200'" 
                                    alt="用户头像"
                                    class="w-8 h-8 rounded-full object-cover flex-shrink-0"
                                >
                                <div class="flex-1 min-w-0">
                                    <div class="flex items-baseline gap-2">
                                        <span class="font-medium text-sm">{{ comment.user.nickname || '匿名用户' }}</span>
                                        <span class="text-gray-400 text-xs">{{ formatDateTime(comment.createdTime) }}</span>
                                    </div>
                                    <p class="text-sm mt-1 text-gray-200 whitespace-pre-wrap">{{ comment.content }}</p>
                                    
                                    <!-- 评论操作 -->
                                    <div class="flex items-center gap-4 mt-2">
                                        <button 
                                            class="flex items-center gap-1 text-gray-400 hover:text-red-500 text-xs transition-colors"
                                            :class="{ 'text-red-500': comment.like }"
                                            @click.stop="toggleCommentLike(comment.commentId)"
                                        >
                                            <i v-if="!comment.like" class="iconfont icon-icon"></i>
                                            <i v-else class="iconfont icon-icon fill-red"></i>
                                            <span>{{ comment.likeCount || 0 }}</span>
                                        </button>
                                        <button 
                                            class="flex items-center gap-1 text-gray-400 hover:text-blue-400 text-xs transition-colors"
                                            @click.stop="enterReplyMode(comment)"
                                        >
                                            <i class="iconfont icon-huifu"></i>
                                            <span>回复</span>
                                        </button>
                                    </div>
                                    
                                    <!-- 回复列表 -->
                                    <div class="mt-3 ml-2 space-y-3 pl-3 border-l-2 border-gray-700">
                                        <div 
                                            v-for="reply in comment.replyList" 
                                            :key="reply.replyId"
                                            class="bg-gray-800/50 rounded-lg p-2"
                                        >
                                            <div class="flex gap-2">
                                                <img 
                                                    :src="reply.user.avatarUrl || 'https://picsum.photos/id/237/200'" 
                                                    alt="用户头像"
                                                    class="w-6 h-6 rounded-full object-cover flex-shrink-0"
                                                >
                                                <div class="flex-1 min-w-0">
                                                    <div class="flex flex-wrap gap-1.5 items-center">
                                                        <span class="font-medium text-xs">{{ reply.user.nickname || '匿名用户' }}</span>
                                                        <span v-if="reply.repliedNickname" class="text-xs text-gray-400">
                                                            回复 <span class="text-blue-400">@{{ reply.repliedNickname }}</span>
                                                        </span>
                                                    </div>
                                                    <p class="text-xs mt-1 text-gray-300 whitespace-pre-wrap">{{ reply.content }}</p>
                                                    
                                                    <!-- 回复操作 -->
                                                    <div class="flex items-center gap-4 mt-1.5">
                                                        <button 
                                                            class="flex items-center gap-1 text-gray-400 hover:text-red-500 text-xs transition-colors"
                                                            :class="{ 'text-red-500': reply.liked }"
                                                            @click.stop="toggleReplyLike(reply.replyId)"
                                                        >
                                                            <i v-if="!reply.liked" class="iconfont icon-icon"></i>
                                                            <i v-else class="iconfont icon-icon fill-red"></i>
                                                            <span>{{ reply.likeCount || 0 }}</span>
                                                        </button>
                                                        <button 
                                                            class="flex items-center gap-1 text-gray-400 hover:text-blue-400 text-xs transition-colors"
                                                            @click.stop="enterReplyMode(comment, reply)"
                                                        >
                                                            <i class="iconfont icon-huifu"></i>
                                                            <span>回复</span>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <!-- 加载更多回复 -->
                                        <button 
                                            v-if="comment.replyCount > (comment.replyList?.length || 0)"
                                            class="text-blue-400 text-xs hover:underline w-full text-center py-1"
                                            @click.stop="loadMoreReplies(comment.commentId)"
                                            :disabled="loadingMoreReplies[comment.commentId]"
                                        >
                                            {{ loadingMoreReplies[comment.commentId] ? '加载中...' : `查看更多回复 (${comment.replyCount - (comment.replyList?.length || 0)})` }}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <!-- 加载更多评论 -->
                        <div v-if="hasMoreComments" class="py-4 text-center">
                            <button 
                                class="px-4 py-2 border border-gray-700 rounded-full text-sm text-gray-300 hover:bg-gray-800 transition-colors"
                                @click.stop="loadMoreComments"
                                :disabled="loadingMoreComments"
                            >
                                {{ loadingMoreComments ? '加载中...' : '加载更多评论' }}
                            </button>
                        </div>
                    </div>
                    
                    <!-- 无评论状态 -->
                    <div v-else class="py-12 text-center">
                        <i class="iconfont icon-kongshuju text-4xl text-gray-700 mb-3"></i>
                        <p class="text-gray-400 text-sm">还没有评论，快来抢沙发吧</p>
                    </div>
                </div>
                
                <!-- 评论输入区 -->
                <div class="absolute bottom-0 left-0 right-0 px-4 py-3 border-t border-gray-800 bg-gray-900">
                    <div v-if="!isReplyMode" class="relative">
                        <textarea
                            v-model="newComment"
                            placeholder="添加评论..."
                            rows="1"
                            class="w-full bg-gray-800 border border-gray-700 rounded-full px-4 py-2 pr-12 text-sm focus:outline-none focus:border-purple-500 resize-none text-white"
                            @input="autoResize"
                            ref="commentInput"
                        ></textarea>
                        <button 
                            class="absolute right-2 top-1/2 transform -translate-y-1/2 text-purple-400 hover:text-purple-300 disabled:opacity-50"
                            :disabled="!newComment.trim() || submittingComment"
                            @click.stop="submitComment"
                        >
                            <span class="text-sm font-medium">{{ submittingComment ? '发送中...' : '发送' }}</span>
                        </button>
                    </div>
                    
                    <!-- 回复模式 -->
                    <div v-else class="relative">
                        <div class="flex items-center gap-2 mb-2 text-xs text-gray-400">
                            <span>回复 @{{ replyToUser.nickname || '用户' }}</span>
                            <button @click.stop="cancelReply" class="text-gray-500 hover:text-gray-300">取消</button>
                        </div>
                        <textarea
                            v-model="newComment"
                            placeholder="写下你的回复..."
                            rows="1"
                            class="w-full bg-gray-800 border border-gray-700 rounded-full px-4 py-2 pr-12 text-sm focus:outline-none focus:border-purple-500 resize-none text-white"
                            @input="autoResize"
                            ref="commentInput"
                        ></textarea>
                        <button 
                            class="absolute right-2 top-1/2 transform -translate-y-1/2 text-purple-400 hover:text-purple-300 disabled:opacity-50"
                            :disabled="!newComment.trim() || submittingComment"
                            @click.stop="submitReply"
                        >
                            <span class="text-sm font-medium">{{ submittingComment ? '发送中...' : '回复' }}</span>
                        </button>
                    </div>
                </div>
                </div>
            </div>
        </div>
    
    <MobileBottomNav v-if="!hiddenNav"/>
    <ShareLink
            v-if="showShareModal"
            :visible="showShareModal"
            :quote="currentQuote"
            @close="showShareModal = false"
        />
    <!-- 收藏组件 - 适配重构后的组件 -->
    <FavoritePanel
        :triggerFavorite="showFavoritePanel"
        :currentItem="selectedQuote"
        :favoriteFolders = "favoriteFolders"
        :successAddToFolder = "successAddToFolder"
        @close="closeFavoritePanel"
        @addToFolder="handleAddToFolder"
        @createFolder="handleCreateFolder"
        @goToFavorites="goToFavorites"
        @updateTriggerFavorite="resetShowFavoritePanel"
    />
</template>
<script setup>
import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue';
import axios from '@/api'
import { showToast } from '@/utils/toast'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import NavBar from "@/components/NavBar.vue";
import MobileBottomNav from "@/components/MobileBottomNav.vue";
import FavoritePanel from '@/components/FavoritePanel.vue'
import ShareLink from '@/components/ShareLink.vue'
const store = useStore()
const router = useRouter()

// 动态列表数据
const dynamicList = ref([]);
const loading = ref(false);
const page = ref(1);
const size = ref(5);
const sortType = ref(0); // 0: 时间倒序, 1: 智能排序
const hasMore = ref(true);
const showShareModal = ref(false)

// 引文详情相关
const currentQuote = ref(null);
const loadingQuoteDetail = ref(false);

// 抖音风格滚动相关变量
const feedContainer = ref(null);
const currentIndex = ref(0);
const startY = ref(0);
const currentY = ref(0);
const isDragging = ref(false);
const pullDownProgress = ref(0);
const isAnimating = ref(false);

// 收藏相关
const showFavoritePanel = ref(false) // 控制收藏面板显示
const favoriteFolders = ref([])
const selectedQuote = ref(null)
const folderLoading = ref(false)
const defaultFolderId = ref('')
const successAddToFolder = ref(false)

// 评论相关变量
const showComments = ref(false);
const comments = ref([]);
const newComment = ref('');
const totalCommentCount = ref(0);
const commentPage = ref(1);
const commentPageSize = ref(5);
const hasMoreComments = ref(true);
const loadingMoreComments = ref(false);
const submittingComment = ref(false);
const commentInput = ref(null);

const hiddenNav = ref(false)
const contentMaxWidth = ref('64rem')
// 回复相关变量
const isReplyMode = ref(false);
const replyToCommentId = ref(null);
const replyToReplyId = ref(null);
const replyToUser = ref({});
const loadingMoreReplies = ref({});
// 打开评论区
const openComments = async () => {
    showComments.value = true;
    await fetchComments(true);
    hiddenNav.value = true;  // 隐藏底部导航栏
};
// 关闭评论区
const closeComments = () => {
    showComments.value = false;
    hiddenNav.value = false;  // 显示底部导航栏
    isReplyMode.value = false; // 同时退出回复模式
    replyToCommentId.value = null;
    replyToReplyId.value = null;
    replyToUser.value = {};
    newComment.value = '';
};
const handleMoreClick = () => { 
    showToast('功能开发中...');
};
const handleQuoteClick = (quoteId) => { 
    router.push(`/quotes/${quoteId}`)
};
// 格式化时间
const formatDateTime = (dateString) => {
    const options = {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    }
    return new Date(dateString).toLocaleString('zh-CN', options).replace(/\//g, '-')
}

// 自动调整文本框高度
const autoResize = () => {
    if (commentInput.value) {
        commentInput.value.style.height = 'auto';
        // 限制最大高度为3行
        const maxHeight = 3 * 24; // 假设一行高度约为24px
        const scrollHeight = commentInput.value.scrollHeight;
        commentInput.value.style.height = `${Math.min(scrollHeight, maxHeight)}px`;
    }
}

// 获取引文详情
const fetchQuoteDetail = async (quoteId) => {
    if (!quoteId) return;

    loadingQuoteDetail.value = true;
    try {
        const response = await axios.get(`/quote/detail/${quoteId}`)
        if (response.data.code === 200) {
            currentQuote.value = {
                ...response.data.data,
                tags: Array.isArray(response.data.data.tags) ? response.data.data.tags : []
            }
            if (store.state.user) {
                await Promise.all([
                    fetchFavoriteStatus(),
                    fetchLikeStatus(),
                    fetchFavoriteCountsForQuote(),
                    fetchComments(true),
                ])
            }
            console.log('newQuotes', currentQuote)
        } else {
            showToast('加载引文详情失败')
            currentQuote.value = null;
        }
    } catch (error) {
        console.error('加载引文详情失败:', error)
        currentQuote.value = null;
        throw error
    } finally {
        loadingQuoteDetail.value = false;
    }
}

// 获取评论列表
const fetchComments = async (reset = false) => {
    if (!currentQuote.value || submittingComment.value) return;
    if (reset) {
        commentPage.value = 1;
        comments.value = [];
        hasMoreComments.value = true;
    }
    
    if (!hasMoreComments.value) return;

    loadingMoreComments.value = true;
    try {
        const response = await axios.get('/comment/list', {
            params: {
                postId: currentQuote.value.id,
                page: commentPage.value,
                size: commentPageSize.value,
                sortType: 'time'
            }
        });

        if (response.data.code === 200) {
            console.log('获取评论列表成功:', response.data)
            const data = response.data.data || {};
            const records = data.records || [];
            totalCommentCount.value = data.total || 0;

            // 初始化回复相关状态
            records.forEach(comment => {
                if (!loadingMoreReplies.value[comment.commentId]) {
                    loadingMoreReplies.value[comment.commentId] = false;
                }
                if (!comment.replyList) {
                    comment.replyList = [];
                }
            });

            comments.value.push(...records);
            hasMoreComments.value = comments.value.length < totalCommentCount.value;
            commentPage.value++;
        } else {
            showToast('加载评论失败');
        }
    } catch (error) {
        console.error('加载评论失败:', error);
        showToast('加载评论失败，请重试');
    } finally {
        loadingMoreComments.value = false;
    }
};

// 提交评论
const submitComment = async () => {
    if (!store.state.user) {
        showToast('请先登录');
        return router.push('/login');
    }

    const content = newComment.value.trim();
    if (!content) {
        showToast('评论内容不能为空');
        return;
    }

    submittingComment.value = true;
    try {
        const response = await axios.post('/comment/create', {
            content,
            postId: currentQuote.value.id
        });

        if (response.data.code === 200) {
            showToast('评论成功');
            newComment.value = '';
            // 重置输入框高度
            if (commentInput.value) {
                commentInput.value.style.height = 'auto';
            }
            submittingComment.value = false;
            // 构造新的评论对象
            const newCommentObj = {
                commentId: response.data.data,
                content,
                user: {
                    id: store.state.user.id,
                    nickname: store.state.user.nickname,
                    avatarUrl: store.state.user.avatarUrl
                },
                rootId: response.data.data,
                createdTime: new Date().toISOString(),
            };
            comments.value.unshift(newCommentObj);
            console.log('comments', comments);
        } else {
            showToast(response.data.message || '评论失败');
        }
    } catch (error) {
        console.error('提交评论失败:', error);
        showToast(error.response?.data?.message || '评论失败，请重试');
    } finally {
        submittingComment.value = false;
    }
};

// 进入回复模式
const enterReplyMode = (comment, reply = null) => {
    if (!store.state.user) {
        showToast('请先登录');
        return router.push('/login');
    }

    isReplyMode.value = true;
    replyToCommentId.value = comment.commentId;
    
    if (reply) {
        replyToReplyId.value = reply.replyId;
        replyToUser.value = {
            nickname: reply.user.nickname,
            userId: reply.userId
        };
    } else {
        replyToReplyId.value = null;
        replyToUser.value = {
            nickname: comment.user.nickname,
            userId: comment.userId
        };
    }

    // 聚焦到输入框
    nextTick(() => {
        if (commentInput.value) {
            commentInput.value.focus();
        }
    });
};

// 取消回复
const cancelReply = () => {
    isReplyMode.value = false;
    replyToCommentId.value = null;
    replyToReplyId.value = null;
    replyToUser.value = {};
    newComment.value = '';
    // 重置输入框高度
    if (commentInput.value) {
        commentInput.value.style.height = 'auto';
    }
};

// 提交回复
const submitReply = async () => {
    if (!store.state.user) {
        showToast('请先登录');
        return router.push('/login');
    }

    const content = newComment.value.trim();
    if (!content) {
        showToast('回复内容不能为空');
        return;
    }

    submittingComment.value = true;
    try {
        const response = await axios.post('/comment/create', {
            parentId: replyToCommentId.value,
            repliedId: replyToReplyId.value,
            content,
            postId: currentQuote.value.id,
            repliedUserId: replyToUser.value.userId
        });

        if (response.data.code === 200) {
            showToast('回复成功');
            submittingComment.value = false;
            // 获取被回复的评论
            const replyToComment = comments.value.find(comment => comment.commentId === replyToCommentId.value);
            // 添加到当前评论的回复列表中
            // 构造回复对象
            const reply = {
                replyId: response.data.data,
                content: content,
                createdTime: Date.now(),
                user: store.state.user,
            };
            const replyList = replyToComment.replyList || [];
            if (replyList.length === 0) {
                loadMoreReplies(replyToComment.commentId)
            } else { 
              replyList.push(reply);
            }
            cancelReply();
        } else {
            showToast(response.data.message || '回复失败');
        }
    } catch (error) {
        console.error('提交回复失败:', error);
        showToast(error.response?.data?.message || '回复失败，请重试');
    } finally {
        submittingComment.value = false;
    }
};

// 切换评论点赞状态
const toggleCommentLike = async (commentId) => {
    if (!store.state.user) {
        showToast('请先登录')
        return router.push('/login')
    }

    const comment = comments.value.find(c => c.commentId === commentId)
    if (!comment) return

    const wasLiked = comment.like
    comment.like = !wasLiked
    comment.likeCount = wasLiked
        ? Math.max(0, (comment.likeCount || 0) - 1)
        : (comment.likeCount || 0) + 1

    try {
        const response = await axios.post(`/comment/${commentId}/like`)
        if (response.data.code !== 200) throw new Error()
    } catch (error) {
        comment.like = wasLiked
        comment.likeCount = wasLiked
            ? (comment.likeCount || 0) + 1
            : Math.max(0, (comment.likeCount || 0) - 1)
        showToast('点赞操作失败')
    }
};

// 切换回复点赞状态
const toggleReplyLike = async (replyId) => {
    if (!store.state.user) {
        showToast('请先登录')
        return router.push('/login')
    }

    let targetReply = null
    for (const comment of comments.value) {
        targetReply = comment.replyList?.find(r => r.replyId === replyId)
        if (targetReply) break
    }
    if (!targetReply) return

    const wasLiked = targetReply.liked
    targetReply.liked = !wasLiked
    targetReply.likeCount = wasLiked
        ? Math.max(0, (targetReply.likeCount || 0) - 1)
        : (targetReply.likeCount || 0) + 1

    try {
        const response = await axios.post(`/comment/${replyId}/like`)
        if (response.data.code !== 200) {
            targetReply.liked = wasLiked
            targetReply.likeCount = wasLiked
                ? (targetReply.likeCount || 0) + 1
                : Math.max(0, (targetReply.likeCount || 0) - 1)
        }
    } catch (error) {
        targetReply.liked = wasLiked
        targetReply.likeCount = wasLiked
            ? (targetReply.likeCount || 0) + 1
            : Math.max(0, (targetReply.likeCount || 0) - 1)
        showToast('点赞操作失败')
    }
}

// 加载更多回复
const loadMoreReplies = async (commentId) => {
    if (loadingMoreReplies.value[commentId]) return;

    const commentIndex = comments.value.findIndex(item => item.commentId === commentId);
    if (commentIndex === -1) return;

    const comment = comments.value[commentIndex];

    const currentReplyCount = comment.replyList?.length || 0;
 
    loadingMoreReplies.value[commentId] = true;
    try {
        const response = await axios.get('/comment/replies', {
            params: {
                commentId,
                page: Math.floor(currentReplyCount / 5) + 1,
                size: commentPageSize.value
            }
        });

        if (response.data.code === 200) {
            const newReplies = response.data.data?.records || [];
            if (!comment.replyList || comment.replyList.length < 5) comment.replyList = []
            comment.replyList.push(...newReplies)
        } else {
            showToast('加载回复失败');
        }
    } catch (error) {
        console.error('加载更多回复失败:', error);
        showToast('加载回复失败，请重试');
    } finally {
        loadingMoreReplies.value[commentId] = false;
    }
};

// 加载更多评论
const loadMoreComments = async () => {
    if (loadingMoreComments.value) return;
    await fetchComments();
};

// 获取动态列表数据
const fetchDynamicList = async (reset = false) => {
    if (loading.value) return;

    if (reset) {
        page.value = 1;
        dynamicList.value = [];
        hasMore.value = true;
    }

    if (!hasMore.value) return;

    loading.value = true;
    try {
        const response = await axios.get('/feed/list', {
            params: {
                page: page.value,
                size: size.value,
                sortType: sortType.value
            }
        });

        if (response.data.code === 200) {
            const data = response.data.data || {};
            const records = response.data.data.list || [];
            if (reset) {
                dynamicList.value = records;
            } else {
                dynamicList.value.push(...records);
            }

            hasMore.value = dynamicList.value.length < data.total;
            page.value++;

            // 如果是首次加载，获取第一个引文详情
            if (dynamicList.value.length > 0 && !currentQuote.value) {
                await fetchQuoteDetail(dynamicList.value[0].targetId);
            }
            console.log('dynamicList:', dynamicList.value);
        } else {
            showToast('加载动态失败');
        }
    } catch (error) {
        console.error('加载动态列表失败:', error);
        showToast('加载失败，请重试');
    } finally {
        loading.value = false;
    }
};

// 下拉刷新
const refreshFeed = async () => {
    pullDownProgress.value = 0;
    await fetchDynamicList(true);
    showToast('刷新成功');
};

// 处理触摸开始
const handleTouchStart = (e) => {
    if (isAnimating.value) return;
    isDragging.value = true;
    startY.value = e.touches[0].clientY;
    currentY.value = startY.value;
};

// 处理触摸移动
const handleTouchMove = (e) => {
    if (!isDragging.value) return;
    currentY.value = e.touches[0].clientY;
    
    // 计算下拉刷新进度
    if (currentIndex.value === 0 && currentY.value > startY.value) {
        const diff = currentY.value - startY.value;
        pullDownProgress.value = Math.min(diff * 0.8, 100);
    }
};

// 处理触摸结束
const handleTouchEnd = async () => {
    if (!isDragging.value) return;
    isDragging.value = false;

    // 下拉刷新
    if (currentIndex.value === 0 && pullDownProgress.value > 70) {
        await refreshFeed();
        return;
    }

    pullDownProgress.value = 0;

    const diff = currentY.value - startY.value;
    
    // 上滑切换到下一个
    if (diff < -50 && currentIndex.value < dynamicList.value.length - 1) {
        await switchDynamic(currentIndex.value + 1);
    } 
    // 下滑切换到上一个
    else if (diff > 50 && currentIndex.value > 0) {
        await switchDynamic(currentIndex.value - 1);
    }
};

// 切换动态
const switchDynamic = async (index) => {
    if (isAnimating.value || index < 0 || index >= dynamicList.value.length) return;

    isAnimating.value = true;
    currentIndex.value = index;
    
    // 预加载下一个动态的引文详情
    if (index === dynamicList.value.length - 2 && hasMore.value) {
        fetchDynamicList();
    }

    // 加载当前动态的引文详情
    await fetchQuoteDetail(dynamicList.value[index].targetId);
    isAnimating.value = false;
};

// 切换点赞状态
const toggleLike = async () => {
    if (!store.state.user) {
        showToast('请先登录')
        return router.push('/login')
    }
    if (!currentQuote.value) return

    const wasLiked = currentQuote.value.isLiked

    if (!wasLiked) { 
        // 点赞时添加动画标记
        currentQuote.value.justLiked = true;
    }
    currentQuote.value.isLiked = !wasLiked
    currentQuote.value.likeCount = wasLiked
        ? Math.max(0, (currentQuote.value.likeCount || 0) - 1)
        : (currentQuote.value.likeCount || 0) + 1

    try {
        const response = await axios.post('/like/toggle', {
            userId: currentQuote.value.createdId,
            operatorUserId: store.state.user.id,
            entityType: 0,
            entityId: String(currentQuote.value.id),
            content: currentQuote.value.content
        })

        if (response.data.code !== 200) {
            currentQuote.value.isLiked = wasLiked
            currentQuote.value.likeCount = wasLiked
                ? (currentQuote.value.likeCount || 0) + 1
                : Math.max(0, (currentQuote.value.likeCount || 0) - 1)
            showToast('操作失败')
        }
    } catch (error) {
        currentQuote.value.isLiked = wasLiked
        currentQuote.value.likeCount = wasLiked
            ? (currentQuote.value.likeCount || 0) + 1
            : Math.max(0, (currentQuote.value.likeCount || 0) - 1)
        showToast(error.response.data.message || '操作失败')
    }
}

// 收藏相关
const resetShowFavoritePanel = () => {
    showFavoritePanel.value = false
}
const handleFavoriteClick = async () => {
    if (!store.state.user) {
        showToast('请先登录')
        return router.push('/login')
    }
    if (currentQuote.value.isFavorited) {
        // 取消收藏
        await cancelFavorite()
    } else {
        await fetchFavoriteFolders();
        await handleAddToFolder(currentQuote,defaultFolderId.value, true)
    }
}

const fetchFavoriteFolders = async () => {
    folderLoading.value = true
    try {
        const response = await axios.get(`/favorite/folder/list`, {
            params: {
                userId: store.state.user.id,
                type: 0  // 引文
            }
        })
        if (response.data.code === 200) {
            const data = response.data.data
            // 获取默认收藏夹对象
            const d = data.find(f => f.isDefault === 1)
            defaultFolderId.value = d.id
            // 移除默认收藏夹
            favoriteFolders.value = data.filter(f => f.isDefault !== 1)
        } else {
            showToast('获取收藏夹失败')
        }
    } catch (error) {
        console.error('获取收藏夹失败:', error)
        showToast('获取收藏夹失败，请重试')
    } finally {
        folderLoading.value = false
    }
}

const fetchFavoriteStatus = async () => {
    try {
        const response = await axios.post('/favorite/status', [currentQuote.value.id], {
            params: { userId: store.state.user.id }
        })
        if (response.data.code === 200) {
            const statusMap = new Map(
                Object.entries(response.data.data).map(([qId, favorited]) => [Number(qId), Boolean(favorited)])
            )
            currentQuote.value.isFavorited = statusMap.get(currentQuote.value.id) || false
        }
    } catch (error) {
        console.error('获取收藏状态失败:', error)
    }
}

const fetchFavoriteCountsForQuote = async () => {
    try {
        const response = await axios.post('/favorite/quote/count', [currentQuote.value.id])
        if (response.data.code === 200) {
            currentQuote.value.favoriteCount = response.data.data[currentQuote.value.id] || 0
        }
    } catch (error) {
        console.error('获取收藏数量失败:', error)
    }
}
const handleAddToFolder = async (quote, folderId, isDefault = false) => {
    try {
        // 乐观更新
        if (isDefault) {
            currentQuote.value.isFavorited = true
            currentQuote.value.favoriteCount = (currentQuote.value.favoriteCount || 0) + 1
            showFavoritePanel.value = true
        }
        const response = await axios.post('/favorite/add', null, {
            params: {
                userId: Number(store.state.user.id),
                type: 0,
                folderId,
                quoteId: currentQuote.value.id
            }
        });

        if (response.data.code === 200) {
            // 显示收藏面板
            selectedQuote.value = currentQuote.value
            console.log("添加成功")
        } else {
            showToast(response.data.message || '收藏失败')
            // 回滚
            if (isDefault) {
                currentQuote.value.isFavorited = false
                currentQuote.value.favoriteCount = (currentQuote.value.favoriteCount > 0) ? (currentQuote.value.favoriteCount - 1) : 0
            }

        }
    } catch (error) {
        // 回滚
        if (isDefault) {
            currentQuote.value.isFavorited = false
            currentQuote.value.favoriteCount = (currentQuote.value.favoriteCount > 0) ? (currentQuote.value.favoriteCount - 1) : 0
        }

        console.error('添加到收藏夹失败:', error)
        showToast('收藏失败，请重试')
    }
}

const handleCreateFolder = async (quote,folderName) => {
    folderLoading.value = true
    try {
        const response = await axios.post('/favorite/folder/create', null,{
            params: {
                userId: Number(store.state.user.id),
                folderName: folderName
            }
        })

        if (response.data.code === 200) {
            const folderId = response.data.data.id
            await handleAddToFolder(currentQuote,folderId)
            successAddToFolder.value = true
            await fetchFavoriteFolders()
        } else {
            showToast(response.data.message || '创建收藏夹失败')
        }
    } catch (error) {
        console.error('创建收藏夹失败:', error)
        showToast('创建收藏夹失败，请重试')
    } finally {
        folderLoading.value = false
    }
}

const cancelFavorite = async () => {
    try {
        const response = await axios.post('/favorite/remove', null, {
            params: {  // 使用 `params` 发送 URL 查询参数
                userId: Number(store.state.user.id),
                quoteId: currentQuote.value.id
            }
        });
        if (response.data.code === 200) {
            showToast('已取消收藏')
            currentQuote.value.isFavorited = false
            currentQuote.value.favoriteCount = Math.max(0, (currentQuote.value.favoriteCount || 0) - 1)

        } else {
            showToast(response.data.message || '取消收藏失败')
        }
    } catch (error) {
        console.error('取消收藏失败:', error)
        showToast('取消收藏失败，请重试')
    } finally {
        showFavoritePanel.value = false
    }
}

const closeFavoritePanel = () => {
    showFavoritePanel.value = false
}

const goToFavorites = () => {
    showFavoritePanel.value = false
    router.push(`/user/profile/${store.state.user.id}`)
}

// 获取点赞状态
const fetchLikeStatus = async () => {
    if (!currentQuote.value || !store.state.user) return;

    try {
        const response = await axios.post('/like/status', {
            userId: store.state.user.id,
            entities: [{ entityType: 0, entityId: String(currentQuote.value.id) }]
        })
        if (response.data.code === 200) {
            const status = response.data.data.results.find(
                item => item.entityId === String(currentQuote.value.id)
            )
            if (status) {
                currentQuote.value.isLiked = status.liked
                currentQuote.value.likeCount = status.count
            }
            console.log('获取点赞状态成功:', currentQuote);
        }
    } catch (error) {
        console.error('获取点赞状态失败:', error);
    }
};


// 导航到用户个人主页
const navigateToUserProfile = async (userId) => {
    console.log('navigateToUserProfile', userId)
    try {
        if (!store.state.user) {
            showToast('请先登录查看个人主页')
            return router.push('/login')
        }
        if (!userId) {
            showToast('用户信息不存在')
            return
        }
        const hasPermission = await checkUserProfilePermission(userId)
        if (hasPermission) {
            router.push(`/user/profile/${userId}`)
        } else {
            showToast('无权限')
        }
    } catch (error) {
        console.error('导航到个人主页失败:', error)
        showToast('无法访问该用户主页')
    }
}

// 检查个人主页权限
const checkUserProfilePermission = async (targetUserId) => {
    try {
        if (String(store.state.user.id) === String(targetUserId)) return true
        const response = await axios.get('/user/privacy/profile', {
            params: { targetUserId }
        })
        return response.data.code === 200 && response.data.data
    } catch (error) {
        console.error('检查个人主页权限失败:', error)
        return false
    }
}

// 监听当前索引变化，加载对应的引文详情
watch(currentIndex, (newIndex) => {
    if (dynamicList.value[newIndex]) {
        fetchQuoteDetail(dynamicList.value[newIndex].targetId);
    }
});

// 组件挂载时加载数据
onMounted(() => {
    fetchDynamicList();
    
    // 监听滚动事件，用于可能的无限滚动实现
    const handleScroll = () => {
        if (feedContainer.value) {
            const { scrollTop, scrollHeight, clientHeight } = feedContainer.value;
            if (scrollHeight - scrollTop <= clientHeight * 1.5 && hasMore.value && !loading.value) {
                fetchDynamicList();
            }
        }
    };

    if (feedContainer.value) {
        feedContainer.value.addEventListener('scroll', handleScroll);
    }

    onUnmounted(() => {
        if (feedContainer.value) {
            feedContainer.value.removeEventListener('scroll', handleScroll);
        }
    });
});
</script>

<style scoped>
/* 动画效果 */
@keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
}

.animate-fadeIn {
    animation: fadeIn 0.5s ease-out forwards;
}

/* 修复一些样式问题 */
.pointer-eventss-none {
    pointer-events: none;
}

.fill-red {
    fill: currentColor;
}
/* 点赞动画效果 */
.like-animation {
    animation: likeEffect 0.6s cubic-bezier(0.17, 0.89, 0.32, 1.49);
}

@keyframes likeEffect {
    0% {
        transform: scale(1);
    }
    50% {
        transform: scale(1.5); /* 中间放大到1.5倍 */
    }
    100% {
        transform: scale(1);
    }
}
</style>
