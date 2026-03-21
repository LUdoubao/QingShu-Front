<template>
    <div class="doubao-pc-container">
        <!-- 顶部导航栏 - PC风格 -->
        <NavBar/>

        <!-- 主体内容区 -->
        <main class="doubao-main">
            <!-- 左侧 关注人员列表 -->
            <aside class="left-sidebar">
                <!-- 关注列表标题 -->
                <div class="following-title" @click="cancelSelectFollowingUser">我的关注</div>

                <!-- 加载状态 -->
                <div v-if="followingLoading && followingList.length === 0" class="following-loading">
                    <div class="loading-spinner"></div>
                    <p class="loading-text">加载关注列表中...</p>
                </div>

                <!-- 关注用户列表 -->
                <div class="following-list" v-if="!followingLoading || followingList.length > 0">
                    <div
                        v-for="user in followingList"
                        :key="user.id"
                        class="following-item"
                        :class="{ 'active': user.id === activeFollowingUserId }"
                        @click="handleSelectFollowingUser(user.id)"
                    >
                        <img
                            :src="user.avatarUrl"
                            alt="用户头像"
                            class="following-avatar"
                        >
                        <span class="following-nickname">{{ user.nickname || '匿名用户' }}</span>
                    </div>
                </div>

                <!-- 空状态 -->
                <div v-if="!followingLoading && followingList.length === 0" class="following-empty">
                    <i class="iconfont icon-kongshuju"></i>
                    <p class="empty-text">暂无关注用户，去关注更多精彩博主</p>
                </div>
            </aside>

            <!-- 中间动态流核心区 - 关键修改：添加动态类 with-comment -->
            <section
                :class="['feed-container', { 'with-comment': showComments }]"
                @wheel="handleMouseWheel"
                @click="handleOutsideClick"
            >
                <!-- 动态卡片容器 -->
                <div class="feed-wrapper" ref="feedWrapper">
                    <div
                        v-for="(dynamic, index) in dynamicList"
                        :key="dynamic.id"
                        class="feed-card"
                        :class="{
              'active': index === currentIndex,
              'prev-card': index < currentIndex,
              'next-card': index > currentIndex
            }"
                        :style="{
              transform: getCardTransform(index),
              transition: 'transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 0.3s ease'
            }"
                    >
                        <!-- 内容主体区 -->
                        <div class="card-content">
                            <!-- 引文内容展示（模拟视频/内容区） -->
                            <div class="content-player">
                                <!-- 加载状态 -->
                                <div v-if="loadingQuoteDetail" class="loading-container">
                                    <div class="loading-spinner"></div>
                                    <p class="loading-text">加载中...</p>
                                </div>

                                <!-- 引文详情内容 -->
                                <div v-else-if="currentQuote" class="quote-content">
                                    <div class="quote-text">
                                        {{ currentQuote.content }}
                                    </div>
                                    <div class="quote-meta">
                                        <span v-if="currentQuote.author">{{ currentQuote.author }} ·</span>
                                        <span v-if="currentQuote.source">《{{ currentQuote.source }}》</span>
                                    </div>
                                </div>

                                <!-- 加载失败 -->
                                <div v-else class="error-container">
                                    <i class="iconfont icon-error text-4xl"></i>
                                    <p class="error-text">无法加载内容</p>
                                    <button class="retry-btn" @click="fetchQuoteDetail(dynamic.targetId)">重试</button>
                                </div>
                            </div>

                            <!-- 左下角信息栏 -->
                            <div class="content-info">
                                <div class="user-info" @click="navigateToUserProfile(dynamic.actorId)">
                                    <img
                                        :src="dynamic.actorAvatar || 'https://picsum.photos/id/237/100'"
                                        alt="用户头像"
                                        class="info-avatar"
                                    >
                                    <div class="info-text">
                                        <h3 class="user-name">{{ dynamic.actorName }}</h3>
                                        <p class="content-desc">{{ dynamic.contentSummary }}</p>
                                        <div class="tag-list">
                      <span
                          v-for="tag in currentQuote?.tags"
                          :key="tag.id"
                          class="tag-item"
                      >
                        #{{ tag.name }}
                      </span>
                                        </div>
                                        <p class="publish-time">{{ $formatDateTime(dynamic.eventTime) }}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- 右侧互动栏 -->
                        <div class="card-actions">
                            <div class="action-list">
                                <!-- 点赞 -->
                                <button
                                    class="action-btn"
                                    @click.stop="toggleLike"
                                    :class="{ liked: currentQuote?.isLiked }"
                                >
                                    <i class="iconfont" :class="currentQuote?.isLiked ? 'icon-dianzan1' : 'icon-dianzan'"></i>
                                    <span class="action-count">{{ currentQuote?.likeCount || 0 }}</span>
                                </button>

                                <!-- 评论 -->
                                <button
                                    class="action-btn"
                                    @click.stop="toggleComments"
                                    :class="{ active: showComments }"
                                >
                                    <i class="iconfont icon-pinglun"></i>
                                    <span class="action-count">{{ totalCommentCount || 0 }}</span>
                                </button>

                                <!-- 收藏 -->
                                <button
                                    class="action-btn"
                                    @click.stop="handleFavoriteClick"
                                    :class="{ favorited: currentQuote?.isFavorited }"
                                >
                                    <i class="iconfont" :class="currentQuote?.isFavorited ? 'icon-shoucang1' : 'icon-shoucang'"></i>
                                    <span class="action-count">{{ currentQuote?.favoriteCount || 0 }}</span>
                                </button>

                                <!-- 分享 -->
                                <button
                                    class="action-btn"
                                    @click.stop="showShareModal = true"
                                >
                                    <i class="iconfont icon-a-xianxingfenxiang"></i>
                                </button>

                                <!-- 更多 -->
                                <button
                                    class="action-btn more-btn"
                                    @click.stop="handleMoreClick"
                                >
                                    <i class="iconfont icon-gengduo"></i>
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- 空状态/加载状态 -->
                    <div v-if="loading && dynamicList.length === 0" class="empty-container">
                        <div class="loading-spinner"></div>
                        <p class="empty-text">加载中...</p>
                    </div>
                    <div v-if="!loading && dynamicList.length === 0" class="empty-container">
                        <i class="iconfont icon-kongshuju text-4xl"></i>
                        <p class="empty-text">暂无内容，去发现更多精彩</p>
                        <router-link to="/quotes" class="empty-btn">去发现</router-link>
                    </div>
                </div>
            </section>

            <!-- 右侧评论侧边栏 -->
            <aside class="comment-sidebar" :class="{ show: showComments }">
                <!-- 评论区头部 -->
                <div class="comment-header">
                    <div class="header-left">
                        <h3 class="comment-title">评论 ({{ totalCommentCount || 0 }})</h3>
                    </div>
                    <button class="close-btn" @click="toggleComments">
                        <i class="iconfont icon-guanbi"></i>
                    </button>
                </div>

                <!-- 评论列表 -->
                <div class="comment-list">
                    <div v-if="comments.length > 0" class="comment-items">
                        <div
                            v-for="comment in comments"
                            :key="comment.commentId"
                            class="comment-item"
                        >
                            <img
                                :src="comment.user.avatarUrl || 'https://picsum.photos/id/237/100'"
                                alt="用户头像"
                                class="comment-avatar"
                            >
                            <div class="comment-content">
                                <div class="comment-header">
                                    <span class="comment-username">{{ comment.user.nickname || '匿名用户' }}</span>
                                    <span class="comment-time">{{ $formatDateTime(comment.createdTime) }}</span>
                                </div>
                                <p class="comment-text">{{ comment.content }}</p>
                                <div class="comment-actions">
                                    <button
                                        class="action-btn like-btn"
                                        :class="{ liked: comment.like }"
                                        @click.stop="toggleCommentLike(comment.commentId)"
                                    >
                                        <i class="iconfont" :class="comment.like ? 'icon-dianzan1' : 'icon-dianzan'"></i>
                                        <span>{{ comment.likeCount || 0 }}</span>
                                    </button>
                                    <button
                                        class="action-btn reply-btn"
                                        @click.stop="enterReplyMode(comment)"
                                    >
                                        <i class="iconfont icon-huifu"></i>
                                        <span>回复</span>
                                    </button>
                                </div>

                                <!-- 回复列表 -->
                                <div class="reply-list" v-if="comment.replyList && comment.replyList.length">
                                    <div
                                        v-for="reply in comment.replyList"
                                        :key="reply.replyId"
                                        class="reply-item"
                                    >
                                        <img
                                            :src="reply.user.avatarUrl || 'https://picsum.photos/id/237/100'"
                                            alt="用户头像"
                                            class="reply-avatar"
                                        >
                                        <div class="reply-content">
                                            <div class="reply-header">
                                                <span class="reply-username">{{ reply.user.nickname || '匿名用户' }}</span>
                                                <span v-if="reply.repliedNickname" class="reply-to">
                          回复 @{{ reply.repliedNickname }}
                        </span>
                                                <span class="reply-time">{{ $formatDateTime(reply.createdTime) }}</span>
                                            </div>
                                            <p class="reply-text">{{ reply.content }}</p>
                                            <div class="reply-actions">
                                                <button
                                                    class="action-btn like-btn-reply"
                                                    :class="{ liked: reply.liked }"
                                                    @click.stop="toggleReplyLike(reply.replyId)"
                                                >
                                                    <i class="iconfont" :class="reply.liked ? 'icon-dianzan1' : 'icon-dianzan'"></i>
                                                    <span>{{ reply.likeCount || 0 }}</span>
                                                </button>
                                                <button
                                                    class="action-btn reply-btn"
                                                    @click.stop="enterReplyMode(comment, reply)"
                                                >
                                                    <i class="iconfont icon-huifu"></i>
                                                    <span>回复</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- 加载更多回复 -->
                                    <button
                                        v-if="comment.replyCount > (comment.replyList?.length || 0)"
                                        class="load-more-reply"
                                        @click.stop="loadMoreReplies(comment.commentId)"
                                        :disabled="loadingMoreReplies[comment.commentId]"
                                    >
                                        {{ loadingMoreReplies[comment.commentId] ? '加载中...' : `查看更多回复 (${comment.replyCount - (comment.replyList?.length || 0)})` }}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <!-- 加载更多评论 -->
                        <div v-if="hasMoreComments" class="load-more-comment">
                            <button
                                class="load-more-btn"
                                @click.stop="loadMoreComments"
                                :disabled="loadingMoreComments"
                            >
                                {{ loadingMoreComments ? '加载中...' : '加载更多评论' }}
                            </button>
                        </div>
                    </div>

                    <!-- 无评论状态 -->
                    <div v-else class="empty-comment">
                        <i class="iconfont icon-kongshuju"></i>
                        <p>暂无评论，快来抢沙发~</p>
                    </div>
                </div>

                <!-- 评论输入区（重构） -->
                <div class="comment-input-area">
                    <div class="input-header" v-if="isReplyMode">
                        <span class="reply-tip">回复 @{{ replyToUser.nickname }}：</span>
                        <button class="cancel-reply" @click="exitEditMode">取消</button>
                    </div>
                    <div class="input-wrapper">
                        <img
                            :src="store.state.user?.avatarUrl || 'https://picsum.photos/id/237/100'"
                            alt="用户头像"
                            class="input-avatar"
                        >
                        <div class="input-content">
                            <textarea
                                v-model="newComment"
                                :placeholder="isReplyMode ? '输入回复内容...' : '留下你的精彩评论吧'"
                                class="comment-input"
                                @click="isCommentEditing = true"
                                @keydown.enter.exact="handleEnterSubmit"
                            ></textarea>
                            <div class="input-toolbar">
                                <button class="toolbar-btn emoji-btn" @click.stop="showEmojiPanel = !showEmojiPanel">
                                    <i class="iconfont icon-biaoqing"></i>
                                </button>
                                <button class="toolbar-btn at-btn">
                                    <i class="iconfont icon-at"></i>
                                </button>
                                <button
                                    class="send-btn"
                                    @click="submitCommentOrReply({
                                        content: newComment,
                                        replyNickName: replyToUser.nickname
                                    })"
                                    :disabled="!newComment.trim()"
                                >
                                    发送
                                </button>
                            </div>
                        </div>
                    </div>
                    <!-- 表情面板 -->
                    <div class="emoji-panel" v-if="showEmojiPanel">
                        <div class="emoji-list">
                            <span
                                class="emoji-item"
                                v-for="emoji in emojiList"
                                :key="emoji"
                                @click="insertEmoji(emoji)"
                            >{{ emoji }}</span>
                        </div>
                    </div>
                </div>
            </aside>
        </main>

        <!-- 分享弹窗 -->
        <ShareLink
            v-if="showShareModal"
            :visible="showShareModal"
            :quote="currentQuote"
            @close="showShareModal = false"
        />

        <!-- 收藏面板 -->
        <FavoritePanel
            :triggerFavorite="showFavoritePanel"
            :currentItem="selectedQuote"
            :favoriteFolders="favoriteFolders"
            :successAddToFolder="successAddToFolder"
            @close="closeFavoritePanel"
            @addToFolder="handleAddToFolder"
            @createFolder="handleCreateFolder"
            @goToFavorites="goToFavorites"
            @updateTriggerFavorite="resetShowFavoritePanel"
        />
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue';
import axios from '@/api'
import { showToast } from '@/utils/toast'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import ShareLink from '@/components/ShareLink.vue'
import FavoritePanel from '@/components/FavoritePanel.vue'
import NavBar from "@/components/NavBar.vue";
import { Scene, ActionType, recordBehavior, recordFavorite, recordComment } from '@/utils/behaviorTracker'

