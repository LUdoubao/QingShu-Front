import request from './index'

/**
 * 获取用户对话列表
 * @param {string|number} userId - 用户ID
 * @param {number} pageNum - 页码
 * @param {number} pageSize - 每页大小
 * @returns {Promise} - 包含对话列表的Promise
 */
export const getDialogs = (userId, pageNum = 1, pageSize = 20) => {
  return request.get(`/dialog/ai/history`, {
    params: {
      userId,
      pageNum,
      pageSize
    }
  }).then(response => response.data);
};

/**
 * 获取对话消息
 * @param {string|number} dialogId - 对话ID
 * @returns {Promise} - 包含消息列表的Promise
 */
export const getMessages = (dialogId) => {
  return request.get(`/dialog/ai/${dialogId}`)
    .then(response => response.data);
};

/**
 * 发送消息
 * @param {Object} message - 消息对象
 * @returns {Promise} - 包含AI回复的Promise
 */
export function sendMessage(message) {
  return request({
    url: '/dialog/ai/message',
    method: 'post',
    data: message
  });
}

/**
 * 管理员发送回复
 * @param {Object} reply - 回复对象
 * @returns {Promise} - 包含回复结果的Promise
 */
export const sendAdminReply = (reply) => {
  return request.post(`/admin/ai/dialog/reply`, reply)
    .then(response => response.data);
};

/**
 * 更新对话状态
 * @param {string|number} dialogId - 对话ID
 * @param {number} status - 状态码
 * @returns {Promise} - 包含更新结果的Promise
 */
export const updateDialogStatus = (dialogId, status) => {
  return request.put(`/admin/ai/dialog/${dialogId}/status`, null, {
    params: {
      status
    }
  }).then(response => response.data);
};

/**
 * 获取管理员对话列表
 * @param {Object} query - 查询参数
 * @param {number} pageNum - 页码
 * @param {number} pageSize - 每页大小
 * @returns {Promise} - 包含对话列表的Promise
 */
export const getAdminDialogs = (query = {}, pageNum = 1, pageSize = 20) => {
  return request.get(`/admin/ai/dialog/list`, {
    params: {
      ...query,
      pageNum,
      pageSize
    }
  }).then(response => response.data);
};
    