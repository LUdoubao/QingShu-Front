import { ref } from 'vue'

export const useQuoteFilter = (options = {}) => {
    const { onRefresh } = options // 筛选刷新的回调函数

    // 筛选状态（可根据需要扩展）
    const selectedCategoryId = ref(null)
    const selectedTags = ref(new Set())
    const categorySearch = ref('')
    const tagSearch = ref('')

    // 重置筛选条件
    const resetFilters = () => {
        selectedCategoryId.value = null
        selectedTags.value.clear()
        categorySearch.value = ''
        tagSearch.value = ''
        refreshQuotes()
    }

    // 刷新引文列表（滚动到顶部+调用回调）
    const refreshQuotes = () => {
        // 滚动到页面顶部
        window.scrollTo({ top: 0, behavior: 'smooth' })
        if (onRefresh) onRefresh()
    }

    // 暴露状态和方法
    return {
        selectedCategoryId,
        selectedTags,
        categorySearch,
        tagSearch,
        resetFilters,
        refreshQuotes
    }
}