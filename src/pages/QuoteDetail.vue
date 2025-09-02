<template>
    <div class="min-h-screen bg-white text-gray-800 flex flex-col" @click="handleOutsideClick">
        <NavBar v-if="!isMobile"/>
        <!-- 1. 顶部返回栏（固定顶部，保持紧凑） -->
        <div class="sticky top-0 left-0 right-0 bg-white z-30 border-b border-gray-100">
            <div class="w-full px-4 sm:max-w-5xl sm:mx-auto py-2 sm:py-3">
                <button
                    class="flex items-center gap-1 text-gray-700 hover:text-gray-900 transition-colors"
                    @click="goBack"
                    title="返回"
                >
                    <i class="iconfont icon-fanhui text-base sm:text-lg"></i>
                    <span class="sm:inline hidden text-sm font-medium">返回</span>
                </button>
            </div>
        </div>

        <!-- 主容器：移动端横向占满屏幕，大屏幕保持原宽度 -->
        <div class="flex-1 w-full px-4 sm:max-w-5xl sm:mx-auto pt-2 sm:pt-6 lg:pt-8 pb-20 sm:pb-0">
            <!-- 2. 用户信息区（核心优化：移动端关注按钮与信息同行显示） -->
            <div class="py-2 sm:py-6 border-b border-gray-100">
                <div class="flex items-center justify-between gap-2 sm:gap-4">
                    <div class="flex items-center gap-2 sm:gap-4 flex-1 min-w-[150px]">
                        <img
                            :src="quote.userInfo?.avatarUrl || defaultAvatar"
                            alt="作者头像"
                            class="w-8 sm:w-12 h-8 sm:h-12 rounded-full object-cover"
                        >
                        <div class="min-w-0">
                            <div class="text-sm sm:text-base font-medium text-gray-900 truncate">{{ quote.userInfo?.nickname|| '未知用户' }}</div>
                            <div class="flex items-center gap-1.5 sm:gap-4 mt-0.5 text-xs sm:text-sm text-gray-500">
                                <span class="truncate">{{ formatDateTime(quote.createdTime) }}</span>
                                <span class="flex items-center gap-1">
                                    <ViewCount :contentId="quote.id" :fromList="false" :author="isAuthor" />
                                </span>
                            </div>
                        </div>
                    </div>
                    <button
                        v-if="store.state.user && store.state.user.id !== quote.createdId"
                        class="text-xs px-2.5 py-1 rounded-full transition-all text-white font-medium"
                        :class="quote.follow
                                            ? 'bg-gray-400 hover:bg-gray-500'
                                            : 'bg-amber-400 hover:bg-amber-600'"
                        @click.stop="toggleFollow(quote)"
                        :disabled="followLoading[quote.createdId]"
                    >
                        <span v-if="followLoading[quote.createdId]">
                                            <i class="iconfont icon-jiazai animate-spin mr-0.5 text-xs"></i>
                                        </span>
                        <span v-else>{{ quote.follow ? '已关注' : '关注' }}</span>
                    </button>
                </div>
            </div>

            <!-- 3. 引文内容区 -->
            <div class="py-4 sm:py-6 lg:py-10 border-b border-gray-100">
                <div class="text-lg sm:text-xl md:text-2xl font-serif text-gray-800 italic text-center whitespace-pre-wrap leading-relaxed">
                    {{ quote.content }}
                </div>
                <div class="mt-4 sm:mt-6 text-center text-xs sm:text-sm text-gray-500">
                    —— 出自
                    <span v-if="quote.author">{{ quote.author }}</span>
                    <span v-if="quote.source && quote.source">·</span>
                    <span v-if="quote.source">《{{ quote.source }}》</span>
                </div>
            </div>

            <!-- 4. 简介/评论标签栏 -->
            <div class="border-b border-gray-200 sticky top-10 sm:top-14 bg-white z-20">
                <div class="w-full sm:max-w-5xl sm:mx-auto flex">
                    <button
                        class="flex-1 py-3 sm:py-4 px-3 sm:px-4 text-center font-medium text-xs sm:text-sm transition-all"
                        :class="{
                            'text-blue-600 border-b-2 border-blue-600': activeTab === 'intro',
                            'text-gray-500 hover:text-gray-700': activeTab !== 'intro'
                        }"
                        @click="activeTab = 'intro'"
                    >
                        简介
                    </button>
                    <button
                        class="flex-1 py-3 sm:py-4 px-3 sm:py-4 text-center font-medium text-xs sm:text-sm transition-all"
                        :class="{
                            'text-blue-600 border-b-2 border-blue-600': activeTab === 'comments',
                            'text-gray-500 hover:text-gray-700': activeTab !== 'comments'
                        }"
                        @click="activeTab = 'comments'"
                    >
                        评论 ({{ totalCommentCount || 0 }})
                    </button>
                </div>
            </div>

            <!-- 5. 标签内容区 -->
            <div class="py-4 sm:py-6">
                <!-- 5.1 简介区 -->
                <div v-show="activeTab === 'intro'">
                    <div class="mb-6 sm:mb-8">
                        <h4 class="text-xs sm:text-sm font-medium text-gray-500 mb-2 sm:mb-3">相关标签</h4>
                        <div class="flex flex-wrap gap-2">
                            <span
                                v-for="tag in quote?.tags || []"
                                :key="tag.id"
                                class="px-2.5 sm:px-3 py-1 sm:py-1.5 bg-gray-50 text-gray-700 rounded-full text-xs cursor-pointer hover:bg-gray-100 transition-colors"
                                @click="showRelatedByTag(tag.id)"
                            >
                                {{ tag.name }}
                            </span>
                        </div>
                    </div>

                    <div>
                        <!-- AI解读标题 + 展开/收起按钮（蓝色字体） -->
                        <h4 class="flex items-center text-xs sm:text-sm font-medium text-gray-500 mb-2 sm:mb-3">
                            AI解读
                            <button
                                @click="toggleAiExpand"
                                class="ml-2 text-blue-600 hover:underline transition-colors"
                                :disabled="aiLoading"
                            >
                                {{ isAiExpanded ? '收起' : '展开' }}
                            </button>
                        </h4>

                        <!-- AI解读内容区（仅展开时显示） -->
                        <div v-if="isAiExpanded" class="bg-gray-50 rounded-lg p-3 sm:p-4 lg:p-6">
                            <div v-if="aiLoading" class="flex flex-col items-center justify-center py-6 sm:py-8">
                                <div class="w-6 sm:w-8 h-6 sm:h-8 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin mb-2 sm:mb-3"></div>
                                <p class="text-xs text-gray-500">AI正在分析引文，请稍候...</p>
                            </div>
                            <div v-else-if="aiError" class="flex flex-col items-center justify-center py-6 sm:py-8 text-center">
                                <i class="iconfont icon-cuowu text-xl sm:text-2xl mb-2 sm:mb-3 text-red-400"></i>
                                <p class="text-xs sm:text-sm text-gray-600 mb-2 sm:mb-3">获取AI解读失败</p>
                                <button
                                    class="px-2.5 sm:px-3 py-1 sm:py-1 bg-blue-50 text-blue-600 rounded-md hover:bg-blue-100 transition-colors text-xs"
                                    @click="fetchAIAnalysis"
                                >
                                    重试
                                </button>
                            </div>
                            <div v-else class="text-xs sm:text-sm text-gray-700 markdown-content" :key="renderKey">
                                <div v-html="renderedMarkdown"></div>
                                <!-- 解读内容底部：收起按钮（蓝色字体） -->
                                <button
                                    @click="toggleAiExpand"
                                    class="mt-3 inline-block text-blue-600 hover:underline transition-colors"
                                >
                                    收起
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 5.2 评论区（仅保留评论列表，移除原评论框） -->
                <div v-show="activeTab === 'comments'">
                    <!-- 评论列表（空状态/有数据状态） -->
                    <div v-if="comments.length > 0" class="space-y-4 sm:space-y-6 mb-6 sm:mb-8">
                        <div
                            class="border-b border-gray-100 pb-4 sm:pb-6"
                            v-for="comment in comments"
                            :key="comment.commentId"
                        >
                            <div class="flex justify-between items-start mb-2 sm:mb-3">
                                <div class="flex items-center gap-2 sm:gap-3">
                                    <img
                                        :src="comment.user.avatarUrl || defaultAvatar"
                                        alt="用户头像"
                                        class="w-7 sm:w-8 h-7 sm:h-8 rounded-full object-cover"
                                    >
                                    <div>
                                        <div class="text-xs sm:text-sm font-medium text-gray-800">{{ comment.user.nickname || '匿名用户' }}</div>
                                        <div class="text-[10px] sm:text-xs text-gray-500">{{ formatDateTime(comment.createdTime) }}</div>
                                    </div>
                                </div>
                            </div>

                            <div class="text-xs sm:text-sm text-gray-700 mb-3 sm:mb-4">
                                {{ comment.content }}
                            </div>

                            <div class="flex gap-4 sm:gap-6 text-[10px] sm:text-xs">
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
                                    class="flex items-center gap-1.5 text-gray-500 hover:text-blue-600 transition-colors"
                                    @click.stop="toggleReplyBox(comment.commentId)"
                                >
                                    <i class="iconfont icon-huifu"></i>
                                    <span>回复</span>
                                </button>
                            </div>

                            <!-- 回复输入框（保留评论内回复功能） -->
                            <div
                                class="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-gray-50"
                                v-if="showReplyBox === comment.commentId"
                            >
                                <textarea
                                    v-model="replyContent[comment.commentId]"
                                    :placeholder="`回复 @${comment.user.nickname || '匿名用户'}：`"
                                    rows="2"
                                    maxlength="300"
                                    class="w-full bg-gray-50 border border-gray-200 rounded-md px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-transparent resize-none"
                                ></textarea>
                                <div class="flex justify-between items-center mt-2">
                                    <span class="text-[10px] sm:text-xs text-gray-500">{{ (replyContent[comment.commentId] || '').length }}/300</span>
                                    <div class="flex gap-2">
                                        <button
                                            class="px-2.5 sm:px-3 py-1 text-[10px] sm:text-xs border border-gray-200 text-gray-600 rounded-md hover:bg-gray-50 transition-colors"
                                            @click.stop="toggleReplyBox(null)"
                                        >
                                            取消
                                        </button>
                                        <button
                                            class="px-2.5 sm:px-3 py-1 text-[10px] sm:text-xs bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                                            :disabled="submittingReply[comment.commentId] || !(replyContent[comment.commentId]?.trim())"
                                            @click.stop="submitReply(comment.commentId, comment.postId, comment.userId)"
                                        >
                                            {{ submittingReply[comment.commentId] ? '回复中...' : '回复' }}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <!-- 回复列表 -->
                            <div class="mt-3 sm:mt-4 ml-1 sm:ml-2 space-y-2 sm:space-y-3 pl-4 sm:pl-6 border-l-2 border-gray-50" v-if="comment.replyList && comment.replyList.length > 0">
                                <div
                                    class="bg-gray-50 p-2 sm:p-3 rounded-md"
                                    v-for="reply in comment.replyList"
                                    :key="reply.replyId"
                                >
                                    <div class="flex gap-1.5 sm:gap-2">
                                        <img
                                            :src="reply.user.avatarUrl || defaultAvatar"
                                            alt="用户头像"
                                            class="w-5 sm:w-6 h-5 sm:h-6 rounded-full object-cover flex-shrink-0"
                                        >
                                        <div class="flex-1">
                                            <div class="flex flex-wrap gap-1.5 sm:gap-2 items-center mb-1">
                                                <span class="text-[10px] sm:text-xs font-medium text-gray-800">{{ reply.user.nickname || '匿名用户' }}</span>
                                                <span class="text-[10px] sm:text-xs text-gray-500">{{ formatDateTime(reply.createdTime) }}</span>
                                            </div>
                                            <div class="text-[10px] sm:text-xs text-gray-700 mb-1.5 sm:mb-2">
                                                <span v-if="reply.repliedNickname" class="text-blue-600">
                                                    @{{ reply.repliedNickname }}：
                                                </span>
                                                {{ reply.content }}
                                            </div>
                                            <div class="flex gap-3 sm:gap-4 text-[10px] sm:text-xs">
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
                                                    class="flex items-center gap-1 text-gray-500 hover:text-blue-600 transition-colors"
                                                    @click.stop="replyToReply(comment.commentId, reply)"
                                                >
                                                    <i class="iconfont icon-huifu"></i>
                                                    <span>回复</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    v-if="comment.replyCount > comment.replyList.length"
                                    class="text-blue-600 text-[10px] sm:text-xs hover:underline w-full text-center py-1.5 sm:py-2"
                                    @click="loadMoreReplies(comment.commentId)"
                                    :disabled="loadingMoreReplies[comment.commentId]"
                                >
                                    {{ loadingMoreReplies[comment.commentId] ? '加载中...' : `查看更多回复 (${comment.replyCount - comment.replyList.length})` }}
                                </button>
                            </div>
                        </div>

                        <!-- 加载更多评论 -->
                        <div v-if="hasMoreComments" class="text-center py-3 sm:py-4">
                            <button
                                class="px-5 sm:px-6 py-1.5 sm:py-2 border border-gray-200 text-gray-700 rounded-md hover:bg-gray-50 transition-colors text-xs sm:text-sm"
                                @click="loadMoreComments"
                                :disabled="loadingMoreComments"
                            >
                                {{ loadingMoreComments ? '加载中...' : '加载更多评论' }}
                            </button>
                        </div>
                    </div>

                    <!-- 评论空状态 -->
                    <div v-else class="py-12 sm:py-16 flex flex-col items-center justify-center text-gray-500">
                        <i class="iconfont icon-kongshuju text-3xl sm:text-4xl mb-3 sm:mb-4 text-gray-200"></i>
                        <p class="text-xs sm:text-sm mb-2">暂无评论，快来抢沙发吧～</p>
                        <p class="text-[10px] sm:text-xs text-gray-400">发表你的观点，与其他用户交流</p>
                    </div>
                </div>
            </div>
        </div>

        <!-- 6. 底部交互区（核心优化：评论编辑模式切换） -->
        <!-- 非编辑模式：评论框 + 点赞/收藏/评论/分享图标 -->
        <div
            v-if="!isCommentEditing"
            class="sticky bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40 px-4 py-2 sm:px-6 sm:py-3"
            @click.stop
        >
            <div class="w-full flex items-center gap-3 sm:gap-4">
                <!-- 左侧：评论输入框（点击触发编辑模式） -->
                <div class="relative flex-1">
                    <textarea
                        v-model="newComment"
                        placeholder="分享你的看法吧～"
                        rows="1"
                        maxlength="500"
                        class="w-full bg-gray-50 border border-gray-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent resize-none cursor-text"
                        @click.stop="enterCommentEditMode"
                    ></textarea>
                    <!-- 字数统计（右下角悬浮） -->
                    <span class="absolute right-4 bottom-2 text-[10px] text-gray-400">
                        {{ newComment.length }}/500
                    </span>
                </div>

                <!-- 中间：功能图标组（动态显示文字/数值，上下排列） -->
                <div class="flex gap-3 sm:gap-4 items-center">
                    <!-- 点赞按钮：0显示文字，有值显示数值 -->
                    <button
                        class="flex flex-col items-center gap-0.5 text-center"
                        :class="{ 'text-red-500': quote.isLiked }"
                        @click.stop="toggleLike"
                        title="点赞"
                    >
                        <i v-if="!quote.isLiked" class="iconfont icon-icon text-lg"></i>
                        <i v-else class="iconfont icon-icon text-lg fill-red"></i>
                        <span class="text-[10px]" v-if="quote.likeCount && quote.likeCount > 0">{{ quote.likeCount }}</span>
                        <span class="text-[10px]" v-else>点赞</span>
                    </button>

                    <!-- 收藏按钮：0显示文字，有值显示数值 -->
                    <button
                        class="flex flex-col items-center gap-0.5 text-center"
                        :class="{ 'text-amber-500': quote.isFavorited }"
                        @click.stop.prevent="handleFavoriteClick"
                        title="收藏"
                    >
                        <i v-if="!quote.isFavorited" class="iconfont icon-shoucang text-lg"></i>
                        <i v-else class="iconfont icon-shoucang1 text-lg"></i>
                        <span class="text-[10px]" v-if="!folderLoading && quote.favoriteCount && quote.favoriteCount > 0">{{ quote.favoriteCount }}</span>
                        <span class="text-[10px]" v-else-if="!folderLoading">收藏</span>
                        <i v-else class="iconfont icon-jiazai animate-spin text-[10px]"></i>
                    </button>

                    <!-- 评论按钮：0显示文字，有值显示数值 -->
                    <button
                        class="flex flex-col items-center gap-0.5 text-center"
                        @click.stop="switchToComments"
                        title="评论"
                    >
                        <i class="iconfont icon-pinglun text-lg text-gray-500"></i>
                        <span class="text-[10px]" v-if="totalCommentCount && totalCommentCount > 0">{{ totalCommentCount }}</span>
                        <span class="text-[10px]" v-else>评论</span>
                    </button>

                    <!-- 分享按钮：固定显示文字 -->
                    <button
                        class="flex flex-col items-center gap-0.5 text-center"
                        @click.stop="showShareModal = true"
                        title="分享"
                    >
                        <i class="iconfont icon-a-xianxingfenxiang text-lg text-gray-500"></i>
                        <span class="text-[10px]">分享</span>
                    </button>
                </div>
            </div>
        </div>

        <!-- 编辑模式：左侧评论框 + 右侧发布按钮 + 表情选择器 -->
        <div
            v-else
            class="sticky bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50"
            ref="commentEditContainer"
            @click.stop
        >
            <!-- 1. 评论输入与发布区 -->
            <div class="px-4 py-3 sm:px-6 flex items-center gap-3">
                <!-- 左侧：评论输入框（更高高度，支持多行） -->
                <textarea
                    v-model="newComment"
                    placeholder="分享你的看法吧～"
                    rows="3"
                    maxlength="500"
                    class="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent resize-none"
                    ref="commentInput"
                ></textarea>

                <!-- 右侧：发布按钮（突出显示） -->
                <button
                    class="w-16 sm:w-20 h-10 sm:h-12 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium text-sm flex items-center justify-center"
                    :disabled="submittingComment || !(newComment?.trim())"
                    @click.stop="submitCommentAndExitEditMode"
                >
                    {{ submittingComment ? '发布中' : '发布' }}
                </button>
            </div>

            <!-- 2. 表情选择器（固定高度，横向滚动） -->
            <div class="px-4 py-2 border-t border-gray-100 bg-gray-50 overflow-x-auto">
                <div class="flex gap-2 sm:gap-3 pb-1 min-w-max">
                    <button
                        v-for="(emoji, index) in emojiList"
                        :key="index"
                        class="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white transition-colors text-lg"
                        @click.stop="insertEmoji(emoji)"
                        title="插入表情"
                    >
                        {{ emoji }}
                    </button>
                </div>
            </div>
        </div>

        <!-- 原有功能组件保留 -->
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
import ViewCount from '@/components/ViewCount.vue'
import ShareLink from '@/components/ShareLink.vue'
import { computed, onMounted, ref, watch, onUnmounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from '@/api'
import { showToast } from '@/utils/toast'
import { useStore } from 'vuex'
import { marked } from 'marked'
import DOMPurify from 'dompurify'

// 基础状态
const isMobile = ref(false)
const route = useRoute()
const router = useRouter()
const store = useStore()
const defaultAvatar = '/images/default-avatar.jpg' // 仿B站默认头像
// 新增：评论编辑模式状态（核心优化点）
const isCommentEditing = ref(false)
// 新增：编辑模式容器引用（用于判断点击区域）
const commentEditContainer = ref(null)
// 新增：评论输入框引用（用于光标操作）
const commentInput = ref(null)
// 新增：常用表情列表
const emojiList = ref([
    '😂', '👍', '❤️', '✨', '🎉', '😊', '👏', '💯', '🔥', '🌟',
    '😎', '🤔', '🤩', '🥰', '😘', '😉', '🙏', '💪', '加油', '666'
])

// 引文核心数据
const quote = ref(null)
const activeTab = ref('intro') // 标签页：intro-简介，comments-评论
const showShareModal = ref(false)

// AI解读相关（仿B站简介拓展）
const isAiExpanded = ref(false)
const aiLoading = ref(false)
const aiError = ref(false)
const aiContent = ref('')
const renderKey = ref(0)

// 评论相关（仿B站评论区逻辑）
const comments = ref([])
const newComment = ref('')
const submittingComment = ref(false)
const totalCommentCount = ref(0)
const hasMoreComments = ref(true)
const commentPage = ref(1)
const commentPageSize = ref(10)
const loadingMoreComments = ref(false)

// 回复相关（仿B站嵌套回复）
const showReplyBox = ref(null)
const replyContent = ref({})
const submittingReply = ref({})
const loadingMoreReplies = ref({})

// 收藏相关（保留原有逻辑，组件不重构）
const showFavoritePanel = ref(false)
const favoriteFolders = ref([])
const selectedQuote = ref(null)
const folderLoading = ref(false)

// 删除相关（仿B站删除确认）
const showDeleteConfirm = ref(false)
const deleteDialogTitle = ref('')
const deleteDialogContent = ref('')
const deleteTarget = ref({ type: '', commentId: null, replyId: null })
// 关注状态（补充原有缺失的following状态）
const following = ref(false)
const followLoading = ref({})
// 关注/取消关注
const toggleFollow = async (quote) => {
    if (!store.state.user) {
        showToast('请先登录')
        return router.push('/login')
    }
    const targetUserId = quote.createdId
    followLoading.value = { ...followLoading.value, [targetUserId]: true }
    try {
        const wasFollowing = quote.follow
        quote.follow = !wasFollowing

        let response
        if (wasFollowing) {
            response = await axios.post(`/user/relations/unfollow?targetUserId=${Number(targetUserId)}`)
        } else {
            response = await axios.post(`/user/relations/follow?targetUserId=${Number(targetUserId)}`)
        }
        if (response.data.code !== 200) {
            quote.follow = wasFollowing
            showToast(response.data.message || '操作失败')
        } else {
            showToast(quote.follow ? '关注成功' : '已取消关注')
        }
    } catch (error) {
        console.error('关注操作失败:', error)
        quote.follow = !quote.follow
        showToast(error.response?.data?.message || '操作失败，请重试')
    } finally {
        followLoading.value = { ...followLoading.value, [targetUserId]: false }
    }
}

// ---------------------- 新增：评论编辑模式核心方法 ----------------------
// 进入评论编辑模式
const enterCommentEditMode = async () => {
    // 未登录拦截
    if (!store.state.user) {
        showToast('请先登录')
        return router.push('/login')
    }

    isCommentEditing.value = true
    // 切换后自动聚焦输入框
    await nextTick()
    if (commentInput.value) {
        commentInput.value.focus()
        // 光标定位到内容末尾
        const len = newComment.value.length
        commentInput.value.setSelectionRange(len, len)
    }
    // 自动切换到评论标签页
    activeTab.value = 'comments'
    // 滚动到评论区
    setTimeout(() => {
        const commentSection = document.querySelector('.border-b.border-gray-200.sticky')
        if (commentSection) commentSection.scrollIntoView({ behavior: 'smooth' })
    }, 100)
}

// 提交评论并退出编辑模式
const submitCommentAndExitEditMode = async () => {
    const result = await submitComment()
    // 提交成功或失败都退出编辑模式
    if (result) {
        newComment.value = '' // 成功清空内容
    }
    isCommentEditing.value = false
}

// 插入表情到评论框（光标位置）
const insertEmoji = (emoji) => {
    if (!commentInput.value) return
    const input = commentInput.value
    const start = input.selectionStart
    const end = input.selectionEnd
    // 在光标位置插入表情
    newComment.value = newComment.value.substring(0, start) + emoji + newComment.value.substring(end)
    // 重新定位光标
    nextTick(() => {
        input.setSelectionRange(start + emoji.length, start + emoji.length)
        input.focus()
    })
}

// 点击空白处退出编辑模式
const handleOutsideClick = (e) => {
    if (isCommentEditing.value && commentEditContainer.value && !commentEditContainer.value.contains(e.target)) {
        isCommentEditing.value = false
    }
}

// ---------------------- 原有方法保留/优化 ----------------------
// AI解读展开/收起切换方法
const toggleAiExpand = () => {
    if (!isAiExpanded.value) {
        // 展开时调用AI解读接口
        fetchAIAnalysis()
    }
    // 切换展开/收起状态
    isAiExpanded.value = !isAiExpanded.value
}

// 屏幕尺寸检测（适配移动端）
const checkScreenSize = () => {
    isMobile.value = window.innerWidth < 768
}

// 判断是否为引文作者
const isAuthor = computed(() => {
    return store.state.user && quote.value && store.state.user.id === quote.value.createdId
})

// 返回上一层（仿B站返回逻辑，不固定跳转）
const goBack = () => {
    router.back()
}

// 切换到评论标签
const switchToComments = () => {
    activeTab.value = 'comments'
    // 滚动到评论区（仿B站平滑滚动）
    setTimeout(() => {
        const commentSection = document.querySelector('.border-b.border-gray-200.sticky')
        if (commentSection) commentSection.scrollIntoView({ behavior: 'smooth' })
    }, 100)
}

// 格式化时间（仿B站时间格式）
const formatDateTime = (dateString) => {
    if (!dateString) return ''
    const options = {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    }
    return new Date(dateString).toLocaleString('zh-CN', options).replace(/\//g, '-')
}

// 获取引文详情
const fetchQuoteDetail = async () => {
    try {
        const response = await axios.get(`/quote/detail/${route.params.id}`)
        if (response.data.code === 200) {
            quote.value = {
                ...response.data.data,
                tags: Array.isArray(response.data.data.tags) ? response.data.data.tags : []
            }
            // 登录状态下加载互动数据
            if (store.state.user) {
                await Promise.all([
                    fetchFavoriteStatus(),
                    fetchLikeStatus(),
                    fetchFavoriteCountsForQuote(),
                    fetchComments( true)
                ])
            }
        } else {
            showToast('加载引文详情失败')
        }
    } catch (error) {
        console.error('加载引文详情失败:', error)
        showToast('加载详情失败，请重试')
    }
}

// 补充：获取关注状态
const fetchFollowStatus = async () => {
    if (!quote.value || !store.state.user) return
    try {
        const response = await axios.get('/follow/status', {
            params: {
                userId: store.state.user.id,
                targetId: quote.value.createdId
            }
        })
        if (response.data.code === 200) {
            following.value = response.data.data.isFollowed
            quote.value.isFollowed = response.data.data.isFollowed
        }
    } catch (error) {
        console.error('获取关注状态失败:', error)
    }
}

// 获取AI解读（仿B站简介拓展内容）
const fetchAIAnalysis = async () => {
    if (!quote.value) return
    aiLoading.value = true
    aiError.value = false
    aiContent.value = ''

    // 检测是否为诗歌标签（ID=31）
    const isPoetry = quote.value.tags?.some(tag => tag.id === 31) ? 'true' : 'false'

    try {
        const response = await axios.post('/ai/appreciation', {
            userId: store.state.user?.id || '',
            content: quote.value.content,
            source: quote.value.source || '',
            author: quote.value.author || '',
            id: quote.value.id,
            isPoetry
        })

        if (response.data?.data) {
            aiContent.value = response.data.data
            renderKey.value += 1 // 强制重新渲染
        } else {
            aiError.value = true
            showToast(response.data?.message || '获取AI解读失败')
        }
    } catch (error) {
        console.error('获取AI解读失败:', error)
        aiError.value = true
        showToast('获取AI解读失败，请重试')
    } finally {
        aiLoading.value = false
    }
}

// 渲染Markdown（防XSS处理）
const renderedMarkdown = computed(() => {
    if (!aiContent.value) return ''
    try {
        // 提取代码块中的Markdown内容
        const codeBlockMatch = aiContent.value.match(/```markdown([\s\S]*?)```/i)
        const markdownContent = codeBlockMatch?.[1]?.trim() || aiContent.value
        // 解码HTML实体并净化
        const decodedContent = decodeHtmlEntities(markdownContent)
        const rawHtml = marked.parse(decodedContent)
        return DOMPurify.sanitize(rawHtml)
    } catch (error) {
        console.error('Markdown解析错误:', error)
        return '<p class="text-red-500 text-xs">内容解析失败，请重试</p>'
    }
})

// HTML实体解码
const decodeHtmlEntities = (text) => {
    const entities = {
        '&quot;': '"',
        '&amp;': '&',
        '&lt;': '<',
        '&gt;': '>',
        '&nbsp;': ' ',
        '&#39;': "'"
    }
    return text.replace(/&(?:quot|amp|lt|gt|nbsp|#39);/g, match => entities[match] || match)
}

// 评论相关方法（优化返回值用于编辑模式）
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

            // 初始化回复状态
            records.forEach(comment => {
                if (!replyContent.value[comment.commentId]) replyContent.value[comment.commentId] = ''
                if (!submittingReply.value[comment.commentId]) submittingReply.value[comment.commentId] = false
                if (!loadingMoreReplies.value[comment.commentId]) loadingMoreReplies.value[comment.commentId] = false
            })

            // 判断是否有更多评论
            hasMoreComments.value = data.total > commentPage.value * commentPageSize.value
            comments.value.push(...records)
        } else {
            showToast('加载评论失败')
        }
    } catch (error) {
        console.error('加载评论失败:', error)
        showToast('加载评论失败，请重试')
    }
}

// 提交评论（优化：返回Promise用于编辑模式控制）
const submitComment = async () => {
    if (!store.state.user) {
        showToast('请先登录')
        await router.push('/login')
        return false
    }

    const content = newComment.value.trim()
    if (!content) {
        showToast('评论内容不能为空')
        return false
    }

    submittingComment.value = true
    try {
        const response = await axios.post('/comment/create', {
            content,
            postId: quote.value.id
        })

        if (response.data.code === 200) {
            showToast('评论发布成功')
            await fetchComments(true) // 刷新评论列表
            // totalCommentCount.value++
            return true
        } else {
            showToast(response.data.message || '发布失败')
            return false
        }
    } catch (error) {
        console.error('发布评论失败:', error)
        showToast(error.response.data.message || '发布评论失败，请重试')
        return false
    } finally {
        submittingComment.value = false
    }
}

const loadMoreComments = async () => {
    if (loadingMoreComments.value || !hasMoreComments.value) return
    loadingMoreComments.value = true
    commentPage.value++
    await fetchComments()
    loadingMoreComments.value = false
}

// 回复相关方法
const toggleReplyBox = (commentId) => {
    if (!store.state.user) {
        showToast('请先登录')
        return router.push('/login')
    }
    showReplyBox.value = showReplyBox.value === commentId ? null : commentId
    if (commentId) replyContent.value[commentId] = '' // 清空回复内容
}

const submitReply = async (commentId, postId, repliedUserId) => {
    if (!store.state.user) {
        showToast('请先登录')
        return router.push('/login')
    }

    const content = replyContent.value[commentId]?.trim()
    if (!content) {
        showToast('回复内容不能为空')
        return
    }

    submittingReply.value[commentId] = true
    try {
        const response = await axios.post('/comment/create', {
            parentId: commentId,
            content,
            postId,
            repliedUserId
        })

        if (response.data.code === 200) {
            showToast('回复成功')
            await toggleReplyBox(null) // 关闭回复框
            await fetchComments(true) // 刷新评论列表
        } else {
            showToast(response.data.message || '回复失败')
        }
    } catch (error) {
        console.error('提交回复失败:', error)
        showToast('回复失败，请重试')
    } finally {
        submittingReply.value[commentId] = false
    }
}

const replyToReply = (commentId, reply) => {
    toggleReplyBox(commentId)
    // 填充@内容
    replyContent.value[commentId] = `@${reply.user.nickname || '匿名用户'}：`
    // 聚焦到输入框
    setTimeout(() => {
        const textarea = document.querySelector(`textarea[placeholder^="回复 @${reply.user.nickname}"]`)
        if (textarea) textarea.focus()
    }, 100)
}

const loadMoreReplies = async (commentId) => {
    if (loadingMoreReplies.value[commentId]) return
    loadingMoreReplies.value[commentId] = true

    try {
        const comment = comments.value.find(c => c.commentId === commentId)
        if (!comment) return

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
            if (!comment.replyList) comment.replyList = []
            comment.replyList.push(...newReplies)
        } else {
            showToast('加载回复失败')
        }
    } catch (error) {
        console.error('加载回复失败:', error)
        showToast('加载回复失败，请重试')
    } finally {
        loadingMoreReplies.value[commentId] = false
    }
}

