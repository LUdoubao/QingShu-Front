import request from '@/api'
import router from '@/router'

/**
 * 返回首页
 */
export const goHome = () => {
    return router.push('/quotes').catch(err => {
        console.error('导航失败:', err)
    })
}
/**
 * 查询引用数据列表
 * @param {Object} params - 查询参数（对应QueryDataPageDto）
 * @param {number} params.page - 页码（默认1）
 * @param {number} params.size - 每页条数（默认5）
 * @param {number} [params.original] - 是否原创（0/1，可选）
 * @param {string} [params.quoteKeyword] - 搜索关键词（可选）
 * @param {number} [params.status] - 状态（可选，默认全部）
 * @returns {Promise} - 接口响应Promise
 */
export const queryQuoteData = (params) => {
    return request.post('/quote/queryQuoteData', {
        page: params.page || 1,
        size: params.size || 5,
        original: params.original,
        quoteKeyword: params.quoteKeyword || null,
        status: params.status
    });
};

// 新增：状态统计查询接口
export const queryStatusCount = () => {
    return request.get('/quote/queryStatusCount');
};
/**
 * 获取内容数据概览
 */
export const getContentOverview = (id) => {
    return request.get('/quote/queryContentOverview', {
        params: {
            id: id
        }
    });
};

/**
 * 获取内容趋势数据
 * @param {number} days - 最近天数
 * @param {Array} metrics - 指标列表
 * @param id
 */
export const getContentTrend = (days, metrics, id) => {
    return request.get('/quote/queryContentTrend', {
        params: {
            id: id,
            days,
            metrics: metrics.join(',')
        }
    });
};

/**
 * 删除引用数据
 * @param {Array<number>} quoteIds - 引用数据ID列表
 * @returns {Promise} - 接口响应Promise
 */
export const deleteQuote = (quoteIds) => {
    return request.post('/quote/delete', quoteIds);
};

/**
 * 下架或上架引用数据
 * @param {number} quoteId - 引用数据ID
 * @param {number} status - 状态（5-下架，1-上架）
 * @returns {Promise} - 接口响应Promise
 */
export const offOrOnShelf = (quoteId, status) => {
    return request.post('/quote/offOrOnShelf', null, {
        params: {
            quoteId,
            status
        }
    });
};

// 获取引文分页列表
export const getQuotePage = (params) => {
    return request.post('/quote/page', params)
}

// 获取分类列表
export const getCategoryList = (searchText = '') => {
    return request.get('/category/list', {
        params: { categoryName: searchText || undefined }
    })
}

// 获取标签列表
export const getTagList = (searchText = '') => {
    return request.post('/tag/list', { tagName: searchText || undefined })
}

// 切换点赞状态
export const toggleLike = (data) => {
    return request.post('/like/toggle', data)
}

// 获取点赞状态
export const getLikeStatus = (data) => {
    return request.post('/like/status', data)
}

// 批量获取收藏数量
export const getFavoriteCount = (quoteIds) => {
    return request.post('/favorite/quote/count', quoteIds)
}