// 核心状态管理
const store = useStore()
const router = useRouter()
const dynamicList = ref([])
const currentIndex = ref(0)
const loading = ref(false)
const loadingQuoteDetail = ref(false)
const currentQuote = ref(null)
const page = ref(1)
const size = ref(5)
const sortType = ref(0)
const hasMore = ref(true)
const isAnimating = ref(false)

// 新增：选中的关注用户ID（用于加载该用户动态）和高亮ID
const selectedTargetUserId = ref(null)
const activeFollowingUserId = ref(null)

// 评论相关
const showComments = ref(false)
const comments = ref([])
const newComment = ref('')
const totalCommentCount = ref(0)
const commentPage = ref(1)
const commentPageSize = ref(10)
const hasMoreComments = ref(true)
const loadingMoreComments = ref(false)
const submittingComment = ref(false)
const isCommentEditing = ref(false)
const isReplyMode = ref(false)
const replyToCommentId = ref(null)
const replyToReplyId = ref(null)
const replyToUser = ref({})
const loadingMoreReplies = ref({})
const showEmojiPanel = ref(false) // 表情面板显示状态

// 收藏/分享相关
const showShareModal = ref(false)
const showFavoritePanel = ref(false)
const favoriteFolders = ref([])
const selectedQuote = ref(null)
const folderLoading = ref(false)
const defaultFolderId = ref('')
const successAddToFolder = ref(false)