// 点赞相关方法
const toggleCommentLike = async (commentId) => {
    if (!store.state.user) {
        showToast('请先登录')
        return router.push('/login')
    }

    const comment = comments.value.find(c => c.commentId === commentId)
    if (!comment) return

    const wasLiked = comment.like
    // 先更新UI
    comment.like = !wasLiked
    comment.likeCount = wasLiked
        ? Math.max(0, (comment.likeCount || 0) - 1)
        : (comment.likeCount || 0) + 1

    try {
        const response = await axios.post(`/comment/${commentId}/like`)
        if (response.data.code !== 200) throw new Error()
    } catch (error) {
        // 回滚UI
        comment.like = wasLiked
        comment.likeCount = wasLiked
            ? (comment.likeCount || 0) + 1
            : Math.max(0, (comment.likeCount || 0) - 1)
        showToast('点赞操作失败')
    }
}

const toggleReplyLike = async (replyId) => {
    if (!store.state.user) {
        showToast('请先登录')
        return router.push('/login')
    }

    // 查找目标回复
    let targetReply = null
    for (const comment of comments.value) {
        targetReply = comment.replyList?.find(r => r.replyId === replyId)
        if (targetReply) break
    }
    if (!targetReply) return

    const wasLiked = targetReply.liked
    // 先更新UI
    targetReply.liked = !wasLiked
    targetReply.likeCount = wasLiked
        ? Math.max(0, (targetReply.likeCount || 0) - 1)
        : (targetReply.likeCount || 0) + 1

    try {
        const response = await axios.post(`/comment/${replyId}/like`)
        if (response.data.code !== 200) throw new Error()
    } catch (error) {
        // 回滚UI
        targetReply.liked = wasLiked
        targetReply.likeCount = wasLiked
            ? (targetReply.likeCount || 0) + 1
            : Math.max(0, (targetReply.likeCount || 0) - 1)
        showToast('点赞操作失败')
    }
}

