<template>
    <div
        class="bg-white/90 backdrop-blur-sm rounded-lg overflow-hidden shadow-sm hover:shadow-md
    transition-all duration-300 transform hover:-translate-y-0.5"
    >
        <div class="p-4">
            <!-- 创建者信息 + 时间 -->
            <div class="flex items-center justify-between mb-3">
                <div class="flex items-center gap-2">
                    <img
                        :src="quote.userInfo?.avatarUrl || '/images/default-avatar.jpg'"
                        :alt="quote.userInfo?.nickname"
                        class="w-8 h-8 rounded-full object-cover border border-amber-100"
                    >
                    <div class="flex flex-col gap-1px">
                        <div class="flex items-center gap-1.5">
                            <span class="text-gray-800 font-medium text-sm">{{ quote.userInfo?.nickname || '未知用户' }}</span>
                            <div v-if="quote.original == 1" class="inline-flex items-center">
                                <span class="bg-green-100 text-green-700 text-[10px] px-1.5 py-0.25 rounded-full">原创</span>
                            </div>
                        </div>
                        <span class="text-gray-400 text-xs leading-tight">
              {{ $formatDateTime(quote.createdTime) }}
            </span>
                    </div>
                </div>

                <!-- 关注按钮 -->
                <button
                    v-if="showFollowBtn && store.state.user && store.state.user.id !== quote.createdId"
                    class="text-xs px-2.5 py-1 rounded-full transition-all text-white font-medium"
                    :class="quote.follow ? 'bg-gray-400 hover:bg-gray-500' : 'bg-amber-500 hover:bg-amber-600'"
                    @click.stop="handleFollow"
                    :disabled="followLoading[quote.createdId]"
                >
          <span v-if="followLoading[quote.createdId]">
            <i class="iconfont icon-jiazai animate-spin mr-0.5 text-xs"></i>
          </span>
                    <span v-else>{{ quote.follow ? '已关注' : '关注' }}</span>
                </button>
            </div>

            <!-- 引文内容 -->
            <div
                class="mb-4"
                @click="handleViewDetail"
            >
                <div
                    class="relative pl-4 md:pl-6 border-l-2 border-gray-300 mb-3"
                    :class="{ 'pl-0': isPoetry(quote.content) }"
                >
                    <div
                        class="text-gray-800 text-lg md:text-xl leading-normal md:leading-relaxed lg:leading-[1.8]
                    whitespace-pre-wrap font-normal prose prose-sm max-w-none font-serif"
                        :class="{
              'space-y-2 md:space-y-3 text-center': isPoetry(quote.content),
              'max-w-3xl text-left': !isPoetry(quote.content)
            }"
                    >
                        {{ quote.content }}
                    </div>
                </div>

                <!-- 作者/来源信息 -->
                <div class="text-sm flex items-center flex-wrap gap-1.5 justify-end">
                    <span>——</span>
                    <span v-if="quote.dynasty" class="font-medium text-gray-600">{{ quote.dynasty }}</span>
                    <span v-if="quote.dynasty && quote.author" class="text-gray-400 mx-0.5">·</span>
                    <span v-if="quote.author" class="font-medium text-gray-600">{{ quote.author || '佚名' }}</span>
                    <span v-if="(quote.dynasty || quote.author) && quote.title" class="text-gray-400 mx-0.5">|</span>
                    <span v-if="quote.title" class="italic text-gray-500">《{{ quote.title }}》</span>
                </div>
            </div>

            <!-- 标签和话题 -->
            <div v-if="(quote.tags && quote.tags.length > 0) || (quote.topics && quote.topics.length > 0)" class="mb-4">
                <div class="w-full overflow-hidden text-ellipsis whitespace-nowrap text-xs leading-6">
          <span class="inline-flex items-center">
            <!-- 标签区域 -->
            <template v-if="quote.tags && quote.tags.length > 0">
              <span
                  v-for="(tag, index) in quote.tags"
                  :key="tag.id"
                  class="inline-flex items-center gap-0.5 text-gray-600 px-2 py-0.5 rounded-full bg-gray-50 border border-gray-100 hover:bg-gray-100 transition-colors cursor-pointer mr-1"
                  @click.stop
              >
                <i class="iconfont icon-biaoqian_o text-[10px] text-gray-400"></i>
                {{ tag.name }}
              </span>
            </template>

              <!-- 话题区域 -->
            <template v-if="quote.topics && quote.topics.length > 0">
              <span v-if="quote.tags && quote.tags.length > 0" class="text-gray-300 mx-1">|</span>
              <span
                  v-for="(topic, index) in quote.topics.filter(t => t)"
                  :key="topic?.id || index"
                  class="inline-flex items-center gap-0.5 text-gray-600 px-2 py-0.5 rounded-full bg-gray-50 border border-gray-100 hover:bg-gray-100 transition-all cursor-pointer mr-1"
                  @click.stop="handleShowRelatedByTopic(topic?.id)"
              >
                <i class="iconfont icon-huati text-[10px] text-gray-400"></i>
                {{ topic?.name }}
              </span>
            </template>
          </span>
                    <span class="absolute invisible" :title="getTagsTopicsText(quote)">{{ getTagsTopicsText(quote) }}</span>
                </div>
            </div>

            <!-- 操作按钮 -->
            <div class="flex justify-between items-center pt-2 border-t ">
                <div class="flex gap-3">
                    <!-- 点赞按钮 -->
                    <button
                        class="flex items-center gap-1.5 text-gray-500 hover:text-red-600 transition-colors text-[15px]"
                        @click.stop="handleLike"
                    >
                        <i v-if="!quote.isLiked" class="iconfont icon-dianzan text-[15px] transition-all duration-300"></i>
                        <i v-else
                           class="iconfont icon-dianzan1 text-[15px] text-red-600 transition-all duration-300"
                           :class="{ 'like-animation': quote.justLiked }"
                           @animationend="quote.justLiked = false">
                        </i>
                        <span class="transition-all duration-300 text-[15px]" :class="{ 'text-red-600': quote.isLiked }">
              {{ quote.likeCount || 0 }}
            </span>
                    </button>

                    <!-- 收藏按钮 -->
                    <button
                        class="flex items-center gap-1.5 text-gray-500 transition-colors text-[15px]"
                        :class="[quote.isFavorited ? 'text-amber-600' : '', folderLoading ? 'opacity-70' : '']"
                        @click.stop.prevent="handleFavorite"
                        title="收藏"
                    >
                        <i v-if="!quote.isFavorited" class="iconfont icon-shoucang text-[15px]"></i>
                        <i v-else class="iconfont icon-shoucang1 text-amber-600 transition-colors text-[15px]"></i>
                        <span v-if="!folderLoading">{{ quote.favoriteCount || 0 }}</span>
                        <i v-else class="iconfont icon-jiazai animate-spin text-[15px]"></i>
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { useStore } from 'vuex'
import { isPoetry, getTagsTopicsText } from '@/utils/quote'

