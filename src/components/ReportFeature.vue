<template>
    <!-- 举报按钮 - 可在各处引用 -->
    <button
        v-if="!isReportPage"
        @click="openReportModal"
        class="text-left px-4 py-2 text-sm text-gray-500 hover:bg-gray-100 flex items-center gap-2"
    >
        <i class="iconfont icon-jubao text-gray-500"></i>
        <span>举报</span>
    </button>

    <!-- 举报弹窗 -->
    <teleport to="body">
        <div
            v-if="isModalOpen"
            class="fixed inset-0 z-50 flex items-end bg-black/50"
            @click="closeReportModal"
        >
            <div
                class="w-full bg-white rounded-t-2xl max-h-[90vh] overflow-y-auto transform transition-transform duration-300 ease-out"
                @click.stop
            >
                <!-- 弹窗头部 -->
                <div class="px-6 pt-5 pb-4 border-b border-gray-100">
                    <div class="flex items-center justify-between">
                        <h2 class="text-xl font-semibold text-gray-900">举报</h2>
                        <button @click="closeReportModal" class="text-gray-400 hover:text-gray-500">
                            <i class="iconfont icon-guanbi text-xl"></i>
                        </button>
                    </div>
                    <p class="mt-2 text-sm text-gray-500">
                        举报{{ getTargetTypeName() }}: {{ targetInfo.title || targetInfo.name || '该内容' }}
                    </p>
                </div>

                <!-- 举报原因选择 -->
                <div class="p-6">
                    <h3 class="text-sm font-medium text-gray-900 mb-4">请选择举报原因</h3>

                    <!-- 一级分类列表 -->
                    <div v-if="!firstCategory && !secondCategory && !thirdCategory" class="space-y-1">
                        <div
                            v-for="(category, index) in filteredCategories"
                            :key="category.id"
                            class="py-3 px-4 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors duration-150"
                            @click="handleFirstCategorySelect(category)"
                        >
                            <div class="flex items-center justify-between">
                                <span class="text-gray-800">{{ category.name }}</span>
                                <i class="iconfont icon-youjiantou text-gray-400 text-xs" v-if="category.children && category.children.length"></i>
                            </div>
                        </div>
                    </div>

                    <!-- 二级分类列表 (一级分类已选) -->
                    <div v-if="firstCategory && !secondCategory && !thirdCategory">
                        <div class="mt-6 flex items-center text-gray-500 text-sm">
                            <button @click="backToFirstCategories" class="flex items-center">
                                <i class="iconfont icon-fanhui1 text-gray-400 text-xs"></i>
                                <span>返回</span>
                            </button>
                            <span class="mx-2">/</span>
                            <span>{{ firstCategory.name }}</span>
                        </div>

                        <div class="mt-4 space-y-1">
                            <div
                                v-for="(subCategory, index) in firstCategory.children"
                                :key="subCategory.id"
                                class="py-3 px-4 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors duration-150"
                                @click="handleSecondCategorySelect(subCategory)"
                            >
                                <div class="flex items-center justify-between">
                                    <span class="text-gray-800">{{ subCategory.name }}</span>
                                    <i class="iconfont icon-youjiantou text-gray-400 text-xs" v-if="subCategory.children && subCategory.children.length"></i>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- 三级分类列表 (二级分类已选且有子分类) -->
                    <div v-if="firstCategory && secondCategory && !thirdCategory && secondCategory.children && secondCategory.children.length">
                        <div class="mt-6 flex items-center text-gray-500 text-sm">
                            <button @click="backToSecondCategories" class="flex items-center">
                                <i class="iconfont icon-fanhui1 text-gray-400 text-xs"></i>
                                <span>返回</span>
                            </button>
                            <span class="mx-2">/</span>
                            <span>{{ secondCategory.name }}</span>
                        </div>

                        <div class="mt-4 space-y-1">
                            <div
                                v-for="(thirdCat, index) in secondCategory.children"
                                :key="thirdCat.id"
                                class="py-3 px-4 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors duration-150"
                                @click="handleThirdCategorySelect(thirdCat)"
                            >
                                <div class="flex items-center justify-between">
                                    <span class="text-gray-800">{{ thirdCat.name }}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- 举报说明 (选中最终分类时显示) -->
                    <div v-if="(secondCategory && (!secondCategory.children || secondCategory.children.length === 0)) || thirdCategory">
                        <div class="mt-6 flex items-center text-gray-500 text-sm">
                            <button @click="thirdCategory ? backToSecondCategories() : backToFirstCategories()" class="flex items-center">
                                <i class="iconfont icon-fanhui1 text-gray-400 text-xs"></i>
                                <span>返回</span>
                            </button>
                        </div>

                        <div class="mt-4">
                            <h3 class="text-sm font-medium text-gray-900 mb-3">
                                请描述具体情况（选填）
                            </h3>
                            <textarea
                                v-model="reportDescription"
                                class="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all duration-150 resize-none"
                                rows="4"
                                placeholder="请详细描述具体情况，帮助我们更好地处理..."
                            ></textarea>

                            <!-- 提交按钮 -->
                            <button
                                @click="submitReport"
                                class="w-full mt-6 bg-red-500 text-white py-3 rounded-lg font-medium hover:bg-red-600 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
                                :disabled="isSubmitting"
                            >
                                <span v-if="!isSubmitting">提交举报</span>
                                <span v-if="isSubmitting">
                                    <i class="iconfont icon-loading mr-1"></i>提交中...
                                </span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </teleport>

    <!-- 举报成功弹窗 -->
    <teleport to="body">
        <div v-if="isSuccessModalOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div class="bg-white rounded-2xl w-full max-w-md p-6 text-center transform transition-all duration-300">
                <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i class="iconfont icon-duigou text-2xl text-green-500"></i>
                </div>
                <h3 class="text-xl font-semibold text-gray-900 mb-2">举报已提交</h3>
                <p class="text-gray-500 mb-6">我们会尽快处理您的举报，感谢您的反馈</p>
                <button
                    @click="closeSuccessModal"
                    class="w-full bg-gray-100 text-gray-900 py-3 rounded-lg font-medium hover:bg-gray-200 transition-colors duration-150"
                >
                    完成
                </button>
            </div>
        </div>
    </teleport>

    <!-- 错误提示弹窗 -->
    <teleport to="body">
        <div v-if="isErrorModalOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div class="bg-white rounded-2xl w-full max-w-md p-6 text-center transform transition-all duration-300">
                <div class="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i class="iconfont icon-cuowutishi text-2xl text-red-500"></i>
                </div>
                <h3 class="text-xl font-semibold text-gray-900 mb-2">提交失败</h3>
                <p class="text-gray-500 mb-6">{{ errorMessage || '请稍后重试' }}</p>
                <button
                    @click="closeErrorModal"
                    class="w-full bg-gray-100 text-gray-900 py-3 rounded-lg font-medium hover:bg-gray-200 transition-colors duration-150"
                >
                    确定
                </button>
            </div>
        </div>
    </teleport>

    <!-- 举报页面模式 (用于路由跳转) -->
    <div v-if="isReportPage" class="min-h-screen bg-gray-50">
        <!-- 顶部导航 -->
        <nav class="bg-white border-b border-gray-100 py-4 px-6">
            <div class="flex items-center">
                <button @click="handlePageBack" class="text-gray-500 hover:text-gray-900 mr-4">
                    <i class="iconfont icon-fanhui1"></i>
                </button>
                <h1 class="text-xl font-semibold text-gray-900">举报</h1>
            </div>
            <p class="mt-2 text-sm text-gray-500">
                举报{{ getTargetTypeName() }}: {{ targetInfo.title || targetInfo.name || '该内容' }}
            </p>
        </nav>

        <!-- 页面内容 -->
        <div class="p-6 bg-white mt-1">
            <h3 class="text-sm font-medium text-gray-900 mb-4">请选择举报原因</h3>

            <!-- 一级分类列表 -->
            <div v-if="!firstCategory && !secondCategory && !thirdCategory" class="space-y-1">
                <div
                    v-for="(category, index) in filteredCategories"
                    :key="category.id"
                    class="py-3 px-4 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors duration-150"
                    @click="handleFirstCategorySelect(category)"
                >
                    <div class="flex items-center justify-between">
                        <span class="text-gray-800">{{ category.name }}</span>
                        <i class="iconfont icon-youjiantou text-gray-400 text-xs" v-if="category.children && category.children.length"></i>
                    </div>
                </div>
            </div>

            <!-- 二级分类列表 (一级分类已选) -->
            <div v-if="firstCategory && !secondCategory && !thirdCategory">
                <div class="mt-6 flex items-center text-gray-500 text-sm">
                    <button @click="backToFirstCategories" class="flex items-center">
                        <i class="iconfont icon-fanhui1 text-gray-400 text-xs"></i>
                        <span>返回</span>
                    </button>
                    <span class="mx-2">/</span>
                    <span>{{ firstCategory.name }}</span>
                </div>

                <div class="mt-4 space-y-1">
                    <div
                        v-for="(subCategory, index) in firstCategory.children"
                        :key="subCategory.id"
                        class="py-3 px-4 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors duration-150"
                        @click="handleSecondCategorySelect(subCategory)"
                    >
                        <div class="flex items-center justify-between">
                            <span class="text-gray-800">{{ subCategory.name }}</span>
                            <i class="iconfont icon-youjiantou text-gray-400 text-xs" v-if="subCategory.children && subCategory.children.length"></i>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 三级分类列表 (二级分类已选且有子分类) -->
            <div v-if="firstCategory && secondCategory && !thirdCategory && secondCategory.children && secondCategory.children.length">
                <div class="mt-6 flex items-center text-gray-500 text-sm">
                    <button @click="backToSecondCategories" class="flex items-center">
                        <i class="iconfont icon-fanhui1 text-gray-400 text-xs"></i>
                        <span>返回</span>
                    </button>
                    <span class="mx-2">/</span>
                    <span>{{ secondCategory.name }}</span>
                </div>

                <div class="mt-4 space-y-1">
                    <div
                        v-for="(thirdCat, index) in secondCategory.children"
                        :key="thirdCat.id"
                        class="py-3 px-4 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors duration-150"
                        @click="handleThirdCategorySelect(thirdCat)"
                    >
                        <div class="flex items-center justify-between">
                            <span class="text-gray-800">{{ thirdCat.name }}</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 举报说明 (选中最终分类时显示) -->
            <div v-if="(secondCategory && (!secondCategory.children || secondCategory.children.length === 0)) || thirdCategory">
                <div class="mt-6 flex items-center text-gray-500 text-sm">
                    <button @click="thirdCategory ? backToSecondCategories() : backToFirstCategories()" class="flex items-center">
                        <i class="iconfont icon-fanhui1 text-gray-400 text-xs"></i>
                        <span>返回</span>
                    </button>
                </div>

                <div class="mt-4">
                    <h3 class="text-sm font-medium text-gray-900 mb-3">
                        请描述具体情况（选填）
                    </h3>
                    <textarea
                        v-model="reportDescription"
                        class="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all duration-150 resize-none"
                        rows="4"
                        placeholder="请详细描述具体情况，帮助我们更好地处理..."
                    ></textarea>

                    <!-- 提交按钮 -->
                    <button
                        @click="submitReport"
                        class="w-full mt-6 bg-red-500 text-white py-3 rounded-lg font-medium hover:bg-red-600 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
                        :disabled="isSubmitting"
                    >
                        <span v-if="!isSubmitting">提交举报</span>
                        <span v-if="isSubmitting">
                            <i class="iconfont icon-loading mr-1"></i>提交中...
                        </span>
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import axios from '@/api'
import { useStore } from 'vuex';
const store = useStore();
const router = useRouter();

