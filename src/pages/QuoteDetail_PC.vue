<template>
    <!-- 顶部导航栏 -->
    <NavBar class="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm" />

    <!-- 主容器：双列布局 -->
    <div class="flex-1 w-full px-4 lg:max-w-7xl lg:mx-auto py-6 flex flex-col lg:flex-row gap-6 pt-6">
        <!-- 左侧主内容区 -->
        <div class="w-full lg:w-2/3">
            <!-- 用户信息和内容区 -->
            <div class="bg-white rounded-lg border border-gray-200 mb-6 overflow-hidden shadow-sm">
                <!-- 用户信息 -->
                <div ref="userInfoRef" class="p-5 border-b border-gray-100">
                    <div class="flex items-start gap-4">
                        <img
                            :src="quote?.userInfo?.avatarUrl || defaultAvatar"
                            alt="作者头像"
                            class="w-11 h-11 rounded-full object-cover"
                        >
                        <div class="flex-1 min-w-0">
                            <div class="flex items-center gap-2">
                                <div class="text-base font-medium text-gray-900 truncate">{{ quote?.userInfo?.nickname || '未知用户' }}</div>
                                <span v-if="isAuthor" class="text-xs bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded">作者</span>
                            </div>
                            <div class="text-xs text-gray-500 mt-1.5">
                                {{ $formatDateTime(quote?.createdTime) }}
                                <span class="mx-2">·</span>
                                <ViewCount v-if="quote" :contentId="quote.id" :fromList="false" :author="isAuthor" />
                            </div>
                        </div>
                        <button
                            v-if="store.state.user && store.state.user.id !== quote?.createdId"
                            class="text-sm px-3 py-1 rounded-full transition-all font-medium whitespace-nowrap"
                            :class="quote?.follow
                                    ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    : 'bg-blue-600 text-white hover:bg-blue-700'"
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

                <!-- 引文内容 -->
                <div class="p-5">
                    <!-- 核心文案内容区（大厂级排版优化：符合阅读习惯+主流设计） -->
                    <div class="mb-8">
                        <!-- 引文主体：左对齐（符合中文阅读习惯）+ 引文视觉标识（大厂常用） -->
                        <div class="relative pl-4 md:pl-6 border-l-2 border-gray-200 mb-5"
                             :class="{ 'pl-0': isPoetry(quote?.content) }">
                            <div class="text-lg md:text-xl lg:text-[1.25rem] text-gray-800 leading-normal md:leading-relaxed lg:leading-[1.8]
                                        whitespace-pre-wrap font-normal prose prose-sm max-w-none"
                                                         :class="{
                                     'space-y-2 md:space-y-3 text-center': isPoetry(quote?.content), // 诗句居中
                                     'max-w-3xl text-left': !isPoetry(quote?.content) // 散文左对齐+限宽
                                 }">
                                {{ quote?.content }}
                            </div>
                        </div>

                        <!-- 作者/来源信息：右对齐（引文类内容大厂主流排版）+ 视觉层级优化 -->
                        <div class="text-sm text-gray-500 flex items-center flex-wrap gap-1.5 justify-end">
                            <!-- 破折号：优化视觉节奏 -->
                            <span>——</span>

                            <!-- 作者名：加粗突出核心信息 -->
                            <span v-if="quote?.author" class="font-medium text-gray-600">{{ quote?.author }}</span>

                            <!-- 分隔符：仅双信息存在时显示，更精致 -->
                            <span v-if="quote?.author && quote?.title" class="text-gray-400 mx-0.5">|</span>

                            <!-- 来源：斜体+统一视觉风格 -->
                            <span v-if="quote?.title" class="italic text-gray-500">《{{ quote?.title }}》</span>
                        </div>
                    </div>

                    <!-- 标签和话题统一容器（大厂风格：卡片式布局） -->
                    <div v-if="(quote?.tags && quote.tags.length > 0) || (quote?.topics && quote.topics.length > 0)" class="bg-gray-50 rounded-lg p-4 mb-6 border border-gray-100">
                        <!-- 标签区域 -->
                        <div v-if="quote?.tags && quote.tags.length > 0" class="mb-4">
                            <!-- 标签分组标题 -->
                            <div class="flex items-center text-xs text-gray-500 mb-2">
                                <i class="iconfont icon-biaoqian_o mr-1.5"></i>
                                <span class="font-medium">标签</span>
                            </div>
                            <!-- 标签列表（优化间距和尺寸） -->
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

                        <!-- 话题区域 -->
                        <div v-if="quote?.topics && quote.topics.length > 0">
                            <!-- 话题分组标题 -->
                            <div class="flex items-center text-xs text-blue-600 mb-2">
                                <i class="iconfont icon-huati mr-1.5"></i>
                                <span class="font-medium">话题</span>
                            </div>
                            <!-- PC端横向滚动容器（优化样式和间距） -->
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

                    <!-- 操作按钮（大厂风格：更舒展的间距和样式） -->
                    <div class="flex items-center gap-8 pt-2 border-t border-gray-100">
                        <button
                            class="flex items-center gap-1.5 text-sm transition-colors"
                            :class="{ 'text-red-500': quote?.isLiked }"
                            @click.stop="toggleLike"
                            title="点赞"
                        >
                            <i v-if="!quote?.isLiked" class="iconfont icon-dianzan text-lg"></i>
                            <i v-else class="iconfont icon-dianzan1 fill-red text-lg"></i>
                            <span class="mt-0.5">{{ quote?.likeCount || 0 }}</span>
                        </button>

                        <button
                            class="flex items-center gap-1.5 text-sm transition-colors"
                            :class="{ 'text-amber-500': quote?.isFavorited }"
                            @click.stop.prevent="handleFavoriteClick"
                            title="收藏"
                        >
                            <i v-if="!quote?.isFavorited" class="iconfont icon-shoucang text-lg"></i>
                            <i v-else class="iconfont icon-shoucang1 text-lg"></i>
                            <span class="mt-0.5">{{ quote?.favoriteCount || 0 }}</span>
                        </button>

                        <button
                            class="flex items-center gap-1.5 text-sm text-gray-600 hover:text-blue-600 transition-colors"
                            @click.stop="switchToComments; enterCommentEditMode(false)"
                            title="评论"
                        >
                            <i class="iconfont icon-pinglun text-lg"></i>
                            <span class="mt-0.5">{{ totalCommentCount || 0 }}</span>
                        </button>

                        <button
                            class="flex items-center gap-1.5 text-sm text-gray-600 hover:text-blue-600 transition-colors"
                            @click.stop="showShareModal = true"
                            title="分享"
                        >
                            <i class="iconfont icon-a-xianxingfenxiang text-lg"></i>
                            <span class="mt-0.5">分享</span>
                        </button>
                    </div>
                </div>
            </div>

            <!-- AI解读区域（优化间距和样式） -->
            <div class="bg-white rounded-lg border border-gray-200 mb-6 overflow-hidden shadow-sm">
                <div class="p-5 border-b border-gray-100">
                    <h4 class="flex items-center text-base font-medium text-gray-900">
                        AI解读
                        <button
                            @click="toggleAiExpand"
                            class="ml-2 text-sm text-blue-600 hover:underline transition-colors"
                            :disabled="aiLoading"
                        >
                            {{ isAiExpanded ? '收起' : '展开' }}
                        </button>
                    </h4>
                </div>

                <div v-if="isAiExpanded" class="p-5">
                    <div v-if="aiLoading" class="flex flex-col items-center justify-center py-8">
                        <div class="w-6 h-6 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin mb-2"></div>
                        <p class="text-sm text-gray-500">AI正在分析引文，请稍候...</p>
                    </div>
                    <div v-else-if="aiError" class="flex flex-col items-center justify-center py-8 text-center">
                        <i class="iconfont icon-cuowu text-xl mb-2 text-red-400"></i>
                        <p class="text-sm text-gray-600 mb-2">获取AI解读失败</p>
                        <button
                            class="px-3 py-1 bg-blue-50 text-blue-600 rounded-md hover:bg-blue-100 transition-colors text-sm"
                            @click="fetchAIAnalysis"
                        >
                            重试
                        </button>
                    </div>
                    <div v-else class="text-sm text-gray-700 markdown-content" :key="renderKey">
                        <div v-html="renderedMarkdown"></div>
                    </div>
                </div>
            </div>

            <!-- 评论区（优化间距） -->
            <div class="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
                <div class="p-5 border-b border-gray-100">
                    <h3 class="text-base font-medium text-gray-900">评论 ({{ totalCommentCount || 0 }})</h3>
                </div>

                <!-- 评论输入框（顶部总评论框） -->
                <div class="p-5 border-b border-gray-100">
                    <div class="flex gap-4">
                        <img
                            :src="store.state.user?.avatarUrl || defaultAvatar"
                            alt="用户头像"
                            class="w-9 h-9 rounded-full object-cover flex-shrink-0"
                        >
                        <div class="flex-1">
                            <textarea
                                v-model="newComment"
                                placeholder="分享你的看法吧～"
                                rows="2"
                                class="w-full border border-gray-200 rounded-md px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-50 focus:border-blue-500 resize-none"
                                @click.stop="enterCommentEditMode(false)"
                                ref="commentInput"
                            ></textarea>
                            <div class="flex justify-between items-center mt-2.5">
                                <div class="text-xs text-gray-500">{{ newComment.length }}/1000</div>
                                <button
                                    class="text-sm px-4 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                                    @click.stop="submitCommentOrReply({content: newComment})"
                                    :disabled="!newComment.trim()"
                                >
                                    发送
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 评论排序 -->
                <div class="px-5 py-3 border-b border-gray-100 flex items-center gap-6">
                    <button
                        class="text-sm py-1.5 border-b-2 transition-colors"
                        :class="{ 'text-blue-600 border-blue-600': activeSort === 'hot' }"
                        @click="activeSort = 'hot'"
                    >
                        最热
                    </button>
                    <button
                        class="text-sm py-1.5 border-b-2 border-transparent text-gray-600 hover:text-gray-900 transition-colors"
                        :class="{ 'text-blue-600 border-blue-600': activeSort === 'new' }"
                        @click="activeSort = 'new'"
                    >
                        最新
                    </button>
                </div>

                <!-- 评论列表 -->
                <div>
                    <div v-if="comments.length > 0" class="divide-y divide-gray-100">
                        <div
                            v-for="comment in comments"
                            :key="comment.commentId"
                            class="p-5"
                        >
                            <div class="flex gap-4">
                                <img
                                    :src="comment.user.avatarUrl || defaultAvatar"
                                    alt="用户头像"
                                    class="w-9 h-9 rounded-full object-cover flex-shrink-0"
                                >
                                <div class="flex-1 min-w-0">
                                    <div class="flex flex-wrap items-center gap-2">
                                        <div class="text-sm font-medium text-gray-900">{{ comment.user.nickname || '匿名用户' }}</div>
                                        <span v-if="comment.isHot" class="text-xs bg-red-50 text-red-600 px-1.5 py-0.5 rounded">热评</span>
                                        <span v-if="comment.userId === quote?.createdId" class="text-xs bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded">作者</span>
                                        <span class="text-xs text-gray-500">{{ $formatDateTime(comment.createdTime) }}</span>
                                    </div>

                                    <div class="text-sm text-gray-800 mt-2">
                                        {{ comment.content }}
                                    </div>

                                    <div class="flex items-center gap-6 mt-3">
                                        <button
                                            class="flex items-center gap-1 text-xs transition-colors hover:text-red-500"
                                            :class="{ 'text-red-500': comment.like }"
                                            @click.stop="toggleCommentLike(comment.commentId)"
                                        >
                                            <i v-if="!comment.like" class="iconfont icon-icon"></i>
                                            <i v-else class="iconfont icon-icon fill-red"></i>
                                            <span>{{ comment.likeCount || 0 }}</span>
                                        </button>
                                        <button
                                            class="flex items-center gap-1 text-xs text-gray-500 hover:text-blue-600 transition-colors"
                                            @click.stop="enterReplyEditMode(comment)"
                                        >
                                            <span>回复</span>
                                        </button>
                                    </div>

                                    <!-- 回复列表 -->
                                    <div class="mt-4 ml-1 pl-4 border-l-2 border-gray-100 space-y-4">
                                        <div
                                            v-for="reply in comment.replyList"
                                            :key="reply.replyId"
                                        >
                                            <div class="flex gap-3">
                                                <img
                                                    :src="reply.user.avatarUrl || defaultAvatar"
                                                    alt="用户头像"
                                                    class="w-7 h-7 rounded-full object-cover flex-shrink-0"
                                                >
                                                <div class="flex-1 min-w-0">
                                                    <div class="flex flex-wrap items-center gap-2">
                                                        <span class="text-xs font-medium text-gray-900">{{ reply.user.nickname || '匿名用户' }}</span>
                                                        <span v-if="reply.userId === quote?.createdId" class="text-xs bg-blue-50 text-blue-600 px-1 py-0.5 rounded">作者</span>
                                                        <span class="text-xs text-gray-500">{{ $formatDateTime(reply.createdTime) }}</span>
                                                    </div>
                                                    <div class="text-xs text-gray-800 mt-1.5">
                                                        <span v-if="reply.repliedNickname" class="text-blue-600">
                                                            @{{ reply.repliedNickname }}：
                                                        </span>
                                                        {{ reply.content }}
                                                    </div>
                                                    <div class="flex items-center gap-6 mt-2">
                                                        <button
                                                            class="flex items-center gap-1 text-xs transition-colors hover:text-red-500"
                                                            :class="{ 'text-red-500': reply.liked }"
                                                            @click.stop="toggleReplyLike(reply.replyId)"
                                                        >
                                                            <i v-if="!reply.liked" class="iconfont icon-icon"></i>
                                                            <i v-else class="iconfont icon-icon fill-red"></i>
                                                            <span>{{ reply.likeCount || 0 }}</span>
                                                        </button>
                                                        <button
                                                            class="flex items-center gap-1 text-xs text-gray-500 hover:text-blue-600 transition-colors"
                                                            @click.stop="enterReplyEditMode(comment, reply)"
                                                        >
                                                            <span>回复</span>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>

                                            <!-- 回复该回复的输入框 -->
                                            <div
                                                v-if="isReplyMode && replyToCommentId === reply.replyId && replyToUser.userId === reply.userId"
                                                class="mt-3 flex gap-3"
                                            >
                                                <img
                                                    :src="store.state.user?.avatarUrl || defaultAvatar"
                                                    alt="用户头像"
                                                    class="w-7 h-7 rounded-full object-cover flex-shrink-0 mt-1"
                                                >
                                                <div class="flex-1">
                                                    <textarea
                                                        v-model="newReplyReply"
                                                        :placeholder="`回复 @${reply.user.nickname}...`"
                                                        rows="2"
                                                        class="w-full border border-gray-200 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-50 focus:border-blue-500 resize-none"
                                                        ref="commentInput"
                                                    ></textarea>
                                                    <div class="flex justify-between items-center mt-2.5">
                                                        <div class="text-xs text-gray-500">{{ newReplyReply.length }}/1000</div>
                                                        <div class="flex gap-2.5">
                                                            <button
                                                                class="text-sm px-4 py-1.5 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                                                                @click.stop="exitEditMode"
                                                            >
                                                                取消
                                                            </button>
                                                            <button
                                                                class="text-sm px-4 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                                                                @click.stop="submitCommentOrReply({content: newReplyReply})"
                                                                :disabled="!newReplyReply.trim()"
                                                            >
                                                                回复
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <button
                                            v-if="comment.replyCount > comment.replyList.length"
                                            class="text-xs text-blue-600 hover:underline w-full text-left pl-8"
                                            @click="loadMoreReplies(comment.commentId)"
                                            :disabled="loadingMoreReplies[comment.commentId]"
                                        >
                                            {{ loadingMoreReplies[comment.commentId] ? '加载中...' : `查看更多${comment.replyCount - comment.replyList.length}条回复` }}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <!-- 回复该评论的输入框 -->
                            <div
                                v-if="isReplyMode && replyToCommentId === comment.commentId && (!replyToUser.userId || replyToUser.userId === comment.userId)"
                                class="mt-4 flex gap-4"
                            >
                                <img
                                    :src="store.state.user?.avatarUrl || defaultAvatar"
                                    alt="用户头像"
                                    class="w-9 h-9 rounded-full object-cover flex-shrink-0 mt-1"
                                >
                                <div class="flex-1">
                                    <textarea
                                        v-model="newReplyComment"
                                        :placeholder="`回复 @${comment.user.nickname}...`"
                                        rows="2"
                                        class="w-full border border-gray-200 rounded-md px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-50 focus:border-blue-500 resize-none"
                                        ref="commentInput"
                                    ></textarea>
                                    <div class="flex justify-between items-center mt-2.5">
                                        <div class="text-xs text-gray-500">{{ newReplyComment.length }}/1000</div>
                                        <div class="flex gap-2.5">
                                            <button
                                                class="text-sm px-4 py-1.5 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                                                @click.stop="exitEditMode"
                                            >
                                                取消
                                            </button>
                                            <button
                                                class="text-sm px-4 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                                                @click.stop="submitCommentOrReply({content: newReplyComment})"
                                                :disabled="!newReplyComment.trim()"
                                            >
                                                回复
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div v-else class="py-16 flex flex-col items-center justify-center text-gray-500">
                        <i class="iconfont icon-kongshuju text-3xl mb-4 text-gray-300"></i>
                        <p class="text-sm">暂无评论，快来抢沙发吧～</p>
                    </div>

                    <!-- 加载更多评论 -->
                    <div v-if="hasMoreComments" class="p-5 text-center">
                        <button
                            class="px-5 py-2 border border-gray-200 text-gray-700 rounded hover:bg-gray-50 transition-colors text-sm"
                            @click="loadMoreComments"
                            :disabled="loadingMoreComments"
                        >
                            {{ loadingMoreComments ? '加载中...' : '加载更多评论' }}
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- 右侧推荐栏（优化样式） -->
        <div class="w-full lg:w-1/3 lg:sticky lg:top-24 self-start">
            <div class="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
                <div class="p-5 border-b border-gray-100">
                    <h3 class="text-base font-medium text-gray-900">相关推荐</h3>
                </div>
                <div class="divide-y divide-gray-100">
                    <!-- 推荐内容项 -->
                    <div v-for="item in relatedRecommendations" :key="item.id" class="p-5 hover:bg-gray-50 transition-colors cursor-pointer">
                        <div class="text-sm text-gray-800 line-clamp-2">
                            {{ item.content }}
                        </div>
                        <div class="flex items-center gap-4 mt-3 text-xs text-gray-500">
                            <span>{{ item.likeCount }} 赞</span>
                            <span>{{ item.commentCount }} 评论</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- 收藏组件 -->
    <FavoritePanel
        ref="favoriteRef"
        :triggerFavorite="showFavoritePanel"
        :currentItem="selectedQuote"
        :favoriteFolders="favoriteFolders"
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
</template>