// 表情列表
const emojiList = ref([
    '😂', '👍', '❤️', '✨', '🎉', '😊', '👏', '💯', '🔥', '🌟',
    '😎', '🤔', '🤩', '🥰', '😘', '😉', '🙏', '💪'
])

// 关注列表相关
const followingList = ref([])
const followingLoading = ref(false)
const followingPage = ref(1)
const followingSize = ref(20)
const hasMoreFollowing = ref(true)

// 计算卡片位移
const getCardTransform = (index) => {
    if (index === currentIndex.value) return 'translateY(0)';
    if (index < currentIndex.value) return 'translateY(-100%)';
    return 'translateY(100%)';
}

// 切换评论栏显示/隐藏 - 关键修改：添加nextTick确保DOM重绘
const toggleComments = async () => {
    showComments.value = !showComments.value
    if (showComments.value) {
        await fetchComments(true)
        // 强制触发DOM重绘，确保样式立即生效
        await nextTick()
    } else {
        exitEditMode()
        replyToReplyId.value = null
        newComment.value = ''
        showEmojiPanel.value = false
    }
}

// 鼠标滚轮切换动态
const handleMouseWheel = (e) => {
    if (isAnimating.value) return;

    if (!loading.value && !hasMore.value && dynamicList.value.length > 0 && 
        ((e.deltaY > 0 &&currentIndex.value === dynamicList.value.length - 1) || (e.deltaY < 0 && currentIndex.value === 0))
    ) {
        showToast('没有更多动态了')
    }
    // 向下滚动（下一个）
    if (e.deltaY > 0 && currentIndex.value < dynamicList.value.length - 1) {
        switchDynamic(currentIndex.value + 1);
        return;
    }
    // 向上滚动（上一个）
    if (e.deltaY < 0 && currentIndex.value > 0) {
        switchDynamic(currentIndex.value - 1);
    }
}

// 切换动态
const switchDynamic = async (index) => {
    if (isAnimating.value || index < 0 || index >= dynamicList.value.length) return;

    isAnimating.value = true;
    currentIndex.value = index;

    // 预加载下一页
    if (index === dynamicList.value.length - 2 && hasMore.value) {
        await fetchDynamicList();
    }

    // 加载当前动态详情
    await fetchQuoteDetail(dynamicList.value[index].targetId);
    isAnimating.value = false;
}

// 点击空白处关闭编辑状态
const handleOutsideClick = (e) => {
    // 仅点击feed区域时关闭表情面板/编辑状态
    if (e.target.closest('.feed-container') && !e.target.closest('.comment-input')) {
        showEmojiPanel.value = false
        if (isCommentEditing.value && !newComment.value.trim()) {
            exitEditMode();
        }
    }
}

// 退出编辑模式
const exitEditMode = () => {
    isCommentEditing.value = false;
    isReplyMode.value = false;
    replyToCommentId.value = null;
    replyToUser.value = {};
    showEmojiPanel.value = false
}

