/**
 * 存储聊天窗口位置到本地存储
 * @param {Object} position - 位置对象，包含bottom和right属性
 */
export const savePosition = (position) => {
  try {
    localStorage.setItem('assistantPosition', JSON.stringify(position));
  } catch (error) {
    console.error('保存位置失败:', error);
    // 可以在这里处理存储失败的情况，如使用cookie等备选方案
  }
};

/**
 * 从本地存储获取聊天窗口位置
 * @returns {Object|null} - 位置对象，包含bottom和right属性，获取失败返回null
 */
export const getPosition = () => {
  try {
    const positionStr = localStorage.getItem('assistantPosition');
    if (positionStr) {
      const position = JSON.parse(positionStr);
      // 验证位置数据的有效性
      if (position && typeof position.bottom === 'number' && typeof position.right === 'number') {
        return position;
      }
    }
  } catch (error) {
    console.error('获取位置失败:', error);
  }
  return null;
};

/**
 * 清除本地存储中的聊天窗口位置
 */
export const clearPosition = () => {
  try {
    localStorage.removeItem('assistantPosition');
  } catch (error) {
    console.error('清除位置失败:', error);
  }
};
