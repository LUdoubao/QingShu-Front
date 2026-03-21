import request from '@/api'

/**
 * 获取推荐 Feed 流（游标分页）
 * @param {Object} params - 查询参数
 * @param {number} [params.userId] - 用户 ID（可选）
 * @param {string} [params.userIdentity] - 用户身份标识（可选）
 * @param {string} [params.scene] - 推荐场景（可选，默认 'home'）
 * @param {string|number} [params.cursor] - 游标（可选，默认 null 表示第一页）
 * @param {number} [params.size] - 每页条数（默认 20）
 * @returns {Promise} - 接口响应 Promise
 */
export const getRecommendFeed = (params) => {
    return request.get('/recommend/feed', {
        params: {
            userId: params.userId || undefined,
            userIdentity: params.userIdentity || undefined,
            scene: params.scene || 'home',
            cursor: params.cursor ?? null,
            size: params.size || 20
        }
    })
}

/**
 * 获取推荐列表（旧版，保留兼容）
 * @deprecated 已废弃，请使用 getRecommendFeed
 */
export const getRecommendHome = (params) => {
    return request.get('/recommend/home', {
        params: {
            userId: params.userId || undefined,
            userIdentity: params.userIdentity || undefined,
            page: params.page || 1,
            pageSize: params.pageSize || 20
        }
    })
}