// 选择关注用户，加载其动态列表（优化版）
const handleSelectFollowingUser = (userId) => {
    // 1. 记录选中的用户ID（用于接口参数和高亮显示）
    selectedTargetUserId.value = userId
    activeFollowingUserId.value = userId

    // 2. 重置核心状态（关键：避免残留上一个用户的动态数据）
    currentIndex.value = 0; // 重置当前显示的动态索引为第一个
    currentQuote.value = null; // 清空上一个用户的动态详情
    isAnimating.value = false; // 重置动画状态
    showComments.value = false; // 关闭评论栏
    comments.value = []; // 清空上一个用户的评论列表
    totalCommentCount.value = 0; // 重置评论总数
    newComment.value = ''; // 清空评论输入框
    isReplyMode.value = false; // 退出回复模式

    // 3. 重置并重新加载动态列表（传入true表示重置分页和数据）
    fetchDynamicList(true)
}


// 取消选中关注用户，恢复加载全部动态
const cancelSelectFollowingUser = () => {
    // 重置选中状态
    selectedTargetUserId.value = null;
    activeFollowingUserId.value = null;

    // 重置核心状态
    currentIndex.value = 0;
    currentQuote.value = null;
    isAnimating.value = false;
    showComments.value = false;
    comments.value = [];
    totalCommentCount.value = 0;

    // 重新加载全部动态
    fetchDynamicList(true);
};

// 获取动态列表（修改：添加targetUserId参数传递）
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
                pageSize: size.value,
                sortType: sortType.value,
                // 传递选中的关注用户ID，若为null则接口加载全部动态
                ...(selectedTargetUserId.value && { targetUserId: selectedTargetUserId.value })
            }
        });

        if (response.data.code === 200) {
            const data = response.data.data || {};
            const records = data.list || [];

            if (reset) {
                dynamicList.value = records;
            } else {
                dynamicList.value.push(...records);
            }

            hasMore.value = dynamicList.value.length < data.total;
            page.value++;

            // 首次加载第一个内容
            if (dynamicList.value.length > 0 && reset) {
                await fetchQuoteDetail(dynamicList.value[0].targetId);
            }
        } else {
            showToast('加载动态失败');
        }
    } catch (error) {
        console.error('加载动态失败:', error);
        showToast('加载失败，请重试');
    } finally {
        loading.value = false;
    }
};

// 获取引文详情
const fetchQuoteDetail = async (quoteId) => {
    if (!quoteId) return;

    loadingQuoteDetail.value = true;
    try {
        const response = await axios.get(`/quote/detail/${quoteId}`);
        if (response.data.code === 200) {
            currentQuote.value = {
                ...response.data.data,
                tags: Array.isArray(response.data.data.tags) ? response.data.data.tags : []
            };

            if (store.state.user) {
                await Promise.all([
                    fetchFavoriteStatus(),
                    fetchLikeStatus(),
                    fetchFavoriteCountsForQuote(),
                    fetchComments(true),
                ]);
            }
        } else {
            showToast('加载内容失败');
            currentQuote.value = null;
        }
    } catch (error) {
        console.error('加载内容失败:', error);
        currentQuote.value = null;
    } finally {
        loadingQuoteDetail.value = false;
    }
};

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
            const data = response.data.data || {};
            const records = data.records || [];
            totalCommentCount.value = data.total || 0;

            // 初始化回复状态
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

// 获取关注列表
const fetchFollowingList = async (reset = false) => {
    // 未登录不加载关注列表
    if (!store.state.user || !store.state.user.id) {
        followingList.value = [];
        return;
    }
    if (followingLoading.value) return;

    if (reset) {
        followingPage.value = 1;
        followingList.value = [];
        hasMoreFollowing.value = true;
    }

    if (!hasMoreFollowing.value) return;

    followingLoading.value = true;
    try {
        const response = await axios.get('/user/relations/following', {
            params: {
                userId: store.state.user.id,
                page: followingPage.value,
                size: followingSize.value
            }
        });

        if (response.data.code === 200) {
            const data = response.data.data || {};
            const records = data.list || [];

            if (reset) {
                followingList.value = records;
            } else {
                followingList.value.push(...records);
            }

            // 判断是否还有更多数据
            hasMoreFollowing.value = followingList.value.length < data.total;
            followingPage.value++;
        } else {
            showToast('加载关注列表失败');
        }
    } catch (error) {
        console.error('加载关注列表失败:', error);
        showToast('加载关注列表失败，请重试');
    } finally {
        followingLoading.value = false;
    }
};

// 提交评论/回复
const submitCommentOrReply = async (commentData) => {
    const content = commentData.content.trim();
    const replyNickName = commentData.replyNickName
    if (!content) {
        showToast(isReplyMode.value ? '回复内容不能为空' : '评论内容不能为空');
        return;
    }

    if (!store.state.user) {
        showToast('请先登录');
        return router.push('/login');
    }

    submittingComment.value = true;
    try {
        if (isReplyMode.value && replyToCommentId.value) {
            // 提交回复
            const response = await axios.post('/comment/create', {
                parentId: replyToCommentId.value,
                content,
                postId: currentQuote.value.id,
                repliedUserId: replyToUser.value.id
            });

            if (response.data.code === 200) {
                showToast('回复成功');
                const newReply = {
                    replyId: response.data.data,
                    content,
                    user: store.state.user,
                    createdTime: new Date().toISOString(),
                    liked: false,
                    likeCount: 0,
                    repliedNickname: replyNickName
                };

                // 插入到对应评论的回复列表
                const targetComment = comments.value.find(c => c.commentId === replyToCommentId.value);
                if (targetComment) {
                    targetComment.replyList = targetComment.replyList || [];
                    targetComment.replyList.unshift(newReply);
                }
                
                // 记录回复行为
                recordComment(currentQuote.value.id, Scene.HOME, {
                    isReply: true,
                    replyToUserId: replyToUser.value.id
                });
                
                exitEditMode();
                newComment.value = '';
                showEmojiPanel.value = false
            } else {
                showToast(response.data.message || '回复失败');
            }
        } else {
            // 提交评论
            const response = await axios.post('/comment/create', {
                content,
                postId: currentQuote.value.id
            });

            if (response.data.code === 200) {
                showToast('评论成功');
                const newCommentObj = {
                    commentId: response.data.data,
                    content,
                    user: store.state.user,
                    createdTime: new Date().toISOString(),
                    like: false,
                    likeCount: 0,
                    replyList: []
                };
                comments.value.unshift(newCommentObj);
                totalCommentCount.value++;
                
                // 记录评论行为
                recordComment(currentQuote.value.id, Scene.HOME);
                
                newComment.value = '';
                showEmojiPanel.value = false
            } else {
                showToast(response.data.message || '评论失败');
            }
        }
    } catch (error) {
        throw error;
    } finally {
        submittingComment.value = false;
    }
};

