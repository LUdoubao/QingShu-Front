<template>
    <div class="mb-6">
        <!-- 文章/草稿箱标签 -->
        <div class="flex border-b border-gray-200 mb-4">
            <button
                :class="[{ 'text-blue-600 border-b-2 border-blue-600': activeTab === 'article' }, 'py-2 px-1 mr-6 font-medium transition-colors']"
                @click="activeTab = 'article'"
            >
                文章
            </button>
        </div>

        <!-- 状态筛选 + 搜索 -->
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div class="flex items-center gap-3 flex-wrap">
                <button
                    :class="[{ 'text-blue-600 font-medium': activeStatus === 'all' }, 'text-sm hover:text-blue-500 transition-colors']"
                    @click="activeStatus = 'all'"
                >
                    全部 ({{ statusCount.allCount }})
                </button>
                <span class="text-gray-300">|</span>
                <button
                    :class="[{ 'text-blue-600 font-medium': activeStatus === 'auditPass' }, 'text-sm hover:text-blue-500 transition-colors']"
                    @click="activeStatus = 'auditPass'"
                >
                    已发布 ({{ statusCount.auditPassCount }})
                </button>
                <span class="text-gray-300">|</span>
                <button
                    :class="[{ 'text-blue-600 font-medium': activeStatus === 'auditWait' }, 'text-sm hover:text-blue-500 transition-colors']"
                    @click="activeStatus = 'auditWait'"
                >
                    审核中 ({{ statusCount.auditWaitCount }})
                </button>
                <span class="text-gray-300">|</span>
                <button
                    :class="[{ 'text-blue-600 font-medium': activeStatus === 'auditReject' }, 'text-sm hover:text-blue-500 transition-colors']"
                    @click="activeStatus = 'auditReject'"
                >
                    未通过 ({{ statusCount.auditRejectCount }})
                </button>
                <span class="text-gray-300">|</span>
                <button
                    :class="[{ 'text-blue-600 font-medium': activeStatus === 'offShelf' }, 'text-sm hover:text-blue-500 transition-colors']"
                    @click="activeStatus = 'offShelf'"
                >
                    下架 ({{ statusCount.offShelfCount }})
                </button>
                <span class="text-gray-300">|</span>
                <button
                    :class="[{ 'text-blue-600 font-medium': activeStatus === 'draft' }, 'text-sm hover:text-blue-500 transition-colors']"
                    @click="activeStatus = 'draft'"
                >
                    草稿 ({{ statusCount.draft }})
                </button>
                <span class="text-gray-300">|</span>
                <button
                    :class="[{ 'text-blue-600 font-medium': activeStatus === 'block' }, 'text-sm hover:text-blue-500 transition-colors']"
                    @click="activeStatus = 'block'"
                >
                    屏蔽 ({{ statusCount.block }})
                </button>
            </div>

            <div class="relative w-full sm:w-64">
                <input
                    type="text"
                    placeholder="请输入内容关键字"
                    v-model="searchKeyword"
                    @keyup.enter="handleSearch"
                    class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-shadow"
                >
                <svg class="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                </svg>
                <!-- 清除搜索按钮 -->
                <button
                    v-if="searchKeyword"
                    @click="clearSearch"
                    class="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, defineProps, defineEmits, watch, onMounted } from 'vue';

// 接收父组件传递的状态统计数据
const props = defineProps({
    statusCount: {
        type: Object,
        default: () => ({
            allCount: 0,
            auditPassCount: 0,
            auditWaitCount: 0,
            auditRejectCount: 0,
            offShelfCount: 0,
            block: 0,
            draft: 0
        })
    }
});

// 向父组件传递筛选条件的事件
const emit = defineEmits(['filterChange']);

// 活跃标签（文章）
const activeTab = ref('article');
// 活跃状态筛选
const activeStatus = ref('all');
// 搜索关键词
const searchKeyword = ref('');
// 防抖计时器
let debounceTimer = null;

// 清除搜索
const clearSearch = () => {
    searchKeyword.value = '';
};

// 手动触发搜索（回车时）
const handleSearch = () => {
    triggerFilterChange();
};

// 触发筛选条件变化（带防抖）
const triggerFilterChange = () => {
    // 清除之前的计时器
    if (debounceTimer) {
        clearTimeout(debounceTimer);
    }
    // 300ms防抖，避免输入时频繁触发
    debounceTimer = setTimeout(() => {
        emit('filterChange', {
            tab: activeTab.value,
            status: activeStatus.value,
            keyword: searchKeyword.value.trim() // 去除首尾空格
        });
    }, 300);
};

// 监听筛选条件变化
watch([activeTab, activeStatus, searchKeyword], () => {
    triggerFilterChange();
});

// 初始化时触发一次筛选
onMounted(() => {
    console.log(props.statusCount)
    triggerFilterChange();
});
</script>