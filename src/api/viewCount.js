import request from '@/api'
/**
 * 记录浏览量
 * @param {Object} params - 浏览参数
 * @returns {Promise}
 */
export function recordView(params) {
  return request({
    url: '/views/record',
    method: 'post',
    data: params
  });
}

/**
 * 获取内容的浏览量
 * @param {Number} contentId - 内容ID
 * @returns {Promise}
 */
export function getViewCount(contentId) {
  return request({
    url: `/views/count/${contentId}`,
    method: 'get'
  });
}

/**
 * 批量获取内容的浏览量
 * @param {Array} contentIds - 内容ID列表
 * @returns {Promise}
 */
export function batchGetViewCounts(contentIds) {
  return request({
    url: '/views/count/batch',
    method: 'post',
    data: contentIds
  });
}

/**
 * 获取内容的浏览趋势
 * @param {Number} contentId - 内容ID
 * @param {Number} days - 天数
 * @returns {Promise}
 */
export function getViewTrend(contentId, days = 7) {
  return request({
    url: `/views/trend/${contentId}`,
    method: 'get',
    params: { days }
  });
}