// Enter键提交（Shift+Enter换行）
const handleEnterSubmit = (e) => {
    if (e.shiftKey) return // Shift+Enter换行
    e.preventDefault()
    submitCommentOrReply({content: newComment.value})
}

// 插入表情
const insertEmoji = (emoji) => {
    newComment.value += emoji
    showEmojiPanel.value = false
    // 聚焦输入框
    nextTick(() => {
        const input = document.querySelector('.comment-input')
        input?.focus()
    })
}

// 切换点赞状态
const toggleLike = async () => {
    if (!store.state.user) {
        showToast('请先登录');
        return router.push('/login');
    }
    if (!currentQuote.value) return;

    const wasLiked = currentQuote.value.isLiked;
    currentQuote.value.isLiked = !wasLiked;
    currentQuote.value.likeCount = wasLiked
        ? Math.max(0, (currentQuote.value.likeCount || 0) - 1)
        : (currentQuote.value.likeCount || 0) + 1;

    try {
        const response = await axios.post('/like/toggle', {
            userId: currentQuote.value.createdId,
            operatorUserId: store.state.user.id,
            entityType: 0,
            entityId: String(currentQuote.value.id),
            content: currentQuote.value.content
        });

        if (response.data.code !== 200) {
            // 回滚状态
            currentQuote.value.isLiked = wasLiked;
            currentQuote.value.likeCount = wasLiked
                ? (currentQuote.value.likeCount || 0) + 1
                : Math.max(0, (currentQuote.value.likeCount || 0) - 1);
            showToast('点赞操作失败');
        }
    } catch (error) {
        // 回滚状态
        currentQuote.value.isLiked = wasLiked;
        currentQuote.value.likeCount = wasLiked
            ? (currentQuote.value.likeCount || 0) + 1
            : Math.max(0, (currentQuote.value.likeCount || 0) - 1);
        showToast('操作失败，请重试');
    }
};

// 收藏相关逻辑
const handleFavoriteClick = async () => {
    if (!store.state.user) {
        showToast('请先登录');
        return router.push('/login');
    }

    if (currentQuote.value.isFavorited) {
        // 取消收藏
        await cancelFavorite();
    } else {
        // 添加收藏
        await fetchFavoriteFolders();
        await handleAddToFolder(currentQuote.value, defaultFolderId.value, true);
    }
};

const fetchFavoriteFolders = async () => {
    folderLoading.value = true;
    try {
        const response = await axios.get(`/favorite/folder/list`, {
            params: {
                userId: store.state.user.id,
                type: 0
            }
        });

        if (response.data.code === 200) {
            const data = response.data.data;
            const defaultFolder = data.find(f => f.isDefault === 1);
            defaultFolderId.value = defaultFolder?.id || '';
            favoriteFolders.value = data.filter(f => f.isDefault !== 1);
        } else {
            showToast('获取收藏夹失败');
        }
    } catch (error) {
        console.error('获取收藏夹失败:', error);
        showToast('获取收藏夹失败，请重试');
    } finally {
        folderLoading.value = false;
    }
};

const fetchFavoriteStatus = async () => {
    try {
        const response = await axios.post('/favorite/status', [currentQuote.value.id], {
            params: { userId: store.state.user.id }
        });

        if (response.data.code === 200) {
            const statusMap = new Map(
                Object.entries(response.data.data).map(([qId, favorited]) => [Number(qId), Boolean(favorited)])
            );
            currentQuote.value.isFavorited = statusMap.get(currentQuote.value.id) || false;
        }
    } catch (error) {
        console.error('获取收藏状态失败:', error);
    }
};

const fetchFavoriteCountsForQuote = async () => {
    try {
        const response = await axios.post('/favorite/quote/count', [currentQuote.value.id]);
        if (response.data.code === 200) {
            currentQuote.value.favoriteCount = response.data.data[currentQuote.value.id] || 0;
        }
    } catch (error) {
        console.error('获取收藏数失败:', error);
    }
};

const fetchLikeStatus = async () => {
    if (!currentQuote.value || !store.state.user) return;

    try {
        const response = await axios.post('/like/status', {
            userId: store.state.user.id,
            entities: [{ entityType: 0, entityId: String(currentQuote.value.id) }]
        });

        if (response.data.code === 200) {
            const status = response.data.data.results.find(
                item => item.entityId === String(currentQuote.value.id)
            );
            if (status) {
                currentQuote.value.isLiked = status.liked;
                currentQuote.value.likeCount = status.count;
            }
        }
    } catch (error) {
        console.error('获取点赞状态失败:', error);
    }
};

const handleAddToFolder = async (quote, folderId, isDefault = false) => {
  try {
    if (isDefault) {
      currentQuote.value.isFavorited = true;
      currentQuote.value.favoriteCount = (currentQuote.value.favoriteCount || 0) + 1;
      showFavoritePanel.value = true;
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
      selectedQuote.value = currentQuote.value;
      showToast('收藏成功');
      
      // 添加收藏行为埋点
      if (isDefault) {
        recordFavorite(currentQuote.value.id, Scene.HOME)
      }
    } else {
      showToast(response.data.message || '收藏失败');
      
      // 回滚
      if (isDefault) {
        currentQuote.value.isFavorited = false;
        currentQuote.value.favoriteCount = (currentQuote.value.favoriteCount > 0) ? (currentQuote.value.favoriteCount - 1) : 0;
      }
    }
  } catch (error) {
    // 回滚
    if (isDefault) {
      currentQuote.value.isFavorited = false;
      currentQuote.value.favoriteCount = (currentQuote.value.favoriteCount > 0) ? (currentQuote.value.favoriteCount - 1) : 0;
    }

    console.error('添加到收藏夹失败:', error);
    showToast('收藏失败，请重试');
  }
};

