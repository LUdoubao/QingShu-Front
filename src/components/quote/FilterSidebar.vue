<template>
    <div class="lg:col-span-1" v-if="!isMobile">
        <div class="sticky top-20 space-y-4">
            <!-- 标签筛选 -->
            <div class="bg-white/90 backdrop-blur-sm rounded-lg shadow-sm p-4 border border-amber-100">
                <h3 class="text-amber-800 font-serif text-base mb-3 flex items-center">
                    <i class="iconfont icon-biaoqian mr-2"></i>标签
                </h3>
                <div class="space-y-3">
                    <div>
                        <input
                            v-model="localTagSearch"
                            type="text"
                            placeholder="搜索标签..."
                            @input="handleFilterTags"
                            class="w-full px-3 py-1.5 rounded-md border border-amber-200 bg-amber-50/50 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-transparent transition-all text-sm"
                        >
                    </div>
                    <div class="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-amber-200">
                        <div
                            v-for="tag in filteredTags"
                            :key="tag.id"
                            class="px-2.5 py-1 rounded-full text-xs cursor-pointer transition-all hover:bg-amber-100/50 hover:text-amber-700 border border-amber-100"
                            :class="{ 'bg-amber-100 text-amber-800': selectedTags.has(tag.id) }"
                            @click="handleToggleTag(tag.id)"
                        >
                            {{ tag.name }}
                            <span v-if="selectedTags.has(tag.id)" class="ml-1">✓</span>
                        </div>
                    </div>
                    <div v-if="selectedTags.size > 0" class="pt-2 border-t border-amber-100">
                        <div class="text-gray-500 text-xs mb-1.5">已选标签:</div>
                        <div class="flex flex-wrap gap-1.5">
                            <div
                                v-for="tagId in selectedTags"
                                :key="tagId"
                                class="inline-flex items-center bg-amber-100/30 text-amber-700 px-2.5 py-1 rounded-full text-xs"
                            >
                                {{ getTagName(tagId) }}
                                <span
                                    class="ml-1.5 cursor-pointer hover:text-red-500 transition-colors"
                                    @click.stop="handleRemoveTag(tagId)"
                                >×</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, watch } from 'vue'

// 接收父组件传参
const props = defineProps({
    filteredTags: {
        type: Array,
        default: () => []
    },
    selectedTags: {
        type: Set,
        required: true
    },
    allTags: {
        type: Array,
        default: () => []
    },
    isMobile: {
        type: Boolean,
        default: false
    }
})

// 触发父组件事件
const emit = defineEmits(['toggleTag', 'removeTag', 'resetFilters', 'filterTags'])

// 组件内部状态
const localTagSearch = ref('')
let tagDebounceTimer = null

// 标签搜索防抖
const handleFilterTags = () => {
    clearTimeout(tagDebounceTimer)
    tagDebounceTimer = setTimeout(() => {
        emit('filterTags', localTagSearch.value)
    }, 500)
}

// 切换标签选择
const handleToggleTag = (tagId) => {
    emit('toggleTag', tagId)
}

// 移除已选标签
const handleRemoveTag = (tagId) => {
    emit('removeTag', tagId)
}

// 根据标签ID获取标签名称
const getTagName = (tagId) => {
    const tag = props.allTags.find(t => t.id === tagId)
    return tag ? tag.name : '未知标签'
}

// 监听父组件筛选后的标签变化，重置本地搜索框（可选）
watch(() => props.filteredTags, () => {
    if (props.filteredTags.length === props.allTags.length) {
        localTagSearch.value = ''
    }
}, { deep: true })
</script>

<style scoped>
/* 大屏固定布局适配 */
@screen lg {
    .sticky.top-20 {
        top: 5rem;
    }
}

/* 滚动条样式（继承全局，局部微调） */
:deep(::-webkit-scrollbar) {
    width: 6px;
    height: 6px;
}
</style>