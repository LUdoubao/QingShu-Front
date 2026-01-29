import { ref, nextTick } from 'vue'
import { onBeforeRouteLeave, useRoute } from 'vue-router'

/**
 * 通用滚动位置记忆方案
 * @param {Object} options - 配置项
 * @param {Function} options.onBeforeSave - 保存前的回调，返回要保存的额外数据（如页码）
 * @param {Function} options.onAfterRestore - 恢复后的回调
 * @param {number} options.delay - 恢复滚动位置的延迟时间（等待渲染完成）
 * @param {string} options.detailRouteName - 详情页路由名称，用于判断是否需要保存位置
 */
export function useScrollPosition(options = {}) {
    const {
        onBeforeSave = () => ({}),
        onAfterRestore = () => {},
        delay = 300,
        detailRouteName = null
    } = options

    const route = useRoute()
    const scrollKey = `scroll_state_${route.path}`
    const savedState = ref(null)
    const shouldRestore = ref(false)

    // 保存滚动位置和状态
    const saveScrollState = (extraData = {}) => {
        const state = {
            scrollTop: window.pageYOffset || document.documentElement.scrollTop,
            timestamp: Date.now(),
            ...extraData
        }
        sessionStorage.setItem(scrollKey, JSON.stringify(state))
    }

    // 读取保存的状态
    const loadScrollState = () => {
        try {
            const data = sessionStorage.getItem(scrollKey)
            if (data) {
                return JSON.parse(data)
            }
        } catch (e) {
            console.warn('读取滚动位置失败:', e)
        }
        return null
    }

    // 清除保存的状态
    const clearScrollState = () => {
        sessionStorage.removeItem(scrollKey)
    }

    // 恢复滚动位置
    const restoreScrollPosition = async () => {
        if (!shouldRestore.value || !savedState.value) return

        await nextTick()

        // 延迟执行，确保数据渲染完成
        setTimeout(() => {
            const { scrollTop } = savedState.value
            window.scrollTo({
                top: scrollTop,
                behavior: 'auto' // 使用 auto 避免动画效果
            })

            clearScrollState()
            shouldRestore.value = false
            savedState.value = null

            onAfterRestore?.()
        }, delay)
    }

    // 路由离开前钩子
    onBeforeRouteLeave((to, from, next) => {
        // 如果指定了详情页路由名称，只有跳转到详情页时才保存
        const isNavigatingToDetail = detailRouteName &&
            (to.name === detailRouteName || to.meta?.isDetailPage)

        // 如果是跳转到详情页，保存状态
        if (isNavigatingToDetail) {
            const extraData = onBeforeSave?.() || {}
            saveScrollState(extraData)
        } else if (!detailRouteName) {
            // 如果没有指定详情页，则总是保存（用于其他场景）
            const extraData = onBeforeSave?.() || {}
            saveScrollState(extraData)
        } else {
            // 跳转到其他页面，清除状态
            clearScrollState()
        }

        next()
    })

    // 初始化检查是否需要恢复
    const checkAndPrepareRestore = () => {
        const state = loadScrollState()
        if (state) {
            savedState.value = state
            shouldRestore.value = true
            return true
        }
        return false
    }

    return {
        saveScrollState,
        loadScrollState,
        clearScrollState,
        restoreScrollPosition,
        checkAndPrepareRestore,
        shouldRestore,
        savedState
    }
}