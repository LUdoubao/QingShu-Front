<template>
    <div class="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <!-- 列表内容 -->
        <div v-if="articles.length > 0">
            <div v-for="article in articles" :key="article.id" class="border-b border-gray-100 last:border-0">
                <div class="p-4 md:p-5">
                    <div class="flex flex-col md:flex-row md:items-start justify-between gap-3">
                        <div class="flex-1">
                            <!-- 状态标签 + 标题 -->
                            <div class="flex items-center gap-2 flex-wrap">
                            <span
                                :class="statusLabelClass(article.status)"
                                class="text-xs px-2 py-0.5 rounded-full"
                            >
                              {{ statusText(article.status) }}
                            </span>
                                <h2 class="font-medium text-gray-900 hover:text-blue-600 transition-colors cursor-pointer text-lg">
                                    {{ article.title || '无标题' }}
                                </h2>
                            </div>

                            <!-- 内容预览 -->
                            <div class="mt-2 text-gray-700">
                                <p class="line-clamp-2">{{ article.content || '无内容' }}</p>
                            </div>

                            <!-- 标签展示 -->
                            <div class="flex flex-wrap gap-2 mt-2">
                            <span
                                v-for="tag in article.tags"
                                :key="tag.id"
                                class="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded"
                            >
                              {{ tag.name }}
                            </span>
                            </div>

                            <!-- 数据统计 -->
                            <div class="flex items-center gap-4 mt-3 text-sm text-gray-500 flex-wrap">
                                <span>{{ formatTime(article.createdTime) }}</span>
                                <span>{{ article.viewCount }} 浏览</span> ·
                                <span>{{ article.likeCount }} 点赞</span> ·
                                <span>{{ article.commentCount }} 评论</span>
                                <span v-if="article.original === 1" class="text-blue-600">原创</span>
                            </div>
                        </div>

                        <ArticleActionButton
                            :status="article.status"
                            :is-admin="isAdmin"
                        @edit="handleEdit(article.id)"
                        @publish="handlePublish(article.id)"
                        @delete="handleDelete(article.id)"
                        @offline="handleOffline(article.id)"
                        @reOnline="handleReOnline(article.id)"
                        @viewDetail="handleViewDetail(article.id)"
                        @unblock="handleUnblock(article.id)"
                        @reSubmit="handleReSubmit(article.id)"
                        @analysis="handleAnalysis(article.id)"
                        />
                    </div>
                </div>
            </div>
        </div>

        <!-- 空状态 -->
        <div v-else class="py-16 px-4 text-center">
            <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                </svg>
            </div>
            <h3 class="text-lg font-medium text-gray-900 mb-2">暂无相关文章</h3>
            <p class="text-gray-500 mb-4">请尝试其他筛选条件或发布新文章</p>
            <button @click="goToCreateContent" class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors">
                发布新文章
            </button>
        </div>
    </div>

    <!-- 引入数据弹窗组件 -->
    <ContentDataModal
        :visible="showDataModal"
        :id="dataId"
        @close="showDataModal = false"
    />
</template>

<script setup>
import { defineProps, ref } from 'vue';
import { useRouter } from 'vue-router'
import ArticleActionButton from './ArticleActionButton.vue';
import {useStore} from "vuex";
import { deleteQuote, offOrOnShelf } from '@/api/quote';
import {showToast} from "@/utils/toast.js";
import ContentDataModal from "@/components/ContentDataModal.vue";
const store = useStore()

// 定义事件
const emit = defineEmits(['refresh']);
const dataId = ref(null)
// 控制弹窗显示
const showDataModal = ref(false);
const router = useRouter()
const isAdmin = ref(store.state.user?.isAdmin)
const goToCreateContent = () => {
    router.push('/quotes/create');
};

// 处理编辑跳转
const handleEdit = (articleId) => {
    router.push(`/quotes/edit/${articleId}`)
}
// 新增其他操作方法（根据实际业务逻辑实现）
const handlePublish = (articleId) => {
    console.log('发布文章:', articleId);
    // 实际逻辑：调用发布接口...
};

const handleDelete = async (articleId) => {
    try {
        await deleteQuote([articleId]);
        showToast('删除成功')
        emit('refresh');
    } catch (error) {
        showToast('删除失败',);
    }
};

const handleOffline = async (articleId) => {
    try {
        // 调用下架接口，状态5表示下架
        await offOrOnShelf(articleId, 5);
        showToast('下架成功');
        emit('refresh');
    } catch (error) {
        showToast('下架失败');
        console.error('下架失败:', error);
    }
};

const handleReOnline = async (articleId) => {
    try {
        // 调用上架接口，状态1表示上架
        await offOrOnShelf(articleId, 1);
        showToast('上架成功');
        emit('refresh');
    } catch (error) {
        showToast('上架失败');
        console.error('上架失败:', error);
    }
};

const handleViewDetail = (articleId) => {
    router.push(`/quotes/${articleId}`)

};

const handleUnblock = (articleId) => {
    console.log('解除屏蔽文章:', articleId);
    // 实际逻辑：调用解除屏蔽接口...
};

const handleReSubmit = (articleId) => {
    console.log('重新提交文章:', articleId);
    // 实际逻辑：调用重新提交接口...
};

const handleAnalysis = (articleId) => {
    dataId.value = articleId
    showDataModal.value = true
};
// 接收文章列表数据（严格匹配QuoteDataVo结构）
const props = defineProps({
    articles: {
        type: Array,
        default: () => []
    }
});

// 状态文本映射（数值型status对应显示文本）
const statusText = (status) => {
    const map = {
        0: '审核中',
        1: '已发布',
        2: '屏蔽',
        3: '草稿',
        4: '未通过',
        5: '下架'
    };
    return map[status] || '未知状态';
};
// 状态标签样式（根据状态值显示不同颜色）
const statusLabelClass = (status) => {
    const map = {
        0: 'bg-orange-100 text-orange-800',  // 审核中：橙色
        1: 'bg-green-100 text-green-800',    // 已发布：绿色
        2: 'bg-gray-300 text-gray-800',      // 屏蔽：灰色
        3: 'bg-blue-100 text-blue-800',      // 草稿：蓝色
        4: 'bg-red-100 text-red-800',        // 未通过：红色
        5: 'bg-purple-100 text-purple-800'   // 下架：紫色
    };
    return map[status] || 'bg-gray-100 text-gray-800';
};

// 时间格式化（适配LocalDateTime转换的字符串）
const formatTime = (time) => {
    if (!time) return '未知时间';
    try {
        const date = new Date(time);
        return date.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        }).replace(',', ' '); // 将逗号替换为空格，优化显示
    } catch (err) {
        return time; // 格式化失败时直接显示原始值
    }
};
</script>