// 组件属性
const props = defineProps({
    // 举报目标类型: 'content' 内容, 'comment' 评论, 'user' 用户, 'dialog' 对话
    targetType: {
        type: String,
        required: true,
        validator: (value) => ['content', 'comment', 'user', 'dialog'].includes(value)
    },
    // 举报目标信息
    targetInfo: {
        type: Object,
        required: true,
        default: () => ({})
    },
    // 是否作为独立页面展示
    isReportPage: {
        type: Boolean,
        default: false
    }
});

// 状态管理
const isModalOpen = ref(false);
const isSuccessModalOpen = ref(false);
const isErrorModalOpen = ref(false);
const errorMessage = ref('');
const firstCategory = ref(null); // 一级分类
const secondCategory = ref(null); // 二级分类
const thirdCategory = ref(null); // 三级分类（可选）
const reportDescription = ref('');
const uploadedImages = ref([]);
const isSubmitting = ref(false);

// 举报分类数据 - 从API获取
const reportCategories = ref([]);

// 初始化分类数据
const initCategories = async () => {

    reportCategories.value = [
            {
                id: 1,
                name: '违法违规',
                children: [
                    { id: 11, name: '政治敏感' },
                    { id: 12, name: '违法内容' },
                    { id: 13, name: '暴力恐怖' },
                    { id: 14, name: '赌博' },
                    { id: 15, name: '毒品' }
                ]
            },
            {
                id: 2,
                name: '色情低俗',
                children: [
                    { id: 21, name: '色情内容' },
                    { id: 22, name: '低俗行为' },
                    { id: 23, name: '性暗示' },
                    { id: 24, name: '低俗着装' }
                ]
            },
            {
                id: 3,
                name: '欺诈信息',
                children: [
                    { id: 31, name: '虚假信息' },
                    { id: 32, name: '诈骗' },
                    { id: 33, name: '钓鱼链接' },
                    { id: 34, name: '虚假营销' }
                ]
            },
            {
                id: 4,
                name: '人身攻击',
                children: [
                    { id: 41, name: '辱骂诽谤' },
                    { id: 42, name: '泄露隐私' },
                    { id: 43, name: '威胁恐吓' },
                    { id: 44, name: '歧视言论' }
                ]
            },
            {
                id: 5,
                name: '垃圾内容',
                children: [
                    { id: 51, name: '广告营销' },
                    { id: 52, name: '重复内容' },
                    { id: 53, name: '无意义内容' },
                    { id: 54, name: '其他垃圾内容' }
                ]
            },
            {
                id: 6,
                name: '抄袭侵权',
                children: [
                    { id: 61, name: '盗用作品' },
                    { id: 62, name: '侵犯版权' },
                    { id: 63, name: '搬运内容' }
                ]
            },
            {
                id: 7,
                name: '其他原因',
                children: [
                    { id: 71, name: '内容过时' },
                    { id: 72, name: '标题党' },
                    { id: 73, name: '其他问题' }
                ]
            }
        ];

};