const cancelFavorite = async () => {
  try {
    const response = await axios.post('/favorite/remove', null, {
      params: {
        userId: Number(store.state.user.id),
        quoteId: currentQuote.value.id
      }
    });

    if (response.data.code === 200) {
      showToast('已取消收藏');
      currentQuote.value.isFavorited = false;
      currentQuote.value.favoriteCount = Math.max(0, (currentQuote.value.favoriteCount || 0) - 1);
      
      // 添加取消收藏行为埋点
      recordBehavior({
        contentId: currentQuote.value.id,
        scene: Scene.HOME,
        actionType: ActionType.FAVORITE,
        actionValue: -1  // 表示取消收藏
      })
    } else {
      showToast(response.data.message || '取消收藏失败');
    }
  } catch (error) {
    console.error('取消收藏失败:', error);
    showToast('取消收藏失败，请重试');
  } finally {
    showFavoritePanel.value = false;
  }
};

const closeFavoritePanel = () => {
    showFavoritePanel.value = false;
};

const resetShowFavoritePanel = () => {
    showFavoritePanel.value = false;
};

const handleCreateFolder = async (quote, folderName) => {
    folderLoading.value = true;
    try {
        const response = await axios.post('/favorite/folder/create', null, {
            params: {
                userId: Number(store.state.user.id),
                folderName: folderName
            }
        });

        if (response.data.code === 200) {
            const folderId = response.data.data.id;
            await handleAddToFolder(currentQuote.value, folderId);
            successAddToFolder.value = true;
            await fetchFavoriteFolders();
        } else {
            showToast(response.data.message || '创建收藏夹失败');
        }
    } catch (error) {
        console.error('创建收藏夹失败:', error);
        showToast('创建收藏夹失败，请重试');
    } finally {
        folderLoading.value = false;
    }
};

const goToFavorites = (folderId) => {
    router.push(`/folder/manage/${folderId}`);
};

// 评论/回复点赞
const toggleCommentLike = async (commentId) => {
    if (!store.state.user) {
        showToast('请先登录');
        return router.push('/login');
    }

    const comment = comments.value.find(c => c.commentId === commentId);
    if (!comment) return;

    const wasLiked = comment.like;
    comment.like = !wasLiked;
    comment.likeCount = wasLiked
        ? Math.max(0, (comment.likeCount || 0) - 1)
        : (comment.likeCount || 0) + 1;

    try {
        const response = await axios.post(`/comment/${commentId}/like`);
        if (response.data.code !== 200) throw new Error();
    } catch (error) {
        comment.like = wasLiked;
        comment.likeCount = wasLiked
            ? (comment.likeCount || 0) + 1
            : Math.max(0, (comment.likeCount || 0) - 1);
        showToast('点赞失败');
    }
};

const toggleReplyLike = async (replyId) => {
    if (!store.state.user) {
        showToast('请先登录');
        return router.push('/login');
    }

    let targetReply = null;
    for (const comment of comments.value) {
        targetReply = comment.replyList?.find(r => r.replyId === replyId);
        if (targetReply) break;
    }
    if (!targetReply) return;

    const wasLiked = targetReply.liked;
    targetReply.liked = !wasLiked;
    targetReply.likeCount = wasLiked
        ? Math.max(0, (targetReply.likeCount || 0) - 1)
        : (targetReply.likeCount || 0) + 1;

    try {
        const response = await axios.post(`/comment/${replyId}/like`);
        if (response.data.code !== 200) throw new Error();
    } catch (error) {
        targetReply.liked = wasLiked;
        targetReply.likeCount = wasLiked
            ? (targetReply.likeCount || 0) + 1
            : Math.max(0, (targetReply.likeCount || 0) - 1);
        showToast('点赞失败');
    }
};

// 加载更多回复
const loadMoreReplies = async (commentId) => {
    if (loadingMoreReplies.value[commentId]) return;

    const comment = comments.value.find(c => c.commentId === commentId);
    if (!comment) return;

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
        console.error('加载回复失败:', error);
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

// 进入回复模式
const enterReplyMode = (comment, reply = null) => {
    if (!store.state.user) {
        showToast('请先登录');
        return router.push('/login');
    }

    isCommentEditing.value = true;
    isReplyMode.value = true;
    replyToCommentId.value = comment.commentId;

    if (reply) {
        replyToReplyId.value = reply.replyId;
        replyToUser.value = {
            nickname: reply.user.nickname,
            id: reply.userId || reply.user.id
        };
    } else {
        replyToReplyId.value = null;
        replyToUser.value = {
            nickname: comment.user.nickname,
            id: comment.userId || comment.user.id
        };
    }

    nextTick(() => {
        const input = document.querySelector('.comment-input');
        if (input) input.focus();
    });
};

// 导航到用户主页
const navigateToUserProfile = async (userId) => {
    if (!store.state.user) {
        showToast('请先登录');
        return router.push('/login');
    }

    try {
        const hasPermission = await checkUserProfilePermission(userId);
        if (hasPermission) {
            router.push(`/user/profile/${userId}`);
        } else {
            showToast('无权限访问该用户主页');
        }
    } catch (error) {
        console.error('导航失败:', error);
        showToast('访问失败，请重试');
    }
};

// 检查用户主页权限
const checkUserProfilePermission = async (targetUserId) => {
    try {
        if (String(store.state.user.id) === String(targetUserId)) return true;

        const response = await axios.get('/user/privacy/profile', {
            params: { targetUserId }
        });

        return response.data.code === 200 && response.data.data;
    } catch (error) {
        console.error('权限检查失败:', error);
        return false;
    }
};

// 更多操作
const handleMoreClick = () => {
    showToast('功能开发中...');
};

// 监听当前索引变化
watch(currentIndex, (newIndex) => {
    if (dynamicList.value[newIndex]) {
        fetchQuoteDetail(dynamicList.value[newIndex].targetId);
    }
});

// 初始化加载
onMounted(() => {
    fetchDynamicList(true);
    fetchFollowingList(); // 加载关注列表
});

onUnmounted(() => {
    // 清理监听/定时器等
});
</script>

<style scoped>
/* 全局样式 - 抖音PC深色主题 */
.doubao-pc-container {
    width: 100%;
    height: 100vh;
    background-color: #000;
    color: #fff;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    overflow: hidden;
}

.action-btn {
    height: 40px;
    padding: 0 15px;
    border-radius: 20px;
    border: none;
    background-color: transparent;
    color: #fff;
    font-size: 14px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 5px;
    transition: all 0.2s ease;
}

/* 主体内容区 */
.doubao-main {
    display: flex;
    height: 100vh;
    padding-top: 60px;
}

/* 左侧关注列表 */
.left-sidebar {
    width: 240px;
    height: calc(100vh - 60px);
    background-color: #000;
    border-right: 1px solid #222;
    position: fixed;
    top: 60px;
    left: 0;
    z-index: 99;
    overflow-y: auto;
    box-sizing: border-box;
    padding: 10px 0;
}

/* 关注列表标题 */
.following-title {
    font-size: 18px;
    font-weight: 600;
    padding: 0 20px 15px;
    border-bottom: 1px solid #222;
    margin-bottom: 10px;
    cursor: pointer;
}

/* 关注列表加载状态 */
.following-loading {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 20px 0;
}

/* 关注用户列表 */
.following-list {
    padding: 0 10px;
}

/* 关注用户项 */
.following-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px;
    border-radius: 8px;
    cursor: pointer;
    transition: background-color 0.2s ease;
    margin-bottom: 5px;
}

