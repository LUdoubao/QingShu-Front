/**
 * 通用工具函数库
 */

/**
 * 防抖函数 - 在指定时间内只执行最后一次调用
 * @param {Function} func - 要防抖的函数
 * @param {number} delay - 延迟时间（毫秒）
 * @returns {Function} 防抖后的函数
 */
export const debounce = (func, delay = 300) => {
  let timer = null
  return (...args) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      func.apply(this, args)
      timer = null
    }, delay)
  }
}

/**
 * 节流函数 - 在指定时间间隔内只执行一次
 * @param {Function} func - 要节流的函数
 * @param {number} interval - 间隔时间（毫秒）
 * @returns {Function} 节流后的函数
 */
export const throttle = (func, interval = 3000) => {
  let lastTime = 0
  return (...args) => {
    const now = Date.now()
    if (now - lastTime >= interval) {
      lastTime = now
      func.apply(this, args)
    }
  }
}

/**
 * 判断内容是否为诗句格式
 * @param {string} content - 待检测的内容
 * @returns {boolean} 是否为诗句
 */
export const isPoetry = (content) => {
  if (!content) return false
  // 分割换行符，过滤空行
  const lines = content.split('\n').filter(line => line.trim())
  // 判定条件：
  // 1. 行数≥2 且 单行字符数≤20（符合诗句特征）
  // 2. 存在明显的分行（排除普通长文本的偶然换行）
  return lines.length >= 2 && lines.every(line => line.trim().length <= 20)
}

/**
 * 格式化数字显示（如：10000 -> 1万）
 * @param {number} num - 待格式化的数字
 * @returns {string} 格式化后的字符串
 */
export const formatNumber = (num) => {
  if (typeof num !== 'number' || isNaN(num)) {
    return num?.toString() || '0'
  }
  
  if (num >= 10000) {
    return `${(num / 10000).toFixed(1)}万`
  }
  return num.toString()
}

/**
 * 判断是否为移动端设备
 * @returns {boolean} 是否为移动端
 */
export const isMobileDevice = () => {
  return window.innerWidth < 768
}

/**
 * 检测屏幕尺寸是否为移动端
 * @returns {boolean} 是否为移动端
 */
export const checkScreenSize = () => {
  return window.innerWidth < 768
}

/**
 * 滚动到页面顶部
 * @param {number} behavior - 滚动行为 ('auto'|'smooth')
 */
export const scrollToTop = (behavior = 'smooth') => {
  window.scrollTo({
    top: 0,
    behavior
  })
}

/**
 * 获取滚动位置
 * @returns {number} 当前滚动位置
 */
export const getScrollPosition = () => {
  return window.scrollY || document.documentElement.scrollTop
}

/**
 * 获取窗口高度
 * @returns {number} 窗口高度
 */
export const getWindowHeight = () => {
  return window.innerHeight || document.documentElement.clientHeight
}

/**
 * 获取文档高度
 * @returns {number} 文档高度
 */
export const getDocumentHeight = () => {
  return Math.max(
    document.body.scrollHeight,
    document.body.offsetHeight,
    document.documentElement.clientHeight,
    document.documentElement.scrollHeight,
    document.documentElement.offsetHeight
  )
}

/**
 * 判断是否滚动到底部
 * @param {number} threshold - 距离底部的阈值，默认200px
 * @returns {boolean} 是否滚动到底部
 */
export const isScrolledToBottom = (threshold = 200) => {
  const scrollTop = getScrollPosition()
  const windowHeight = getWindowHeight()
  const documentHeight = getDocumentHeight()
  const distanceToBottom = documentHeight - (scrollTop + windowHeight)
  return distanceToBottom <= threshold
}

/**
 * 获取当前时间戳
 * @returns {number} 当前时间戳
 */
export const getCurrentTimestamp = () => {
  return Date.now()
}

/**
 * 延迟执行函数
 * @param {number} ms - 延迟时间（毫秒）
 * @returns {Promise} Promise对象
 */
export const sleep = (ms) => {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * 检查两个时间段是否有重叠
 * @param {Date} start1 - 第一个时间段开始时间
 * @param {Date} end1 - 第一个时间段结束时间
 * @param {Date} start2 - 第二个时间段开始时间
 * @param {Date} end2 - 第二个时间段结束时间
 * @returns {boolean} 是否有重叠
 */
export const isTimeOverlap = (start1, end1, start2, end2) => {
  return start1 <= end2 && start2 <= end1
}

/**
 * 深度克隆对象
 * @param {*} obj - 要克隆的对象
 * @returns {*} 克隆后的对象
 */
export const deepClone = (obj) => {
  if (obj === null || typeof obj !== 'object') {
    return obj
  }
  
  if (obj instanceof Date) {
    return new Date(obj.getTime())
  }
  
  if (obj instanceof Array) {
    return obj.map(item => deepClone(item))
  }
  
  if (typeof obj === 'object') {
    const clonedObj = {}
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        clonedObj[key] = deepClone(obj[key])
      }
    }
    return clonedObj
  }
  
  return obj
}

/**
 * 生成唯一ID
 * @param {string} prefix - ID前缀
 * @returns {string} 唯一ID
 */
export const generateUniqueId = (prefix = '') => {
  return `${prefix}${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 9)}`
}

/**
 * 从数组中随机选取元素
 * @param {Array} array - 源数组
 * @param {number} count - 选取的数量
 * @returns {Array} 随机选取的元素数组
 */
export const randomSelect = (array, count = 1) => {
  if (!Array.isArray(array) || array.length === 0) {
    return []
  }
  
  const shuffled = [...array].sort(() => 0.5 - Math.random())
  return shuffled.slice(0, count)
}