const toggleLike = async () => {
    if (!store.state.user) {
        showToast('请先登录')
        return router.push('/login')
    }
    if (!quote.value) return

    const wasLiked = quote.value.isLiked
    // 先更新UI
    quote.value.isLiked = !wasLiked
    quote.value.likeCount = wasLiked
        ? Math.max(0, (quote.value.likeCount || 0) - 1)
        : (quote.value.likeCount || 0) + 1

    try {
        const response = await axios.post('/like/toggle', {
            userId: quote.value.createdId,
            operatorUserId: store.state.user.id,
            entityType: 0, // 0表示文案
            entityId: String(quote.value.id),
            content: quote.value.content
        })

        if (response.data.code !== 200) throw new Error()
        quote.value.likeCount = response.data.data.currentCount // 同步最新计数
    } catch (error) {
        // 回滚UI
        quote.value.isLiked = wasLiked
        quote.value.likeCount = wasLiked
            ? (quote.value.likeCount || 0) + 1
            : Math.max(0, (quote.value.likeCount || 0) - 1)
        showToast('点赞操作失败')
    }
}

// 收藏相关方法（保留原有逻辑）
const fetchFavoriteStatus = async () => {
    try {
        const response = await axios.post('/favorite/status', [quote.value.id], {
            params: { userId: store.state.user.id }
        })
        if (response.data.code === 200) {
            const statusMap = new Map(
                Object.entries(response.data.data).map(([qId, favorited]) => [Number(qId), Boolean(favorited)])
            )
            quote.value.isFavorited = statusMap.get(quote.value.id) || false
        }
    } catch (error) {
        console.error('获取收藏状态失败:', error)
    }
}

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

