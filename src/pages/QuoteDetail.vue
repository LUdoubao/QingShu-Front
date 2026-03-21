<template>
    <div class="min-h-screen bg-white text-gray-800 flex flex-col" @click="handleOutsideClick">
        <NavBar v-if="!isMobile"/>
        <!-- 顶部返回栏（新增：滚动超出时显示用户信息） -->
        <div class="fixed top-0 left-0 right-0 bg-white z-30 border-b border-gray-100 w-full">
            <div class="w-full px-4 sm:max-w-5xl sm:mx-auto py-2 sm:py-3 flex items-center justify-between">
                <!-- 返回按钮 -->
                <button
                    class="flex items-center gap-1 text-gray-700 hover:text-gray-900 transition-colors"
                    @click="goBack"
                    title="返回"
                >
                    <i class="iconfont icon-fanhui1 text-lg"></i>
                    <span class="sm:inline hidden text-sm font-medium">返回</span>
                </button>

                <!-- 举报按钮（通过ReportFeature组件实现） -->
                <ReportFeature
                    v-if="!isUserInfoScrolled"
                    targetType="content"
                    :targetInfo="{
                            id: quote?.id,
                            title: quote?.content?.length > 20
                              ? `${quote.content.slice(0, 20)}...`
                              : quote?.content || '未知内容'
                          }"
                />

                <!-- 滚动超出用户信息区时显示的迷你用户信息（核心新增） -->
                <div
                    v-if="quote?.userInfo && isUserInfoScrolled"
                    class="flex items-center gap-2 sm:gap-3 flex-1 max-w-md ml-4 overflow-hidden"
                >
                    <!-- 迷你头像 -->
                    <img
                        :src="quote?.userInfo?.avatarUrl || defaultAvatar"
                        alt="作者头像"
                        class="w-6 sm:w-8 h-6 sm:h-8 rounded-full object-cover flex-shrink-0"
                    >
                    <!-- 迷你昵称 -->
                    <div class="min-w-0 flex-1">
                        <div class="text-xs sm:text-sm font-medium text-gray-900 truncate">{{ quote?.userInfo?.nickname|| '未知用户' }}</div>
                    </div>
                    <!-- 迷你关注按钮 -->
                    <button
                        v-if="store.state.user && store.state.user.id !== quote?.createdId"
                        class="text-[10px] sm:text-xs px-2 py-0.5 rounded-full transition-all text-white font-medium whitespace-nowrap"
                        :class="quote?.follow
                                    ? 'bg-gray-400 hover:bg-gray-500'
                                    : 'bg-amber-400 hover:bg-amber-600'"
                        @click.stop="toggleFollow(quote)"
                        :disabled="followLoading[quote?.createdId]"
                    >
                        <span v-if="followLoading[quote?.createdId]">
                            <i class="iconfont icon-jiazai animate-spin mr-0.5 text-[10px]"></i>
                        </span>
                        <span v-else>{{ quote?.follow ? '已关注' : '关注' }}</span>
                    </button>
                </div>
            </div>
        </div>

        <!-- 主容器：优化内边距，适配顶部固定栏和底部固定评论框 -->
        <div
            class="flex-1 w-full px-4 sm:max-w-5xl sm:mx-auto pt-14 sm:pt-16 lg:pt-18 pb-20 transition-all duration-300"
            :style="{
                paddingBottom: isCommentEditing ? '150px' : '70px'
            }"
        >
            <!-- 用户信息区（核心修改：添加ref标识，滚动超出时隐藏核心元素） -->
            <div ref="userInfoRef" class="py-2 sm:py-6 border-b border-gray-100">
                <div class="flex items-center justify-between gap-2 sm:gap-4">
                    <div class="flex items-center gap-2 sm:gap-4 flex-1 min-w-[150px]">
                        <!-- 原头像（滚动超出时隐藏） -->
                        <img
                            v-if="!isUserInfoScrolled"
                            :src="quote?.userInfo?.avatarUrl || defaultAvatar"
                            alt="作者头像"
                            class="w-8 sm:w-12 h-8 sm:h-12 rounded-full object-cover"
                        >
                        <div class="min-w-0">
                            <!-- 原昵称（滚动超出时隐藏） -->
                            <div v-if="!isUserInfoScrolled" class="text-sm sm:text-base font-medium text-gray-900 truncate">{{ quote?.userInfo?.nickname|| '未知用户' }}</div>
                            <!-- 时间和浏览量（始终显示） -->
                            <div class="flex items-center gap-1.5 sm:gap-4 mt-0.5 text-xs sm:text-sm text-gray-500">
                                <span class="truncate">{{ $formatDateTime(quote?.createdTime) }}</span>
                                <span class="flex items-center gap-1">
                                    <ViewCount v-if="quote"  :contentId="quote.id" :fromList="false" :author="isAuthor" />
                                </span>
                            </div>
                        </div>
                    </div>
                    <!-- 原关注按钮（滚动超出时隐藏） -->
                    <button
                        v-if="!isUserInfoScrolled && store.state.user && store.state.user.id !== quote?.createdId"
                        class="text-xs px-2.5 py-1 rounded-full transition-all text-white font-medium"
                        :class="quote?.follow
                                    ? 'bg-gray-400 hover:bg-gray-500'
                                    : 'bg-amber-400 hover:bg-amber-600'"
                        @click.stop="toggleFollow(quote)"
                        :disabled="followLoading[quote?.createdId]"
                    >
                        <span v-if="followLoading[quote?.createdId]">
                            <i class="iconfont icon-jiazai animate-spin mr-0.5 text-xs"></i>
                        </span>
                        <span v-else>{{ quote?.follow ? '已关注' : '关注' }}</span>
                    </button>
                </div>
            </div>

            <!-- 引文内容区（核心优化：适配多类型文本+PC端排版逻辑） -->
            <div class="py-4 sm:py-6 lg:py-10 border-b border-gray-100">
                <!-- 核心文案内容区（大厂级排版优化：适配诗句/散文/长文本） -->
                <div class="mb-8">
                    <!-- 引文主体：左对齐+左侧标识，诗句自动居中 -->
                    <div class="relative pl-4 border-l-2 border-gray-200 mb-5"
                         :class="{ 'pl-0': isPoetry(quote?.content) }">
                        <div class="text-lg sm:text-xl md:text-2xl font-serif text-gray-800 leading-normal md:leading-relaxed lg:leading-[1.8]
                                    whitespace-pre-wrap font-normal prose prose-sm max-w-none"
                             :class="{
                                 'space-y-2 md:space-y-3 text-center': isPoetry(quote?.content), // 诗句居中+行间距
                                 'max-w-3xl text-left': !isPoetry(quote?.content) // 散文左对齐+限宽
                             }">
                            {{ quote?.content }}
                        </div>
                    </div>

                    <!-- 作者/来源信息：右对齐+视觉层级优化 -->
                    <div class="text-sm text-gray-500 flex items-center flex-wrap gap-1.5 justify-end">
                        <span>——</span>
                        <span v-if="quote?.author" class="font-medium text-gray-600">{{ quote?.author }}</span>
                        <span v-if="quote?.author && quote?.title" class="text-gray-400 mx-0.5">|</span>
                        <span v-if="quote?.title" class="italic text-gray-500">《{{ quote?.title }}》</span>
                    </div>
                </div>

                <!-- 标签和话题统一容器（新增：PC端卡片式布局） -->
                <div v-if="(quote?.tags && quote.tags.length > 0) || (quote?.topics && quote.topics.length > 0)" class="bg-gray-50 rounded-lg p-4 mb-6 border border-gray-100">
                    <!-- 标签区域 -->
                    <div v-if="quote?.tags && quote.tags.length > 0" class="mb-4">
                        <div class="flex items-center text-xs text-gray-500 mb-2">
                            <i class="iconfont icon-biaoqian_o mr-1.5"></i>
                            <span class="font-medium">标签</span>
                        </div>
                        <div class="flex flex-wrap gap-2">
                            <span
                                v-for="tag in quote?.tags || []"
                                :key="tag.id"
                                class="inline-flex items-center gap-1 text-gray-700 text-xs px-3 py-1.5 rounded-full bg-white border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-colors cursor-pointer"
                            >
                                <i class="iconfont icon-biaoqian_o text-xs text-gray-500"></i>
                                {{ tag.name }}
                            </span>
                        </div>
                    </div>

                    <!-- 话题区域（新增） -->
                    <div v-if="quote?.topics && quote.topics.length > 0">
                        <div class="flex items-center text-xs text-blue-600 mb-2">
                            <i class="iconfont icon-huati mr-1.5"></i>
                            <span class="font-medium">话题</span>
                        </div>
                        <div class="overflow-x-auto pb-1 scrollbar-hide">
                            <div class="flex gap-2.5 whitespace-nowrap">
                                <span
                                    v-for="topic in quote.topics"
                                    :key="topic.id"
                                    class="inline-flex items-center gap-1.5 text-blue-700 text-sm px-4 py-2 rounded-full bg-white border border-blue-100 hover:border-blue-200 hover:bg-blue-50 transition-all cursor-pointer"
                                    @click="showRelatedByTopic(topic.id)"
                                >
                                    <i class="iconfont icon-huati text-xs text-blue-500"></i>
                                    {{ topic.name }}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 简介/评论标签栏（保持不变） -->
            <div class="border-b border-gray-200 sticky top-16 sm:top-20 bg-white z-20">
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

            <!-- 标签内容区（保持不变，仅移除原标签展示，已整合到上方卡片） -->
            <div class="py-4 sm:py-6">
                <!-- 简介区 -->
                <div v-show="activeTab === 'intro'">
                    <div>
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

                <!-- 评论区（保持不变） -->
                <div v-show="activeTab === 'comments'">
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
                                        <div class="text-[10px] sm:text-xs text-gray-500">{{ $formatDateTime(comment.createdTime) }}</div>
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
                                    @click.stop="enterReplyEditMode(comment)"
                                >
                                    <span>回复</span>
                                </button>
                                <ReportFeature
                                    targetType="comment"
                                    :targetInfo="{
                                    id: comment.commentId,
                                    title: comment?.content?.length > 20
                                      ? `${comment.content.slice(0, 20)}...`
                                      : comment?.content || '未知内容'
                                  }"
                                />
                            </div>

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
                                                <span class="text-[10px] sm:text-xs text-gray-500">{{ $formatDateTime(reply.createdTime) }}</span>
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
                                                    @click.stop="enterReplyEditMode(comment, reply)"
                                                >
                                                    <span>回复</span>
                                                </button>
                                                <ReportFeature
                                                    targetType="comment"
                                                    :targetInfo="{
                                                        id: reply.replyId,
                                                        title: reply?.content?.length > 20
                                                          ? `${reply.content.slice(0, 20)}...`
                                                          : reply?.content || '未知内容'
                                                      }"
                                                />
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

                    <div v-else class="py-12 sm:py-16 flex flex-col items-center justify-center text-gray-500">
                        <i class="iconfont icon-kongshuju text-3xl sm:text-4xl mb-3 sm:mb-4 text-gray-200"></i>
                        <p class="text-xs sm:text-sm mb-2">暂无评论，快来抢沙发吧～</p>
                        <p class="text-[10px] sm:text-xs text-gray-400">发表你的观点，与其他用户交流</p>
                    </div>
                </div>
            </div>
        </div>

        <!-- 底部交互区（保持不变） -->
        <div
            v-if="!isCommentEditing"
            class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40 px-4 py-2 sm:px-6 sm:py-3 w-full"
            @click.stop
        >
            <div class="w-full flex items-center gap-3 sm:gap-4">
                <div class="relative flex-1">
                <textarea
                    v-model="newComment"
                    placeholder="分享你的看法吧～"
                    rows="1"
                    class="w-full bg-gray-50 border border-gray-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent resize-none cursor-text"
                    @click.stop="enterCommentEditMode(false)"
                ></textarea>
                </div>

                <div class="flex items-center justify-center gap-1 sm:gap-2" style="width: 180px; max-width: 220px;">
                    <button
                        class="flex-1 flex flex-col items-center gap-0.5 py-1 px-1 text-center"
                        :class="{ 'text-red-500': quote?.isLiked }"
                        @click.stop="toggleLike"
                        title="点赞"
                    >
                        <i v-if="!quote?.isLiked" class="iconfont icon-dianzan text-[22px] transition-all duration-300"></i>
                        <i v-else class="iconfont icon-dianzan1 text-[22px] fill-red transition-all duration-300"
                           :class="{ 'like-animation': quote.justLiked }"
                           @animationend="quote.justLiked = false"
                        ></i>
                        <span class="text-[12px] transition-all duration-300"
                              :class="{ 'text-red-600': quote.isLiked }"
                              v-if="quote?.likeCount && quote?.likeCount > 0" >{{ quote?.likeCount }}</span>
                        <span class="text-[12px]" v-else>点赞</span>
                    </button>

                    <button
                        class="flex-1 flex flex-col items-center gap-0.5 py-1 px-1 text-center"
                        :class="{ 'text-amber-500': quote?.isFavorited }"
                        @click.stop.prevent="handleFavoriteClick"
                        title="收藏"
                    >
                        <i v-if="!quote?.isFavorited" class="iconfont icon-shoucang text-[22px]"></i>
                        <i v-else class="iconfont icon-shoucang1 text-[22px]"></i>
                        <span class="text-[12px]" v-if="!folderLoading && quote?.favoriteCount && quote?.favoriteCount > 0">{{ quote?.favoriteCount }}</span>
                        <span class="text-[12px]" v-else-if="!folderLoading">收藏</span>
                        <i v-else class="iconfont icon-jiazai animate-spin text-[12px]"></i>
                    </button>

                    <button
                        class="flex-1 flex flex-col items-center gap-0.5 py-1 px-1 text-center"
                        @click.stop="switchToComments; enterCommentEditMode(false)"
                        title="评论"
                    >
                        <i class="iconfont icon-pinglun text-[22px] text-gray-500"></i>
                        <span class="text-[12px]" v-if="totalCommentCount && totalCommentCount > 0">{{ totalCommentCount }}</span>
                        <span class="text-[12px]" v-else>评论</span>
                    </button>

                    <button
                        class="flex-1 flex flex-col items-center gap-0.5 py-1 px-1 text-center"
                        @click.stop="showShareModal = true"
                        title="分享"
                    >
                        <i class="iconfont icon-a-xianxingfenxiang text-[22px] text-gray-500"></i>
                        <span class="text-[12px]">分享</span>
                    </button>
                </div>
            </div>
        </div>

        <!-- 评论组件调用 -->
        <CommentEditor
            :visible="isCommentEditing"
            :is-reply-mode="isReplyMode"
            :reply-to-user="replyToUser"
            :emoji-list="emojiList"
            @cancel="exitEditMode"
            @submit="submitCommentOrReply"
        />
        <!-- 收藏组件 - 适配重构后的组件 -->
        <FavoritePanel
            ref="favoriteRef"
            :triggerFavorite="showFavoritePanel"
            :currentItem="selectedQuote"
            :favoriteFolders = "favoriteFolders"
            @close="closeFavoritePanel"
            @addToFolder="handleAddToFolder"
            @createFolder="handleCreateFolder"
            @goToFavorites="goToFavorites"
            @updateTriggerFavorite="resetShowFavoritePanel"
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
import CommentEditor from '@/components/CommentEditor.vue'
import ReportFeature from '@/components/ReportFeature.vue'
import {computed, nextTick, onMounted, onUnmounted, ref} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import axios from '@/api'
import {showToast} from '@/utils/toast'
import {useStore} from 'vuex'
import {marked} from 'marked'
import DOMPurify from 'dompurify'
import { recordLike, Scene, ActionType, recordFavorite, recordBehavior, recordView, recordComment } from '@/utils/behaviorTracker'

