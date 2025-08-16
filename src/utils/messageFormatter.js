/**
 * 格式化消息对象
 * @param {string} content - 消息内容
 * @param {number} senderType - 发送者类型：0-用户，1-AI，2-管理员
 * @returns {Object} - 格式化后的消息对象
 */
export const formatMessage = (content, senderType) => {
  return {
    id: Date.now() + Math.floor(Math.random() * 1000), // 生成唯一ID
    content: content,
    senderType: senderType,
    sendTime: new Date().toISOString()
  };
};

/**
 * 格式化对话列表项
 * @param {Object} dialog - 原始对话数据
 * @returns {Object} - 格式化后的对话项
 */
export const formatDialogItem = (dialog) => {
  return {
    dialogId: dialog.id,
    userId: dialog.userId,
    lastMessage: getLastMessage(dialog),
    lastTime: dialog.updateTime || dialog.createTime,
    status: dialog.status
  };
};

/**
 * 从对话数据中提取最后一条消息
 * @param {Object} dialog - 对话数据
 * @returns {string} - 最后一条消息内容
 */
const getLastMessage = (dialog) => {
  // 实际应用中可能需要根据对话数据结构调整
  if (dialog.lastMessage) {
    return dialog.lastMessage;
  }
  
  // 默认文本
  return '新对话';
};

/**
 * 格式化时间显示
 * @param {string} timestamp - ISO格式的时间字符串
 * @param {boolean} full - 是否显示完整时间
 * @returns {string} - 格式化后的时间字符串
 */
export const formatTimeDisplay = (timestamp, full = false) => {
  const date = new Date(timestamp);
  const now = new Date();
  
  // 今天的消息
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  
  // 今年的消息
  if (date.getFullYear() === now.getFullYear()) {
    return `${date.getMonth() + 1}月${date.getDate()}日 ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  }
  
  // 其他年份
  return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')} ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
};
