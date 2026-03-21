/**
 * Feed 流缓存管理 Composable
 * 用于管理推荐列表的本地缓存，支持页面切换时保持状态
 */

const CACHE_KEY = 'recommend_feed_cache'
const CACHE_EXPIRY = 5 * 60 * 1000 // 缓存有效期 5 分钟

/**
 * 保存 Feed 流缓存到 sessionStorage
 * @param {Object} feedData - Feed 数据对象
 * @param {Array} feedData.items - 推荐列表数据
 * @param {string|number|null} feedData.nextCursor - 下一页游标
 * @param {boolean} feedData.hasMore - 是否还有更多数据
 * @param {string} feedData.sessionId - 会话 ID
 * @param {number} feedData.size - 每页条数
 * @param {string} feedData.scene - 推荐场景
 * @param {number} feedData.timestamp - 缓存时间戳
 * @param {number} feedData.scrollTop - 滚动位置
 */
export const saveFeedCache = (feedData) => {
    try {
        const cacheData = {
            items: feedData.items || [],
            nextCursor: feedData.nextCursor ?? null,
            hasMore: feedData.hasMore ?? true,
            sessionId: feedData.sessionId || '',
            size: feedData.size || 20,
            scene: feedData.scene || 'home',
            timestamp: Date.now(),
            scrollTop: feedData.scrollTop || 0
        }
        sessionStorage.setItem(CACHE_KEY, JSON.stringify(cacheData))
        console.log('Feed 缓存已保存，列表数量:', cacheData.items.length)
    } catch (error) {
        console.error('保存 Feed 缓存失败:', error)
    }
}

/**
 * 从 sessionStorage 加载 Feed 流缓存
 * @returns {Object|null} 缓存数据对象，如果缓存不存在或已过期则返回 null
 */
export const loadFeedCache = () => {
    try {
        const cached = sessionStorage.getItem(CACHE_KEY)
        if (!cached) {
            console.log('无 Feed 缓存')
            return null
        }

        const cacheData = JSON.parse(cached)
        const now = Date.now()

        // 检查缓存是否过期
        if (now - cacheData.timestamp > CACHE_EXPIRY) {
            console.log('Feed 缓存已过期')
            clearFeedCache()
            return null
        }

        console.log('Feed 缓存已恢复，列表数量:', cacheData.items.length)
        return cacheData
    } catch (error) {
        console.error('加载 Feed 缓存失败:', error)
        clearFeedCache()
        return null
    }
}

/**
 * 清除 Feed 流缓存
 */
export const clearFeedCache = () => {
    try {
        sessionStorage.removeItem(CACHE_KEY)
        console.log('Feed 缓存已清除')
    } catch (error) {
        console.error('清除 Feed 缓存失败:', error)
    }
}

/**
 * 检查缓存是否有效（不返回数据，只判断状态）
 * @returns {boolean} 缓存是否有效
 */
export const isCacheValid = () => {
    try {
        const cached = sessionStorage.getItem(CACHE_KEY)
        if (!cached) return false

        const cacheData = JSON.parse(cached)
        const now = Date.now()
        return now - cacheData.timestamp <= CACHE_EXPIRY
    } catch (error) {
        return false
    }
}