// 基础状态
const isMobile = ref(false)
const route = useRoute()
const router = useRouter()
const store = useStore()
const defaultAvatar = '/images/default-avatar.jpg'
const isCommentEditing = ref(false)
const isReplyMode = ref(false)
const replyToCommentId = ref(null)
const replyToUser = ref({})
const commentEditContainer = ref(null)
const commentInput = ref(null)
const emojiList = ref([
    '😂', '👍', '❤️', '✨', '🎉', '😊', '👏', '💯', '🔥', '🌟',
    '😎', '🤔', '🤩', '🥰', '😘', '😉', '🙏', '💪', '加油', '666'
])

// 滚动相关新增状态（核心）
const userInfoRef = ref(null) // 引用用户信息区DOM
const isUserInfoScrolled = ref(false) // 是否滚动超出用户信息区
const userInfoBottom = ref(0) // 用户信息区底部距离文档顶部的距离

// 引文核心数据
const quote = ref(null)
const activeTab = ref('intro')
const showShareModal = ref(false)

// AI解读相关
const isAiExpanded = ref(false)
const aiLoading = ref(false)
const aiError = ref(false)
const aiContent = ref('')
const renderKey = ref(0)

// 评论相关
const comments = ref([])
const newComment = ref('')
const submittingComment = ref(false)
const totalCommentCount = ref(0)
const hasMoreComments = ref(true)
const commentPage = ref(1)
const commentPageSize = ref(10)
const loadingMoreComments = ref(false)