.following-item:hover, .following-item.active {
    background-color: #222;
}

.following-avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    flex-shrink: 0;
}

.following-nickname {
    font-size: 14px;
    color: #eee;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

/* 关注列表空状态 */
.following-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40px 0;
    color: #999;
}

.following-empty i {
    font-size: 40px;
    margin-bottom: 15px;
}

/* 中间动态流区域 - 关键修改：优化宽度和过渡 */
.feed-container {
    flex: 1;
    margin-left: 240px;
    height: calc(100vh - 60px);
    overflow: hidden;
    position: relative;
    transition: all 0.3s ease; /* 包含所有属性的过渡动画 */
    width: calc(100% - 240px); /* 初始宽度（减去左侧栏） */
    box-sizing: border-box; /* 确保内边距不影响宽度计算 */
}

/* 评论栏显示时的主区域样式 - 关键修改 */
.feed-container.with-comment {
    margin-right: 400px; /* 评论栏宽度 */
    width: calc(100% - 240px - 400px); /* 减去左侧栏+评论栏宽度 */
}

/* 上下切换按钮 */
.feed-nav-btns {
    position: fixed;
    right: 40px;
    top: 50%;
    transform: translateY(-50%);
    z-index: 99;
    display: flex;
    flex-direction: column;
    gap: 15px;
}

.nav-btn {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background-color: rgba(0,0,0,0.6);
    border: 1px solid rgba(255,255,255,0.2);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s ease;
}

.nav-btn:disabled {
    opacity: 0.3;
    cursor: not-allowed;
}

.nav-btn:hover:not(:disabled) {
    background-color: rgba(255,255,255,0.2);
}

.nav-btn i {
    font-size: 20px;
}

/* 动态卡片容器 */
.feed-wrapper {
    width: 100%;
    height: 100%;
    position: relative;
}

.feed-card {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    z-index: 0;
    display: flex;
}

.feed-card.active {
    opacity: 1;
    z-index: 10;
}

.feed-card.prev-card {
    transform: translateY(-100%);
}

.feed-card.next-card {
    transform: translateY(100%);
}

.card-content {
    flex: 1;
    height: 100%;
    position: relative;
    display: flex;
    flex-direction: column;
    background-color: #111;
}

.content-player {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 40px;
    text-align: center;
}

.quote-content {
    max-width: 800px;
    width: 100%;
}

.quote-text {
    font-size: 28px;
    line-height: 1.6;
    font-style: italic;
    margin-bottom: 20px;
    color: #fff;
}

.quote-meta {
    font-size: 16px;
    color: #999;
}

.loading-container, .error-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
}

.loading-spinner {
    width: 40px;
    height: 40px;
    border: 4px solid #333;
    border-top: 4px solid #258bf7;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 15px;
}

@keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}

.loading-text, .error-text {
    color: #999;
    font-size: 14px;
}

.retry-btn {
    margin-top: 15px;
    padding: 8px 16px;
    background-color: #258bf7;
    border: none;
    border-radius: 4px;
    color: #fff;
    cursor: pointer;
    transition: all 0.2s ease;
}

.retry-btn:hover {
    background-color: #1a78e2;
}

.content-info {
    position: absolute;
    bottom: 30px;
    left: 30px;
    max-width: 500px;
    z-index: 10;
}

.user-info {
    display: flex;
    gap: 15px;
    cursor: pointer;
}

.info-avatar {
    width: 50px;
    height: 50px;
    border-radius: 50%;
    border: 2px solid rgba(255,255,255,0.2);
}

.info-text {
    flex: 1;
}

.user-name {
    font-size: 18px;
    font-weight: 600;
    margin-bottom: 8px;
}

.content-desc {
    font-size: 14px;
    line-height: 1.4;
    margin-bottom: 8px;
    color: #eee;
}

.tag-list {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 8px;
}

.tag-item {
    font-size: 14px;
    color: #258bf7;
}

.publish-time {
    font-size: 12px;
    color: #999;
}

/* 右侧互动栏 */
.card-actions {
    width: 80px;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    position: absolute;
    right: 0;
    top: 0;
    z-index: 10;
}

.action-list {
    display: flex;
    flex-direction: column;
    gap: 30px;
    margin-bottom: 50px;
}

.action-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    background: transparent;
    border: none;
    color: #fff;
    cursor: pointer;
    transition: all 0.2s ease;
}

.action-btn i {
    font-size: 28px;
}

.action-btn.liked i, .action-btn.favorited i {
    color: #f00;
}

.action-btn:hover {
    transform: scale(1.1);
}

.action-count {
    font-size: 14px;
}

.more-btn i {
    font-size: 20px;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background-color: rgba(255,255,255,0.1);
    display: flex;
    align-items: center;
    justify-content: center;
}

/* 右侧评论侧边栏 - 关键修改：添加box-sizing确保宽度稳定 */
.comment-sidebar {
    width: 400px;
    height: calc(100vh - 60px);
    background-color: #111;
    border-left: 1px solid #222;
    position: fixed;
    top: 60px;
    right: 0;
    z-index: 98;
    transform: translateX(100%);
    transition: transform 0.3s ease;
    display: flex;
    flex-direction: column;
    box-sizing: border-box; /* 避免内边距导致宽度溢出 */
}