<style scoped>
/* 诗句类文本特殊排版（大厂诗词展示规范） */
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

/* 长文本行宽限制（符合阅读心理学：单行60-80字符最佳） */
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

/* 基础样式优化 */
.animate-spin {
    animation: spin 1s linear infinite;
}

@keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}

.fill-red {
    fill: #ef4444;
}

/* 滚动条隐藏优化（大厂风格） */
.scrollbar-hide::-webkit-scrollbar {
    display: none;
}
.scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
}

/* 标签/话题交互优化（更精致的样式） */
.icon-biaoqian_o, .icon-huati {
    font-size: 11px;
}

/* 话题hover效果（大厂级微动效） */
.bg-white.border-blue-100:hover {
    transform: translateY(-1px);
    box-shadow: 0 2px 8px rgba(59, 130, 246, 0.08);
}

/* 标签hover效果 */
.bg-white.border-gray-200:hover {
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

/* Markdown内容样式优化 */
.markdown-content {
    @apply prose prose-sm max-w-none;
}

.markdown-content p {
    @apply mb-3 text-gray-700 leading-relaxed;
}

.markdown-content h2,
.markdown-content h3 {
    @apply font-medium text-gray-800 mt-5 mb-3;
}

.markdown-content h2 {
    @apply text-lg border-b border-gray-200 pb-1.5;
}

.markdown-content h3 {
    @apply text-base;
}

.markdown-content ul,
.markdown-content ol {
    @apply pl-6 mb-3 list-disc text-gray-700;
}

.markdown-content blockquote {
    @apply border-l-4 border-blue-200 pl-4 italic text-gray-600 my-4 bg-gray-50 py-2;
}

.markdown-content a {
    @apply text-blue-600 hover:underline;
}

/* 响应式调整（大厂适配标准） */
@media (max-width: 1023px) {
    .lg\:sticky {
        position: static !important;
    }

    /* 移动端优化间距 */
    .p-5 {
        padding: 1rem !important;
    }

    .gap-8 {
        gap: 1.5rem !important;
    }
}

/* 按钮和交互元素样式（大厂风格） */
button {
    @apply focus:outline-none focus:ring-2 focus:ring-blue-50 focus:ring-offset-0 rounded-sm;
}

/* 滚动条优化（统一风格） */
::-webkit-scrollbar {
    @apply w-2 h-2;
}

::-webkit-scrollbar-track {
    @apply bg-gray-50 rounded-full;
}

::-webkit-scrollbar-thumb {
    @apply bg-gray-300 rounded-full hover:bg-gray-400;
}

/* 卡片阴影优化（大厂层级） */
.shadow-sm {
    box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}
</style>

<script setup>
import NavBar from '@/components/NavBar.vue'
import FavoritePanel from '@/components/FavoritePanel.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import ViewCount from '@/components/ViewCount.vue'
import ShareLink from '@/components/ShareLink.vue'
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from '@/api'
import { showToast } from '@/utils/toast'
import { useStore } from 'vuex'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import { recordLike, Scene, ActionType, recordBehavior, recordFavorite, recordView, recordComment } from '@/utils/behaviorTracker'

// 新增评论排序状态
const activeSort = ref('hot')
// 模拟相关推荐数据
const relatedRecommendations = ref([
    {
        id: 1,
        content: "除了股票基金，大家的存款都用啥理财方式，比如余额宝或者银行的零存宝活期...",
        likeCount: 5,
        commentCount: 108
    },
    {
        id: 2,
        content: "还没过试用期，班上了俩月，又裁员了，赔半个月，这下好了，是直接回...",
        likeCount: 12,
        commentCount: 64
    },
    {
        id: 3,
        content: "朋友们，最近没啥小说看了，有没有推荐的小说，只要完结的...",
        likeCount: 22,
        commentCount: 217
    }
])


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
const newReplyComment = ref('')
const newReplyReply = ref('')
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
const favoriteRef = ref(null)  // 用于调用子组件方法
// 删除相关
const showDeleteConfirm = ref(false)
const deleteDialogTitle = ref('')
const deleteDialogContent = ref('')
const deleteTarget = ref({ type: '', commentId: null, replyId: null })
const followLoading = ref({})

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
        await handleAddToFolder(quote, defaultFolderId.value, true)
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
            console.log("添加成功")
            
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

const handleCreateFolder = async (currentItem, folderName) => {
    folderLoading.value = true
    try {
        const response = await axios.post('/favorite/folder/create', null, {
            params: {
                userId: Number(store.state.user.id),
                folderName: folderName
            }
        })

        if (response.data.code === 200) {
            const folderId = response.data.data.id
            await handleAddToFolder(currentItem, folderId)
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

// 滚动监听核心方法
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

    console.log(isReply, comment, reply)
    isCommentEditing.value = true
    isReplyMode.value = isReply
    newComment.value = ''
    newReplyComment.value = ''
    newReplyReply.value = ''

    if (isReply && comment) {
        replyToCommentId.value = comment.commentId
        if (reply) {
            replyToUser.value = {
                nickname: reply.user.nickname,
                userId: reply.userId
            }
            replyToCommentId.value = reply.replyId
        } else {
            replyToUser.value = {
                nickname: comment.user.nickname,
                userId: comment.userId
            }
        }
    }
}

const enterReplyEditMode = (comment, reply = null) => {
    enterCommentEditMode(true, comment, reply)
}

const exitEditMode = () => {
    isCommentEditing.value = false
    isReplyMode.value = false
    replyToCommentId.value = null
    replyToUser.value = {}
    newComment.value = ''
    newReplyComment.value = ''
    newReplyReply.value = ''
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
                replyToUserId: replyToUser.value.userId,
                commentLength: content.length
            });
        } else {
            await submitComment(commentData)
            // 记录评论行为
            recordComment(quote.value.id, Scene.DETAIL, {
                isReply: false,
                commentLength: content.length
            });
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
                topics: response.data.data.topic ? Array.of(response.data.data.topic) : null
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

// 新增：话题点击跳转方法
const showRelatedByTopic = (topicId) => {
    router.push(`/topic/detail/${topicId}`)
}
// 判断是否为诗句（核心逻辑：根据换行符/行数/每行字符数判断）
const isPoetry = (content) => {
    if (!content) return false;
    // 分割换行符，过滤空行
    const lines = content.split('\n').filter(line => line.trim());
    // 判定条件：
    // 1. 行数≥2 且 单行字符数≤20（符合诗句特征）
    // 2. 存在明显的分行（排除普通长文本的偶然换行）
    return lines.length >= 2 && lines.every(line => line.trim().length <= 20);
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
        throw error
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

// 生命周期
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