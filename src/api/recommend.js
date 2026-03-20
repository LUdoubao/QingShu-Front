import request from '@/api'

/**
 * 获取推荐列表
 * @param {Object} params - 查询参数
 * @param {number} [params.userId] - 用户 ID（可选）
 * @param {string} [params.userIdentity] - 用户身份标识（可选）
 * @param {number} [params.page] - 页码（默认 1）
 * @param {number} [params.pageSize] - 每页条数（默认 20）
 * @returns {Promise} - 接口响应 Promise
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