// 根据举报目标类型过滤分类
const filteredCategories = computed(() => {
    if (props.targetType === 'user') {
        return reportCategories.value.filter(cat => cat.id !== 6);
    }
    return reportCategories.value;
});

// 方法
const openReportModal = () => {
    // 检查用户是否登录
    if (!store.state.user) {
        router.push('/?redirect=' + encodeURIComponent(router.currentRoute.value.fullPath));
        return;
    }

    isModalOpen.value = true;
    // 阻止背景滚动
    document.body.style.overflow = 'hidden';
};

const closeReportModal = () => {
    isModalOpen.value = false;
    resetReportState();
    // 恢复背景滚动
    document.body.style.overflow = '';
};

const closeSuccessModal = () => {
    isSuccessModalOpen.value = false;
    resetReportState();
    document.body.style.overflow = '';

    // 如果是弹窗模式，关闭弹窗；如果是页面模式，返回上一页
    if (!props.isReportPage) {
        isModalOpen.value = false;
    } else {
        router.back();
    }
};

const closeErrorModal = () => {
    isErrorModalOpen.value = false;
    errorMessage.value = '';
};

const resetReportState = () => {
    firstCategory.value = null;
    secondCategory.value = null;
    thirdCategory.value = null;
    reportDescription.value = '';
    uploadedImages.value = [];
};