const fetchFavoriteFolders = async () => {
    try {
        const response = await axios.get('/favorite/folder/list', {
            params: { userId: store.state.user?.id }
        })
        if (response.data.code === 200) {
            favoriteFolders.value = response.data.data
        }
    } catch (error) {
        console.error('获取收藏夹失败:', error)
    }
}

const handleFavoriteClick = async () => {
    if (!store.state.user) {
        showToast('请先登录')
        return router.push('/login')
    }
    if (quote.value.isFavorited) {
        // 取消收藏
        await removeFavorite()
        showToast('已取消收藏')
    } else {
        // 显示收藏面板
        selectedQuote.value = quote.value
        showFavoritePanel.value = true
        await fetchFavoriteFolders()
    }
}

const removeFavorite = async () => {
    try {
        const response = await axios.post('/favorite/remove', null, {
            params: { quoteId: quote.value.id, userId: store.state.user.id }
        })
        if (response.data.code === 200) {
            quote.value.isFavorited = false
            await fetchFavoriteCountsForQuote()
        }
    } catch (error) {
        console.error('取消收藏失败:', error)
        showToast('取消收藏失败')
    }
}

const handleFavoriteConfirm = async ({ quoteId, folderId }) => {
    try {
        const response = await axios.post('/favorite/add', null, {
            params: { userId: store.state.user.id, quoteId, folderId }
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
            params: { userId: store.state.user.id, folderName: folderName.trim() }
        })
        if (response.data.code === 200) {
            showToast('收藏夹创建成功')
            await fetchFavoriteFolders()
        }
    } catch (error) {
        console.error('创建收藏夹失败:', error)
        showToast('创建收藏夹失败')
    } finally {
        folderLoading.value = false
    }
}