const store = useStore()

// 接收父组件传参
const props = defineProps({
    quote: {
        type: Object,
        required: true,
        default: () => ({})
    },
    followLoading: {
        type: Object,
        default: () => ({})
    },
    folderLoading: {
        type: Boolean,
        default: false
    },
    showFollowBtn: {
        type: Boolean,
        default: true
    }
})

// 触发父组件事件
const emit = defineEmits([
    'like', 'favorite', 'follow', 'viewDetail', 'showRelatedByTopic'
])

// 点赞
const handleLike = () => {
    emit('like', props.quote)
}

// 收藏
const handleFavorite = () => {
    emit('favorite', props.quote)
}

// 关注
const handleFollow = () => {
    emit('follow', props.quote)
}

// 查看详情
const handleViewDetail = () => {
    emit('viewDetail', props.quote.id)
}

// 话题相关
const handleShowRelatedByTopic = (topicId) => {
    emit('showRelatedByTopic', topicId)
}

// 暴露工具方法（供模板使用）
defineExpose({ isPoetry, getTagsTopicsText })
</script>

<style scoped>
/* 点赞动画 */
.like-animation {
    animation: likeEffect 0.6s cubic-bezier(0.17, 0.89, 0.32, 1.49);
}

@keyframes likeEffect {
    0% { transform: scale(1); }
    50% { transform: scale(1.5); }
    100% { transform: scale(1); }
}

/* 确保单行截断生效 */
.overflow-hidden.text-ellipsis.whitespace-nowrap {
    display: block !important;
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
}

/* 时间样式优化 */
.text-gray-400.text-xs {
    font-size: 11px !important;
    color: #9ca3af !important;
    letter-spacing: 0.2px;
}

/* 诗句排版优化 */
:deep(.space-y-2 > br) {
    display: block;
    content: "";
    margin-bottom: 0.5rem;
}
:deep(.space-y-3 > br) {
    display: block;
    content: "";
    margin-bottom: 0.75rem;
}

/* 响应式适配 */
@media (max-width: 1023px) {
    :deep(.p-4) {
        padding: 1rem !important;
    }
    :deep(.gap-3) {
        gap: 1rem !important;
    }
    :deep(.text-lg) {
        font-size: 1rem !important;
    }
    :deep(.mr-1) {
        margin-right: 0.2rem !important;
    }
}
</style>