/**
 * 数组去重
 * @param {Array} array - 源数组
 * @returns {Array} 去重后的数组
 */
export const uniqueArray = (array) => {
  if (!Array.isArray(array)) {
    return []
  }
  return [...new Set(array)]
}

/**
 * 验证邮箱格式
 * @param {string} email - 邮箱地址
 * @returns {boolean} 是否为有效邮箱
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * 验证手机号格式
 * @param {string} phone - 手机号
 * @returns {boolean} 是否为有效手机号
 */
export const isValidPhone = (phone) => {
  const phoneRegex = /^1[3-9]\d{9}$/
  return phoneRegex.test(phone)
}

/**
 * 格式化时间差（如：刚刚、1分钟前、2小时前）
 * @param {Date|string|number} date - 时间
 * @returns {string} 格式化后的时间差字符串
 */
export const formatTimeAgo = (date) => {
  const now = new Date()
  const past = new Date(date)
  const diffMs = now - past
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)

  if (diffSec < 60) {
    return '刚刚'
  } else if (diffMin < 60) {
    return `${diffMin}分钟前`
  } else if (diffHour < 24) {
    return `${diffHour}小时前`
  } else {
    return `${diffDay}天前`
  }
}

/**
 * 截取字符串并添加省略号
 * @param {string} str - 源字符串
 * @param {number} maxLength - 最大长度
 * @param {string} suffix - 省略号后缀
 * @returns {string} 截取后的字符串
 */
export const truncateString = (str, maxLength, suffix = '...') => {
  if (!str || str.length <= maxLength) {
    return str
  }
  return str.substring(0, maxLength) + suffix
}

/**
 * 将字符串首字母大写
 * @param {string} str - 源字符串
 * @returns {string} 首字母大写的字符串
 */
export const capitalizeFirstLetter = (str) => {
  if (!str) return str
  return str.charAt(0).toUpperCase() + str.slice(1)
}

/**
 * 检查对象是否为空
 * @param {Object} obj - 待检查的对象
 * @returns {boolean} 是否为空对象
 */
export const isEmptyObject = (obj) => {
  return obj && Object.keys(obj).length === 0 && obj.constructor === Object
}

/**
 * 检查对象是否包含某个属性
 * @param {Object} obj - 待检查的对象
 * @param {string} property - 属性名
 * @returns {boolean} 是否包含该属性
 */
export const hasProperty = (obj, property) => {
  return Object.prototype.hasOwnProperty.call(obj, property)
}

/**
 * 获取对象的值数组
 * @param {Object} obj - 源对象
 * @returns {Array} 值数组
 */
export const getObjectValues = (obj) => {
  return Object.values(obj)
}

/**
 * 获取对象的键数组
 * @param {Object} obj - 源对象
 * @returns {Array} 键数组
 */
export const getObjectKeys = (obj) => {
  return Object.keys(obj)
}

/**
 * 将对象转换为查询字符串
 * @param {Object} obj - 源对象
 * @returns {string} 查询字符串
 */
export const objectToQueryString = (obj) => {
  if (!obj) return ''
  
  const pairs = []
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const value = obj[key]
      if (value !== null && value !== undefined) {
        pairs.push(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
      }
    }
  }
  
  return pairs.length ? `?${pairs.join('&')}` : ''
}

/**
 * 解析查询字符串为对象
 * @param {string} queryString - 查询字符串
 * @returns {Object} 解析后的对象
 */
export const queryStringToObject = (queryString) => {
  if (!queryString) return {}
  
  const result = {}
  const pairs = queryString.replace(/^\?/, '').split('&')
  
  for (const pair of pairs) {
    const [key, value] = pair.split('=')
    if (key) {
      result[decodeURIComponent(key)] = decodeURIComponent(value || '')
    }
  }
  
  return result
}

/**
 * 检查是否支持WebP格式
 * @returns {Promise<boolean>} 是否支持WebP
 */
export const isWebPSupported = async () => {
  return new Promise(resolve => {
    const webP = new Image()
    webP.onload = webP.onerror = function () {
      resolve(webP.height === 2)
    }
    webP.src = 'data:image/webp;base64,UklGRjoAAABXRUJQVlA4IC4AAACyAgCdASoCAAIALmk0mk0iIiIiIgBoSygABc6WWgAA/veff/0PP8bA//LwYAAA'
  })
}

/**
 * 复制文本到剪贴板
 * @param {string} text - 要复制的文本
 * @returns {Promise<boolean>} 是否复制成功
 */
export const copyToClipboard = async (text) => {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch (err) {
      console.error('复制失败:', err)
      return false
    }
  } else {
    // 降级方案
    const textArea = document.createElement('textarea')
    textArea.value = text
    textArea.style.position = 'fixed'
    textArea.style.left = '-999999px'
    textArea.style.top = '-999999px'
    document.body.appendChild(textArea)
    textArea.focus()
    textArea.select()
    
    try {
      const success = document.execCommand('copy')
      textArea.remove()
      return success
    } catch (err) {
      console.error('复制失败:', err)
      textArea.remove()
      return false
    }
  }
}

/**
 * 获取URL参数
 * @param {string} name - 参数名
 * @param {string} url - URL地址
 * @returns {string|null} 参数值
 */
export const getUrlParameter = (name, url) => {
  if (!name) return null
  
  const href = url || window.location.href
  const reg = new RegExp(`[?&]${name}(=([^&#]*)|&|#|$)`)
  const results = reg.exec(href)
  
  if (!results || !results[2]) {
    return null
  }
  
  return decodeURIComponent(results[2].replace(/\+/g, ' '))
}