const closeFavoritePanel = () => {
    showFavoritePanel.value = false
    selectedQuote.value = null
}

// 删除相关方法
const confirmDelete = async () => {
    const { type, commentId, replyId } = deleteTarget.value
    if (!type || (!commentId && !replyId)) return

    try {
        if (type === 'comment') {
            // 删除评论
            const response = await axios.post('/comment/delete', {
                commentId,
                userId: store.state.user.id
            })
            if (response.data.code === 200) {
                comments.value = comments.value.filter(c => c.commentId !== commentId)
                totalCommentCount.value = Math.max(0, totalCommentCount.value - 1)
                showToast('评论删除成功')
            }
        } else if (type === 'reply') {
            // 删除回复
            const response = await axios.post('/comment/reply/delete', {
                replyId,
                userId: store.state.user.id
            })
            if (response.data.code === 200) {
                const comment = comments.value.find(c => c.commentId === commentId)
                if (comment) {
                    comment.replyList = comment.replyList.filter(r => r.replyId !== replyId)
                    comment.replyCount = Math.max(0, comment.replyCount - 1)
                }
                showToast('回复删除成功')
            }
        }
    } catch (error) {
        console.error('删除失败:', error)
        showToast('删除失败，请重试')
    } finally {
        showDeleteConfirm.value = false
        deleteTarget.value = { type: '', commentId: null, replyId: null }
    }
}

