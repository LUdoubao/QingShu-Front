import { ref, onMounted, onBeforeUnmount } from 'vue'

export const useInfiniteScroll = (options = {}) => {
    // 默认配置
    const defaultOptions = {
        triggerDistance: 200, // 距离底部多少 px 触发加载
        debounceTime: 100,    // 防抖时间 (ms)
        onLoad: () => {}      // 加载更多的回调函数
    }
    const { triggerDistance, debounceTime, onLoad } = { ...defaultOptions, ...options }

    // 滚动状态
    const isScrollEnabled = ref(true) // 滚动加载开关
    const scrollDebounceTimer = ref(null) // 防抖计时器
    const disableScroll = ref(false) // 禁用滚动（用于外部控制）

    // 滚动处理函数
    const handleScroll = () => {
        // 如果禁用了滚动，直接返回
        if (disableScroll.value) return
        
        if (scrollDebounceTimer.value) clearTimeout(scrollDebounceTimer.value)

        scrollDebounceTimer.value = setTimeout(() => {
            if (!isScrollEnabled.value) return

            // 计算滚动位置
            const scrollTop = window.scrollY || document.documentElement.scrollTop
            const windowHeight = window.innerHeight
            const documentHeight = document.documentElement.scrollHeight
            const distanceToBottom = documentHeight - (scrollTop + windowHeight)

            // 触底触发加载
            if (distanceToBottom <= triggerDistance) {
                isScrollEnabled.value = false
                onLoad().finally(() => {
                    // 恢复滚动加载（延迟避免连续触发）
                    setTimeout(() => { isScrollEnabled.value = true }, 100)
                })
            }
        }, debounceTime)
    }

    // 绑定滚动监听
    const setupScroll = () => {
        window.addEventListener('scroll', handleScroll)
    }

    // 移除滚动监听
    const removeScroll = () => {
        window.removeEventListener('scroll', handleScroll)
        if (scrollDebounceTimer.value) clearTimeout(scrollDebounceTimer.value)
    }

    // 组件挂载时绑定
    onMounted(() => {
        setupScroll()
    })

    // 组件卸载时清理
    onBeforeUnmount(() => {
        removeScroll()
    })

    // 暴露状态和方法
    return {
        isScrollEnabled,
        disableScroll,
        setupScroll,
        removeScroll
    }
}