// 处理一级分类选择
const handleFirstCategorySelect = (category) => {
    // 重置下级分类
    secondCategory.value = null;
    thirdCategory.value = null;

    // 如果有子分类，进入二级分类选择
    if (category.children && category.children.length) {
        firstCategory.value = category;
    } else {
        // 特殊情况：顶级分类无下级，直接作为一级分类（无二级）
        firstCategory.value = category;
        secondCategory.value = null;
    }
};

// 处理二级分类选择
const handleSecondCategorySelect = (subCategory) => {
    thirdCategory.value = null; // 重置三级分类

    // 如果有子分类，进入三级分类选择
    if (subCategory.children && subCategory.children.length) {
        secondCategory.value = subCategory;
    } else {
        // 无下级，确定二级分类
        secondCategory.value = subCategory;
    }
};

// 处理三级分类选择
const handleThirdCategorySelect = (thirdCat) => {
    thirdCategory.value = thirdCat;
};

// 返回一级分类列表
const backToFirstCategories = () => {
    firstCategory.value = null;
    secondCategory.value = null;
    thirdCategory.value = null;
};

// 返回二级分类列表
const backToSecondCategories = () => {
    thirdCategory.value = null;
};

const submitReport = async () => {
    // 校验分类是否完整（至少需要一级和二级分类）
    if (!firstCategory.value || !secondCategory.value) {
        errorMessage.value = "请选择完整的举报分类";
        isErrorModalOpen.value = true;
        return;
    }

    isSubmitting.value = true;

    try {
        // 构建与后端ReportSubmitRequest匹配的数据结构
        const reportData = {
            reportedType: getReportedTypeCode(), // 1=内容，2=用户，3=评论
            reportedId: props.targetInfo.id,     // 被举报对象ID
            firstCategoryId: firstCategory.value.id,  // 一级分类ID
            secondCategoryId: secondCategory.value.id, // 二级分类ID
            thirdCategoryId: thirdCategory.value?.id || null, // 三级分类ID（可选）
            description: reportDescription.value,      // 补充描述
            evidenceUrls: uploadedImages.value.length > 0 ? uploadedImages.value : null // 证据图片URL列表
        };

        // 调用后端举报接口
        const response = await axios.post('/user/report/submit', reportData, {
            headers: {
                'userId': store.state.user.id // 从请求头传递用户ID
            },
            skipErrorHandler: true
        });

        if (response.data && response.data.success) {
            // 显示成功弹窗
            isModalOpen.value = false;
            isSuccessModalOpen.value = true;
        } else {
            throw new Error(response.data?.message || '举报提交失败');
        }
    } catch (error) {
        console.error('举报提交失败:', error);
        errorMessage.value = error.response?.data?.message || error.message || '提交失败，请稍后重试';
        isErrorModalOpen.value = true;
    } finally {
        isSubmitting.value = false;
    }
};