.comment-sidebar.show {
    transform: translateX(0);
}

/* 评论头部 */
.comment-header {
    padding: 15px 20px;
    border-bottom: 1px solid #222;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.header-left {
    display: flex;
    flex-direction: column;
    gap: 5px;
}

.comment-title {
    font-size: 16px;
    font-weight: 600;
    color: #fff;
}

.hot-tag {
    font-size: 12px;
    color: #258bf7;
}

.close-btn {
    background: transparent;
    border: none;
    color: #999;
    font-size: 18px;
    cursor: pointer;
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
}

.close-btn:hover {
    background-color: #222;
}

/* 评论列表 */
.comment-list {
    flex: 1;
    overflow-y: auto;
    padding: 15px 20px;
}

.comment-items {
    display: flex;
    flex-direction: column;
    gap: 15px;
}

.comment-item {
    display: flex;
    gap: 12px;
    padding-bottom: 15px;
    border-bottom: 1px solid #222;
}

.comment-avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    flex-shrink: 0;
}

.comment-content {
    flex: 1;
}

.comment-header {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 6px;
    padding: 0;
    border: none;
}

.comment-username {
    font-size: 14px;
    font-weight: 600;
}

.comment-time {
    font-size: 12px;
    color: #999;
}

.comment-text {
    font-size: 14px;
    line-height: 1.5;
    margin-bottom: 8px;
    color: #eee;
}

.comment-actions {
    display: flex;
    gap: 15px;
}

.comment-actions .action-btn {
    flex-direction: row;
    gap: 5px;
    color: #999;
    height: 24px;
    padding: 0 5px;
}

.comment-actions .action-btn.liked {
    color: #f00;
}

.reply-list {
    margin-top: 12px;
    padding-left: 12px;
    border-left: 2px solid #222;
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.reply-item {
    display: flex;
    gap: 8px;
}

.reply-avatar {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    flex-shrink: 0;
}

.reply-content {
    flex: 1;
}

.reply-header {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    margin-bottom: 4px;
    font-size: 12px;
}

.reply-username {
    font-weight: 600;
}

.reply-to {
    color: #258bf7;
}

.reply-time {
    color: #999;
}

.reply-text {
    font-size: 13px;
    line-height: 1.4;
    margin-bottom: 6px;
    color: #ddd;
}

.reply-actions {
    display: flex;
    gap: 10px;
    font-size: 12px;
}

.reply-actions .action-btn {
    flex-direction: row;
    gap: 5px;
    color: #999;
    height: 20px;
    padding: 0 3px;
}

.load-more-reply, .load-more-comment {
    text-align: center;
    padding: 8px 0;
}

.load-more-reply {
    color: #258bf7;
    font-size: 12px;
    cursor: pointer;
    background: transparent;
    border: none;
    width: 100%;
}

.load-more-btn {
    padding: 6px 16px;
    background-color: #222;
    border: none;
    border-radius: 4px;
    color: #999;
    cursor: pointer;
    font-size: 12px;
}

.empty-comment {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #999;
}

.empty-comment i {
    font-size: 40px;
    margin-bottom: 15px;
}

/* 重构评论输入区 */
.comment-input-area {
    padding: 15px 20px;
    border-top: 1px solid #222;
    background-color: #111;
}

.input-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
    padding-bottom: 5px;
    border-bottom: 1px solid #222;
}

.reply-tip {
    font-size: 14px;
    color: #258bf7;
}

.cancel-reply {
    background: transparent;
    border: none;
    color: #999;
    font-size: 12px;
    cursor: pointer;
}

.cancel-reply:hover {
    color: #fff;
}

.input-wrapper {
    display: flex;
    align-items: flex-start;
    gap: 12px;
}

.input-avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    flex-shrink: 0;
}

.input-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.comment-input {
    width: 100%;
    min-height: 60px;
    background-color: #1a1a1a;
    border: 1px solid #222;
    border-radius: 8px;
    color: #fff;
    padding: 10px 12px;
    font-size: 14px;
    line-height: 1.5;
    resize: none;
    outline: none;
}

.comment-input:focus {
    border-color: #258bf7;
}

.input-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.toolbar-btn {
    background: transparent;
    border: none;
    color: #999;
    font-size: 18px;
    cursor: pointer;
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
}

.toolbar-btn:hover {
    background-color: #222;
    color: #fff;
}

.send-btn {
    padding: 6px 20px;
    background-color: #258bf7;
    border: none;
    border-radius: 20px;
    color: #fff;
    font-size: 14px;
    cursor: pointer;
    transition: all 0.2s ease;
}

.send-btn:disabled {
    background-color: #444;
    cursor: not-allowed;
}

.send-btn:hover:not(:disabled) {
    background-color: #1a78e2;
}

/* 表情面板 */
.emoji-panel {
    margin-top: 10px;
    background-color: #1a1a1a;
    border-radius: 8px;
    padding: 10px;
}

.emoji-list {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.emoji-item {
    font-size: 20px;
    cursor: pointer;
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 4px;
}

.emoji-item:hover {
    background-color: #222;
}

/* 空状态 */
.empty-container {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
}

.empty-text {
    color: #999;
    font-size: 16px;
    margin-top: 15px;
}

.empty-btn {
    margin-top: 20px;
    padding: 8px 16px;
    background-color: #258bf7;
    color: #fff;
    border-radius: 4px;
    text-decoration: none;
    font-size: 14px;
}

/* 响应式适配（可选）- 小屏设备优化 */
@media (max-width: 1200px) {
    .left-sidebar {
        width: 80px;
    }
    .following-title {
        display: none;
    }
    .following-nickname {
        display: none;
    }
    .following-item {
        justify-content: center;
        padding: 10px 0;
    }
    .feed-container {
        margin-left: 80px;
        width: calc(100% - 80px);
    }
    .feed-container.with-comment {
        margin-right: 300px;
        width: calc(100% - 80px - 300px);
    }
    .comment-sidebar {
        width: 300px;
    }
}
</style>