const cancelDelete = () => {
    showDeleteConfirm.value = false
    deleteTarget.value = { type: '', commentId: null, replyId: null }
}

// 查看相关标签引文
const showRelatedByTag = (tagId) => {
    router.push({ path: '/quotes', query: { tagId } })
}

// 获取点赞状态
const fetchLikeStatus = async () => {
    try {
        const response = await axios.post('/like/status', {
            userId: store.state.user.id,
            entities: [{ entityType: 0, entityId: String(quote.value.id) }]
        })
        if (response.data.code === 200) {
            const status = response.data.data.results.find(
                item => item.entityId === String(quote.value.id)
            )
            if (status) {
                quote.value.isLiked = status.liked
                quote.value.likeCount = status.count
            }
        }
    } catch (error) {
        console.error('获取点赞状态失败:', error)
    }
}

// 生命周期
onMounted(() => {
    checkScreenSize()
    window.addEventListener('resize', checkScreenSize)
    fetchQuoteDetail()
})

// 清理监听
onUnmounted(() => {
    window.removeEventListener('resize', checkScreenSize)
})
</script>

<style scoped>
/* 仿B站核心样式 */
/* 基础动画 */
.animate-spin {
    animation: spin 1s linear infinite;
}

@keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}

/* 图标填充色（点赞/收藏） */
.fill-red {
    fill: #ef4444; /* B站点赞红色 */
}