// 将前端targetType转换为后端需要的reportedType编码
const getReportedTypeCode = () => {
    const typeMap = {
        'content': 1,  // 内容
        'user': 2,     // 用户
        'comment': 3,   // 评论
        'dialog': 4,   // 对话
    };
    return typeMap[props.targetType] || 1;
};

const handlePageBack = () => {
    if (thirdCategory.value) {
        thirdCategory.value = null;
    } else if (secondCategory.value) {
        secondCategory.value = null;
    } else if (firstCategory.value) {
        firstCategory.value = null;
    } else {
        router.back();
    }
};

const getTargetTypeName = () => {
    const typeMap = {
        'content': '内容',
        'comment': '评论',
        'user': '用户'
    };
    return typeMap[props.targetType] || '内容';
};

onMounted(() => {
    // 初始化分类数据
    initCategories();

    // 如果是页面模式，检查用户登录状态
    if (props.isReportPage && !store.state.user) {
        router.push('/?redirect=' + encodeURIComponent(router.currentRoute.value.fullPath));
    } else if (props.isReportPage) {
        document.body.style.overflow = '';
    }
});
</script>

<style scoped>
/* 动画效果 */
.upload-area {
    transition: all 0.2s ease;
}

.upload-area:hover {
    transform: scale(1.02);
}

/* 滚动条美化 */
::-webkit-scrollbar {
    width: 6px;
    height: 6px;
}

::-webkit-scrollbar-track {
    background: transparent;
}

::-webkit-scrollbar-thumb {
    background-color: rgba(156, 163, 175, 0.5);
    border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
    background-color: rgba(156, 163, 175, 0.8);
}

/* 加载动画 */
.icon-loading {
    animation: spin 1s linear infinite;
}

@keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}
</style>