// 回复相关
const replyContent = ref({})
const submittingReply = ref({})
const loadingMoreReplies = ref({})

// 收藏相关
const showFavoritePanel = ref(false) // 控制收藏面板显示
const favoriteFolders = ref([])
const selectedQuote = ref(null)
const folderLoading = ref(false)
const defaultFolderId = ref('')
// 删除相关
const showDeleteConfirm = ref(false)
const deleteDialogTitle = ref('')
const deleteDialogContent = ref('')
const deleteTarget = ref({ type: '', commentId: null, replyId: null })
const followLoading = ref({})
const favoriteRef = ref(null)  // 用于调用子组件方法

// ===== 新增：诗句判断方法（适配PC端逻辑） =====
const isPoetry = (content) => {
    if (!content) return false;
    // 分割换行符，过滤空行
    const lines = content.split('\n').filter(line => line.trim());
    // 判定条件：行数≥2 且 单行字符数≤20（符合诗句特征）
    return lines.length >= 2 && lines.every(line => line.trim().length <= 20);
}

// ===== 新增：话题点击跳转方法 =====
const showRelatedByTopic = (topicId) => {
    router.push(`/topic/detail/${topicId}`)
}

// 收藏相关
const resetShowFavoritePanel = () => {
    showFavoritePanel.value = false
}
const handleFavoriteClick = async () => {
    if (!store.state.user) {
        showToast('请先登录')
        return router.push('/')
    }
    if (quote.value.isFavorited) {
        // 取消收藏
        await cancelFavorite()
    } else {
        await fetchFavoriteFolders();
        await handleAddToFolder(quote,defaultFolderId.value, true)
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
const handleAddToFolder = async (currentItem, folderId, isDefault = false) => {
    try {
        // 乐观更新
        if (isDefault) {
            showFavoritePanel.value = true
            quote.value.isFavorited = true
            quote.value.favoriteCount = (quote.value.favoriteCount || 0) + 1
        }
        const response = await axios.post('/favorite/add', null, {
            params: {
                userId: Number(store.state.user.id),
                type: 0,
                folderId,
                quoteId: quote.value.id,
            }
        });

        if (response.data.code === 200) {
            // 显示收藏面板
            selectedQuote.value = quote.value
            
            // 添加收藏行为埋点
            recordFavorite(quote.value.id, Scene.DETAIL)
        } else {
            showToast(response.data.message || '收藏失败')
            // 回滚
            if (isDefault) {
                quote.value.isFavorited = false
                quote.value.favoriteCount = (quote.value.favoriteCount > 0) ? (quote.value.favoriteCount - 1) : 0
            }

        }
    } catch (error) {
        // 回滚
        if (isDefault) {
            quote.value.isFavorited = false
            quote.value.favoriteCount = (quote.value.favoriteCount > 0) ? (quote.value.favoriteCount - 1) : 0
        }

        console.error('添加到收藏夹失败:', error)
        showToast('收藏失败，请重试')
    }
}

const handleCreateFolder = async (currentItem,folderName) => {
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
            await handleAddToFolder(currentItem,folderId)
            favoriteRef.value.onFolderCreated(folderId, folderName)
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
                quoteId: quote.value.id
            }
        });
        if (response.data.code === 200) {
            showToast('已取消收藏')
            quote.value.isFavorited = false
            quote.value.favoriteCount = Math.max(0, (quote.value.favoriteCount || 0) - 1)
            
            // 添加取消收藏行为埋点
            recordBehavior({
              contentId: quote.value.id,
              scene: Scene.DETAIL,
              actionType: ActionType.FAVORITE,
              actionValue: -1  // 表示取消收藏
            })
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

const goToFavorites = (folderId) => {
    // 跳转到管理页面，携带收藏夹ID参数（与管理页面路由配置匹配）
    router.push({
        path: `/folder/manage/${folderId}`,
    })
}
// ---------------------- 滚动监听核心方法（新增） ----------------------
const handleScroll = () => {
    if (!userInfoRef.value || !quote.value) return

    // 计算用户信息区底部位置（距离文档顶部）
    const { offsetTop, offsetHeight } = userInfoRef.value
    userInfoBottom.value = offsetTop + offsetHeight

    // 当前滚动距离（窗口顶部距离文档顶部）
    const scrollTop = window.scrollY

    // 滚动超出用户信息区底部时，更新状态
    isUserInfoScrolled.value = scrollTop > userInfoBottom.value
}

// 关注/取消关注
const toggleFollow = async (quote) => {
    if (!store.state.user) {
        showToast('请先登录')
        return router.push('/')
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

// 评论/回复编辑模式核心方法
const enterCommentEditMode = async (isReply = false, comment = null, reply = null) => {
    if (!store.state.user) {
        showToast('请先登录')
        return router.push('/')
    }

    isCommentEditing.value = true
    isReplyMode.value = isReply
    newComment.value = ''

    if (isReply && comment) {
        replyToCommentId.value = comment.commentId
        if (reply) {
            replyToUser.value = {
                nickname: reply.user.nickname,
                userId: reply.userId
            }
        } else {
            replyToUser.value = {
                nickname: comment.user.nickname,
                userId: comment.userId
            }
        }
    }

    await nextTick()
    if (commentInput.value) {
        commentInput.value.focus()
        if (isReply) {
            const len = newComment.value.length
            commentInput.value.setSelectionRange(len, len)
        }
    }

    activeTab.value = 'comments'
}

const enterReplyEditMode = (comment, reply = null) => {
    enterCommentEditMode(true, comment, reply)
}

const exitEditMode = () => {
    isCommentEditing.value = false
    isReplyMode.value = false
    replyToCommentId.value = null
    replyToUser.value = {}
}

const submitCommentOrReply = async (commentData) => {
    console.log('提交评论数据:', commentData);
    const content = commentData.content.trim()
    if (!content) {
        showToast(isReplyMode.value ? '回复内容不能为空' : '评论内容不能为空')
        return
    }

    submittingComment.value = true
    try {
        if (isReplyMode.value && replyToCommentId.value) {
            await submitReply(
                replyToCommentId.value,
                quote.value.id,
                replyToUser.value.userId,
                content
            )
            // 记录回复行为
            recordComment(quote.value.id, Scene.DETAIL, {
                isReply: true,
                replyToUserId: replyToUser.value.userId
            });
        } else {
            await submitComment(commentData)
            // 记录评论行为
            recordComment(quote.value.id, Scene.DETAIL);
        }
        showToast(isReplyMode.value ? '回复成功' : '评论发布成功')
        exitEditMode()
        await fetchComments(true)
    } catch (error) {
        console.error(isReplyMode.value ? '回复失败' : '评论失败', error)
        showToast(error.response.data.message || (isReplyMode.value ? '回复提交失败，请重试' : '评论提交失败，请重试'))
    } finally {
        submittingComment.value = false
    }
}

const insertEmoji = (emoji) => {
    if (!commentInput.value) return
    const input = commentInput.value
    const start = input.selectionStart
    const end = input.selectionEnd
    newComment.value = newComment.value.substring(0, start) + emoji + newComment.value.substring(end)
    nextTick(() => {
        input.setSelectionRange(start + emoji.length, start + emoji.length)
        input.focus()
    })
}

const handleOutsideClick = (e) => {
    if (isCommentEditing.value && commentEditContainer.value && !commentEditContainer.value.contains(e.target)) {
        exitEditMode()
    }
}

// 原有方法保留
const toggleAiExpand = () => {
    if (!isAiExpanded.value) {
        fetchAIAnalysis()
    }
    isAiExpanded.value = !isAiExpanded.value
}

const checkScreenSize = () => {
    isMobile.value = window.innerWidth < 768
}

const isAuthor = computed(() => {
    return store.state.user && quote.value && store.state.user.id === quote.value.createdId
})

const goBack = () => {
    router.back()
}

const switchToComments = () => {
    activeTab.value = 'comments'
    setTimeout(() => {
        const commentSection = document.querySelector('.border-b.border-gray-200.sticky')
        if (commentSection) commentSection.scrollIntoView({ behavior: 'smooth' })
    }, 100)
}


const fetchQuoteDetail = async () => {
    try {
        const response = await axios.get(`/quote/detail/${route.params.id}`)
        if (response.data.code === 200) {
            quote.value = {
                ...response.data.data,
                tags: Array.isArray(response.data.data.tags) ? response.data.data.tags : [],
                topics: response.data.data.topic ? Array.of(response.data.data.topic) : null // 兼容话题数据
            }
            if (store.state.user) {
                await Promise.all([
                    fetchFavoriteStatus(),
                    fetchLikeStatus(),
                    fetchFavoriteCountsForQuote(),
                    fetchComments(true),
                ])
                // 数据加载完成后初始化滚动状态
                await nextTick(handleScroll)
            }
            
            // 添加浏览行为埋点
            await recordView(quote.value.id, Scene.DETAIL)
        } else {
            showToast('加载引文详情失败')
        }
    } catch (error) {
        console.error('加载引文详情失败:', error)
        throw error
    }
}


const fetchAIAnalysis = async () => {
    if (!quote.value) return
    aiLoading.value = true
    aiError.value = false
    aiContent.value = ''

    const isPoetry = quote.value.tags?.some(tag =>
        tag.id >= 10000 && tag.id <= 10003
    ) ? 'true' : 'false';

    try {
        const response = await axios.post('/ai/appreciation', {
            userId: store.state.user?.id || '',
            content: quote.value.content,
            title: quote.value.title || '',
            author: quote.value.author || '',
            id: quote.value.id,
            isPoetry
        })

        if (response.data?.data) {
            aiContent.value = response.data.data
            renderKey.value += 1
        } else {
            aiError.value = true
            showToast(response.data?.message || '获取AI解读失败')
        }
    } catch (error) {
        console.error('获取AI解读失败:', error)
        aiError.value = true
        showToast(error.response.data.message || '获取AI解读失败，请重试')
    } finally {
        aiLoading.value = false
    }
}

const renderedMarkdown = computed(() => {
    if (!aiContent.value) return ''
    try {
        const codeBlockMatch = aiContent.value.match(/```markdown([\s\S]*?)```/i)
        const markdownContent = codeBlockMatch?.[1]?.trim() || aiContent.value
        const decodedContent = decodeHtmlEntities(markdownContent)
        const rawHtml = marked.parse(decodedContent)
        return DOMPurify.sanitize(rawHtml)
    } catch (error) {
        console.error('Markdown解析错误:', error)
        return '<p class="text-red-500 text-xs">内容解析失败，请重试</p>'
    }
})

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

            records.forEach(comment => {
                if (!replyContent.value[comment.commentId]) replyContent.value[comment.commentId] = ''
                if (!submittingReply.value[comment.commentId]) submittingReply.value[comment.commentId] = false
                if (!loadingMoreReplies.value[comment.commentId]) loadingMoreReplies.value[comment.commentId] = false
            })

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

const submitComment = async (commentData) => {
    const content = commentData.content.trim()
    if (!content) return false

    try {
        const response = await axios.post('/comment/create', {
            content,
            postId: quote.value.id
        })

        if (response.data.code !== 200) {
            throw new Error(response.data.message || '发布失败')
        }
        return true
    } catch (error) {
        throw error
    }
}

const loadMoreComments = async () => {
    if (loadingMoreComments.value || !hasMoreComments.value) return
    loadingMoreComments.value = true
    commentPage.value++
    await fetchComments()
    loadingMoreComments.value = false
}

const submitReply = async (commentId, postId, repliedUserId, content) => {
    const replyContentVal = content || replyContent.value[commentId]?.trim()
    if (!replyContentVal) return

    submittingReply.value[commentId] = true
    try {
        const response = await axios.post('/comment/create', {
            parentId: commentId,
            content: replyContentVal,
            postId,
            repliedUserId
        })

        if (response.data.code !== 200) {
            throw new Error(response.data.message || '回复失败')
        }

        if (replyContent.value[commentId]) {
            replyContent.value[commentId] = ''
        }
    } catch (error) {
        throw error
    } finally {
        submittingReply.value[commentId] = false
    }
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
            if (!comment.replyList || comment.replyList.length < 5) comment.replyList = []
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

const toggleCommentLike = async (commentId) => {
    if (!store.state.user) {
        showToast('请先登录')
        return router.push('/')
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
}

const toggleReplyLike = async (replyId) => {
    if (!store.state.user) {
        showToast('请先登录')
        return router.push('/')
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

const toggleLike = async () => {
    if (!store.state.user) {
        showToast('请先登录')
        return router.push('/')
    }
    if (!quote.value) return

    const wasLiked = quote.value.isLiked
    if (!wasLiked) {
        // 点赞时添加动画标记
        quote.value.justLiked = true;
    }

    quote.value.isLiked = !wasLiked
    quote.value.likeCount = wasLiked
        ? Math.max(0, (quote.value.likeCount || 0) - 1)
        : (quote.value.likeCount || 0) + 1

    try {
        const response = await axios.post('/like/toggle', {
            userId: quote.value.createdId,
            operatorUserId: store.state.user.id,
            entityType: 0,
            entityId: String(quote.value.id),
            content: quote.value.content
        })

        if (response.data.code !== 200) {
            quote.value.isLiked = wasLiked
            quote.value.likeCount = wasLiked
                ? (quote.value.likeCount || 0) + 1
                : Math.max(0, (quote.value.likeCount || 0) - 1)
            showToast('操作失败')
        } else {
            // 埋点：记录点赞行为（仅成功时）
            if (!wasLiked) {
                await recordLike(quote.value.id, Scene.DETAIL, {
                    authorId: quote.value.createdId,
                    fromDetail: true,
                    hasComments: quote.value.commentCount > 0
                })
            }
        }
    } catch (error) {
        quote.value.isLiked = wasLiked
        quote.value.likeCount = wasLiked
            ? (quote.value.likeCount || 0) + 1
            : Math.max(0, (quote.value.likeCount || 0) - 1)
        showToast(error.response.data.message || '操作失败')
    }
}


const confirmDelete = async () => {
    const { type, commentId, replyId } = deleteTarget.value
    if (!type || (!commentId && !replyId)) return

    try {
        if (type === 'comment') {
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

const showRelatedByTag = (tagId) => {
    router.push({ path: '/quotes', query: { tagId } })
}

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

// 生命周期（新增滚动监听）
onMounted(() => {
    checkScreenSize()
    window.addEventListener('resize', checkScreenSize)
    // 添加滚动和窗口大小变化监听（确保响应式适配）
    window.addEventListener('scroll', handleScroll)
    window.addEventListener('resize', handleScroll)
    fetchQuoteDetail()
})

onUnmounted(() => {
    window.removeEventListener('resize', checkScreenSize)
    // 移除滚动监听，避免内存泄漏
    window.removeEventListener('scroll', handleScroll)
    window.removeEventListener('resize', handleScroll)
})
</script>

<style scoped>
/* 基础动画 */
.animate-spin {
    animation: spin 1s linear infinite;
}

@keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}

/* 图标填充色 */
.fill-red {
    fill: #ef4444;
}

/* Markdown内容样式 */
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

/* 互动按钮hover效果 */
button:has(.iconfont) {
    @apply transition-colors duration-200;
}

/* 评论区嵌套样式 */
.border-l-2.border-gray-50 {
    @apply border-gray-200;
}

/* 空状态样式 */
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

/* ===== 新增：诗句/文本排版样式 ===== */
/* 诗句类文本特殊排版 */
.space-y-2 > br {
    display: block;
    content: "";
    margin-bottom: 0.5rem;
}
.space-y-3 > br {
    display: block;
    content: "";
    margin-bottom: 0.75rem;
}

/* 长文本行宽限制（阅读友好） */
.max-w-3xl {
    max-width: 48rem;
}

/* 响应式行高适配 */
.leading-normal {
    line-height: 1.5;
}
.leading-relaxed {
    line-height: 1.625;
}

/* 兼容不同文本的基线对齐 */
.prose {
    color: inherit;
}
.prose p {
    margin: 0;
    padding: 0;
}

/* ===== 新增：标签/话题样式优化 ===== */
/* 滚动条隐藏 */
.scrollbar-hide::-webkit-scrollbar {
    display: none;
}
.scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
}

/* 标签/话题图标样式 */
.icon-biaoqian_o, .icon-huati {
    font-size: 11px;
}

/* 话题hover微动效 */
.bg-white.border-blue-100:hover {
    transform: translateY(-1px);
    box-shadow: 0 2px 8px rgba(59, 130, 246, 0.08);
}

/* 标签hover效果 */
.bg-white.border-gray-200:hover {
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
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

    .flex.justify-around > button {
        @apply px-2;
    }

    .flex.justify-around span {
        @apply text-xs;
    }

    .v-else .w-16 {
        @apply w-14;
    }
    .v-else .text-sm {
        @apply text-xs;
    }

    /* 移动端顶部迷你用户信息适配 */
    .flex.items-center.gap-2.flex-1.max-w-md {
        @apply gap-1;
    }

    /* 移动端标签/话题适配 */
    .px-3.py-1 {
        padding: 0.375rem 0.75rem !important;
    }
    .px-4.py-2 {
        padding: 0.5rem 1rem !important;
    }
}

/* 固定定位区域强化样式 */
.fixed {
    position: fixed !important;
    transform: none !important;
    backface-visibility: hidden;
    will-change: transform;
}

/* 层级控制 */
.z-30 {
    z-index: 30 !important;
}
.z-40 {
    z-index: 40 !important;
}
.z-50 {
    z-index: 50 !important;
}

/* 顶部迷你用户信息过渡效果 */
.flex.items-center.gap-2.flex-1.max-w-md {
    @apply transition-all duration-300;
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