/* Markdown内容样式（仿B站简介） */
.markdown-content {
    @apply prose prose-sm max-w-none;
}

.markdown-content p {
    @apply mb-2 text-gray-700;
}

.markdown-content h2,
.markdown-content h3 {
    @apply font-medium text-gray-800 mt-4 mb-2;
}

.markdown-content h2 {
    @apply text-lg border-b border-gray-200 pb-1;
}

.markdown-content h3 {
    @apply text-base;
}

.markdown-content ul,
.markdown-content ol {
    @apply pl-5 mb-2 list-disc text-gray-700;
}

.markdown-content blockquote {
    @apply border-l-4 border-blue-200 pl-4 italic text-gray-600 my-4;
}

.markdown-content a {
    @apply text-blue-600 hover:underline;
}

/* 互动按钮hover效果（仿B站） */
button:has(.iconfont) {
    @apply transition-colors duration-200;
}

/* 评论区嵌套样式（仿B站） */
.border-l-2.border-gray-50 {
    @apply border-gray-200;
}

/* 空状态样式（仿B站） */
.icon-kongshuju {
    @apply text-gray-200;
}

/* 编辑模式表情选择器样式 */
.overflow-x-auto {
    scrollbar-width: thin;
}
.overflow-x-auto::-webkit-scrollbar {
    @apply h-1;
}
.overflow-x-auto::-webkit-scrollbar-thumb {
    @apply bg-gray-300 rounded-full;
}

/* 适配移动端 */
@media (max-width: 767px) {
    .max-w-5xl {
        @apply px-3;
    }

    .p-6 {
        @apply p-4;
    }

    .text-xl {
        @apply text-lg;
    }

    .text-2xl {
        @apply text-xl;
    }

    /* 移动端互动按钮 */
    .flex.justify-around > button {
        @apply px-2;
    }

    .flex.justify-around span {
        @apply text-xs;
    }

    /* 移动端编辑模式调整 */
    .v-else .w-16 {
        @apply w-14;
    }
    .v-else .text-sm {
        @apply text-xs;
    }
}
</style>
