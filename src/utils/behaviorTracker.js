import axios from '@/api'

/**
 * 用户行为类型枚举
 */
export const ActionType = {
  VIEW: 'view',       // 浏览
  LIKE: 'like',       // 点赞
  FAVORITE: 'favorite', // 收藏
  COMMENT: 'comment',   // 评论
  SHARE: 'share'        // 分享
}

/**
 * 常见场景枚举
 */
export const Scene = {
  HOME: 'home',           // 首页
  DETAIL: 'detail',       // 详情页
  RECOMMEND: 'recommend', // 推荐页
  HOT: 'hot',            // 热门页
  TOPIC: 'topic',        // 话题页
  SEARCH: 'search',      // 搜索页
  PERSONAL: 'personal',  // 个人主页
  MESSAGE: 'message'     // 消息页
}

/**
 * 获取用户身份标识
 * @returns {string} 用户身份标识
 */
function getUserIdentity() {
  // 尝试从 localStorage 获取用户信息
  const userStr = localStorage.getItem('user')
  if (userStr) {
    try {
      const user = JSON.parse(userStr)
      if (user && user.id) {
        return `user_${user.id}`
      }
    } catch (e) {
      console.warn('解析用户信息失败:', e)
    }
  }

  // 如果 Vuex store 中有用户信息
  try {
    const store = require('@/store').default
    if (store && store.state && store.state.user && store.state.user.id) {
      return `user_${store.state.user.id}`
    }
  } catch (e) {
    console.warn('获取 store 用户信息失败:', e)
  }

  // 未登录用户使用设备 ID
  let deviceId = localStorage.getItem('deviceId')
  if (!deviceId) {
    deviceId = `device_${generateUUID()}`
    localStorage.setItem('deviceId', deviceId)
  }
  return deviceId
}

/**
 * 生成 UUID
 * @returns {string} UUID 字符串
 */
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

/**
 * 记录用户行为
 * @param {Object} options - 行为选项
 * @param {number} [options.userId] - 用户 ID（可选，默认从 store 或 localStorage 获取）
 * @param {string} [options.userIdentity] - 用户身份标识（可选，默认自动生成）
 * @param {number} options.contentId - 内容 ID
 * @param {string} options.scene - 场景标识
 * @param {string} options.actionType - 行为类型
 * @param {number} [options.actionValue=1] - 行为数值
 * @param {number} [options.duration=0] - 停留时长（秒）
 * @param {Object} [options.extra] - 额外信息
 * @returns {Promise}
 */
export async function recordBehavior({
  userId,
  userIdentity,
  contentId,
  scene,
  actionType,
  actionValue = 1,
  duration = 0,
  extra
}) {
  try {
    const params = {
      userId: userId || (localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).id : undefined),
      userIdentity: userIdentity || getUserIdentity(),
      contentId,
      scene,
      actionType,
      actionValue,
      duration,
      ipAddress: '', // 后端会自动获取
      userAgent: navigator.userAgent,
      extra: extra || {},
      createdTime: new Date().toISOString()
    }

    // 过滤掉 undefined 的字段
    Object.keys(params).forEach(key => {
      if (params[key] === undefined) {
        delete params[key]
      }
    })

    const response = await axios.post('/behavior/record', params)
    
    if (response.data && response.data.code !== 200) {
      console.warn('[Behavior] 记录行为失败:', response.data.message)
    }
    
    return response.data
  } catch (error) {
    // 静默失败，不影响主流程
    console.debug('[Behavior] 记录行为异常:', error.message)
    return null
  }
}

/**
 * 记录浏览行为（快捷方法）
 * @param {number} contentId - 内容 ID
 * @param {string} scene - 场景标识
 * @param {number} [duration=0] - 停留时长（秒）
 * @param {Object} [extra] - 额外信息
 * @returns {Promise}
 */
export function recordView(contentId, scene, duration = 0, extra = {}) {
  return recordBehavior({
    contentId,
    scene,
    actionType: ActionType.VIEW,
    duration,
    extra
  })
}

/**
 * 记录点赞行为（快捷方法）
 * @param {number} contentId - 内容 ID
 * @param {string} scene - 场景标识
 * @param {Object} [extra] - 额外信息
 * @returns {Promise}
 */
export function recordLike(contentId, scene, extra = {}) {
  return recordBehavior({
    contentId,
    scene,
    actionType: ActionType.LIKE,
    extra
  })
}

/**
 * 记录收藏行为（快捷方法）
 * @param {number} contentId - 内容 ID
 * @param {string} scene - 场景标识
 * @param {Object} [extra] - 额外信息
 * @returns {Promise}
 */
export function recordFavorite(contentId, scene, extra = {}) {
  return recordBehavior({
    contentId,
    scene,
    actionType: ActionType.FAVORITE,
    extra
  })
}

/**
 * 记录评论行为（快捷方法）
 * @param {number} contentId - 内容 ID
 * @param {string} scene - 场景标识
 * @param {Object} [extra] - 额外信息（可包含评论内容等）
 * @returns {Promise}
 */
export function recordComment(contentId, scene, extra = {}) {
  return recordBehavior({
    contentId,
    scene,
    actionType: ActionType.COMMENT,
    extra
  })
}

/**
 * 记录分享行为（快捷方法）
 * @param {number} contentId - 内容 ID
 * @param {string} scene - 场景标识
 * @param {Object} [extra] - 额外信息（可包含分享渠道等）
 * @returns {Promise}
 */
export function recordShare(contentId, scene, extra = {}) {
  return recordBehavior({
    contentId,
    scene,
    actionType: ActionType.SHARE,
    extra
  })
}

/**
 * 批量记录行为（适用于列表页批量曝光）
 * @param {Array} items - 项目数组
 * @param {string} scene - 场景标识
 * @param {string} actionType - 行为类型
 * @returns {Promise<Array>}
 */
export async function batchRecordBehavior(items, scene, actionType) {
  const promises = items.map((item, index) => {
    // 为每个项目添加微小的时间差，避免并发问题
    return new Promise(resolve => {
      setTimeout(() => {
        recordBehavior({
          contentId: item.id || item.contentId,
          scene,
          actionType,
          extra: {
            index, // 记录在列表中的位置
            ...item.extra
          }
        }).then(resolve)
      }, index * 50)
    })
  })
  
  return Promise.all(promises)
}

/**
 * 页面浏览自动埋点
 * @param {string} scene - 场景标识
 * @param {Function} getContentIds - 获取当前页面内容 ID 列表的函数
 * @param {number} [minDuration=3] - 最小有效浏览时长（秒）
 */
export function autoTrackPageView(scene, getContentIds, minDuration = 3) {
  let startTime = Date.now()
  let tracked = false
  
  // 监听页面离开
  const handleBeforeUnload = () => {
    if (tracked) return
    
    const duration = Math.floor((Date.now() - startTime) / 1000)
    if (duration >= minDuration) {
      const contentIds = getContentIds()
      if (contentIds && contentIds.length > 0) {
        // 只记录第一个内容的浏览时长
        recordView(contentIds[0], scene, duration)
        tracked = true
      }
    }
  }
  
  window.addEventListener('beforeunload', handleBeforeUnload)
  
  // 返回清理函数
  return () => {
    window.removeEventListener('beforeunload', handleBeforeUnload)
  }
}

export default {
  ActionType,
  Scene,
  recordBehavior,
  recordView,
  recordLike,
  recordFavorite,
  recordComment,
  recordShare,
  batchRecordBehavior,
  autoTrackPageView
}
