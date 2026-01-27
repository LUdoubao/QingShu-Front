/**
 * 时间处理工具函数库
 */

/**
 * 格式化日期时间
 * @param {Date|string|number} date - 日期时间
 * @param {string} format - 格式字符串，如 'YYYY-MM-DD HH:mm:ss'
 * @returns {string} 格式化后的日期时间字符串
 */
export const formatDate = (date, format = 'YYYY-MM-DD HH:mm:ss') => {
  if (!date) return ''
  
  const d = new Date(date)
  
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  const seconds = String(d.getSeconds()).padStart(2, '0')
  
  return format
    .replace(/YYYY/g, year)
    .replace(/MM/g, month)
    .replace(/DD/g, day)
    .replace(/HH/g, hours)
    .replace(/mm/g, minutes)
    .replace(/ss/g, seconds)
}

/**
 * 格式化相对时间（如：刚刚、1分钟前）
 * @param {Date|string|number} date - 日期时间
 * @returns {string} 相对时间字符串
 */
export const formatRelativeTime = (date) => {
  if (!date) return ''
  
  const now = new Date()
  const past = new Date(date)
  const diffMs = now - past
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)
  const diffWeek = Math.floor(diffDay / 7)
  const diffMonth = Math.floor(diffDay / 30)
  const diffYear = Math.floor(diffDay / 365)

  if (diffSec < 60) {
    return '刚刚'
  } else if (diffMin < 60) {
    return `${diffMin}分钟前`
  } else if (diffHour < 24) {
    return `${diffHour}小时前`
  } else if (diffDay < 7) {
    return `${diffDay}天前`
  } else if (diffWeek < 4) {
    return `${diffWeek}周前`
  } else if (diffMonth < 12) {
    return `${diffMonth}个月前`
  } else {
    return `${diffYear}年前`
  }
}

/**
 * 计算两个日期之间的差异
 * @param {Date|string|number} startDate - 开始日期
 * @param {Date|string|number} endDate - 结束日期
 * @param {string} unit - 单位：'second', 'minute', 'hour', 'day', 'week', 'month', 'year'
 * @returns {number} 差异值
 */
export const calculateDateDiff = (startDate, endDate, unit = 'day') => {
  const start = new Date(startDate)
  const end = new Date(endDate)
  
  const diffMs = end - start
  
  switch (unit) {
    case 'second':
      return Math.floor(diffMs / 1000)
    case 'minute':
      return Math.floor(diffMs / (1000 * 60))
    case 'hour':
      return Math.floor(diffMs / (1000 * 60 * 60))
    case 'day':
      return Math.floor(diffMs / (1000 * 60 * 60 * 24))
    case 'week':
      return Math.floor(diffMs / (1000 * 60 * 60 * 24 * 7))
    case 'month':
      // 粗略计算，按30天一个月
      return Math.floor(diffMs / (1000 * 60 * 60 * 24 * 30))
    case 'year':
      // 粗略计算，按365天一年
      return Math.floor(diffMs / (1000 * 60 * 60 * 24 * 365))
    default:
      return diffMs
  }
}

/**
 * 添加时间单位到日期
 * @param {Date} date - 基准日期
 * @param {number} amount - 要添加的数量
 * @param {string} unit - 单位：'second', 'minute', 'hour', 'day', 'week', 'month', 'year'
 * @returns {Date} 新的日期
 */
export const addTimeToDate = (date, amount, unit) => {
  const d = new Date(date)
  
  switch (unit) {
    case 'second':
      d.setSeconds(d.getSeconds() + amount)
      break
    case 'minute':
      d.setMinutes(d.getMinutes() + amount)
      break
    case 'hour':
      d.setHours(d.getHours() + amount)
      break
    case 'day':
      d.setDate(d.getDate() + amount)
      break
    case 'week':
      d.setDate(d.getDate() + amount * 7)
      break
    case 'month':
      d.setMonth(d.getMonth() + amount)
      break
    case 'year':
      d.setFullYear(d.getFullYear() + amount)
      break
    default:
      break
  }
  
  return d
}

/**
 * 获取日期的开始时间（当天00:00:00）
 * @param {Date|string|number} date - 日期
 * @returns {Date} 当天开始时间
 */
export const getDayStart = (date) => {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

/**
 * 获取日期的结束时间（当天23:59:59）
 * @param {Date|string|number} date - 日期
 * @returns {Date} 当天结束时间
 */
export const getDayEnd = (date) => {
  const d = new Date(date)
  d.setHours(23, 59, 59, 999)
  return d
}

/**
 * 获取月份的第一天
 * @param {Date|string|number} date - 日期
 * @returns {Date} 月份第一天
 */
export const getMonthStart = (date) => {
  const d = new Date(date)
  d.setDate(1)
  d.setHours(0, 0, 0, 0)
  return d
}

/**
 * 获取月份的最后一天
 * @param {Date|string|number} date - 日期
 * @returns {Date} 月份最后一天
 */
export const getMonthEnd = (date) => {
  const d = new Date(date)
  d.setMonth(d.getMonth() + 1)
  d.setDate(0)
  d.setHours(23, 59, 59, 999)
  return d
}

/**
 * 获取年份的第一天
 * @param {Date|string|number} date - 日期
 * @returns {Date} 年份第一天
 */
export const getYearStart = (date) => {
  const d = new Date(date)
  d.setMonth(0)
  d.setDate(1)
  d.setHours(0, 0, 0, 0)
  return d
}

/**
 * 获取年份的最后一天
 * @param {Date|string|number} date - 日期
 * @returns {Date} 年份最后一天
 */
export const getYearEnd = (date) => {
  const d = new Date(date)
  d.setFullYear(d.getFullYear() + 1)
  d.setMonth(0)
  d.setDate(0)
  d.setHours(23, 59, 59, 999)
  return d
}

/**
 * 判断是否为闰年
 * @param {number} year - 年份
 * @returns {boolean} 是否为闰年
 */
export const isLeapYear = (year) => {
  return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0)
}

/**
 * 获取指定年月的天数
 * @param {number} year - 年份
 * @param {number} month - 月份（0-11）
 * @returns {number} 天数
 */
export const getDaysInMonth = (year, month) => {
  return new Date(year, month + 1, 0).getDate()
}

/**
 * 格式化持续时间（如：1小时23分钟）
 * @param {number} milliseconds - 毫秒数
 * @returns {string} 格式化后的持续时间
 */
export const formatDuration = (milliseconds) => {
  if (milliseconds < 0) return '0秒'
  
  const totalSeconds = Math.floor(milliseconds / 1000)
  const seconds = totalSeconds % 60
  const totalMinutes = Math.floor(totalSeconds / 60)
  const minutes = totalMinutes % 60
  const totalHours = Math.floor(totalMinutes / 60)
  const hours = totalHours % 24
  const days = Math.floor(totalHours / 24)
  
  const parts = []
  if (days > 0) parts.push(`${days}天`)
  if (hours > 0) parts.push(`${hours}小时`)
  if (minutes > 0) parts.push(`${minutes}分钟`)
  if (seconds > 0 || parts.length === 0) parts.push(`${seconds}秒`)
  
  return parts.join('')
}

/**
 * 解析ISO 8601格式的时间字符串
 * @param {string} isoString - ISO 8601格式字符串
 * @returns {Date} 解析后的日期对象
 */
export const parseISO = (isoString) => {
  if (!isoString) return null
  return new Date(isoString)
}

/**
 * 将时间戳转换为Date对象
 * @param {number} timestamp - 时间戳（秒或毫秒）
 * @returns {Date} 日期对象
 */
export const timestampToDate = (timestamp) => {
  // 判断是否为秒级时间戳（10位）还是毫秒级时间戳（13位）
  const ts = timestamp.toString().length === 10 ? timestamp * 1000 : timestamp
  return new Date(ts)
}

/**
 * 获取指定日期是星期几
 * @param {Date|string|number} date - 日期
 * @returns {number} 星期几（0-6，0表示星期日）
 */
export const getDayOfWeek = (date) => {
  const d = new Date(date)
  return d.getDay()
}

/**
 * 获取指定日期是当年的第几天
 * @param {Date|string|number} date - 日期
 * @returns {number} 当年第几天
 */
export const getDayOfYear = (date) => {
  const d = new Date(date)
  const start = new Date(d.getFullYear(), 0, 0)
  const diff = d - start
  const oneDay = 1000 * 60 * 60 * 24
  return Math.floor(diff / oneDay)
}

/**
 * 获取指定日期是当月的第几周
 * @param {Date|string|number} date - 日期
 * @returns {number} 当月第几周
 */
export const getWeekOfMonth = (date) => {
  const d = new Date(date)
  const firstDayOfMonth = new Date(d.getFullYear(), d.getMonth(), 1)
  const firstDayOfWeek = firstDayOfMonth.getDay()
  
  const dayOfMonth = d.getDate()
  const weekNumber = Math.ceil((dayOfMonth + firstDayOfWeek) / 7)
  
  return weekNumber
}

/**
 * 比较两个日期的大小
 * @param {Date|string|number} date1 - 第一个日期
 * @param {Date|string|number} date2 - 第二个日期
 * @returns {number} 比较结果（-1: date1 < date2, 0: date1 === date2, 1: date1 > date2）
 */
export const compareDates = (date1, date2) => {
  const d1 = new Date(date1)
  const d2 = new Date(date2)
  
  if (d1 < d2) return -1
  if (d1 > d2) return 1
  return 0
}

/**
 * 检查日期是否在指定范围内
 * @param {Date|string|number} date - 要检查的日期
 * @param {Date|string|number} startDate - 开始日期
 * @param {Date|string|number} endDate - 结束日期
 * @returns {boolean} 是否在范围内
 */
export const isDateInRange = (date, startDate, endDate) => {
  const d = new Date(date)
  const start = new Date(startDate)
  const end = new Date(endDate)
  
  return d >= start && d <= end
}

/**
 * 获取时区偏移量
 * @param {Date} date - 日期
 * @returns {number} 时区偏移量（分钟）
 */
export const getTimezoneOffset = (date = new Date()) => {
  return date.getTimezoneOffset()
}

/**
 * 转换时区
 * @param {Date} date - 原始日期
 * @param {number} timezoneOffset - 目标时区偏移量（分钟）
 * @returns {Date} 转换后的日期
 */
export const convertTimezone = (date, timezoneOffset) => {
  const utc = date.getTime() + (date.getTimezoneOffset() * 60000)
  return new Date(utc + (timezoneOffset * 60000))
}

/**
 * 获取季度
 * @param {Date|string|number} date - 日期
 * @returns {number} 季度（1-4）
 */
export const getQuarter = (date) => {
  const month = new Date(date).getMonth()
  return Math.floor(month / 3) + 1
}

/**
 * 获取季度开始日期
 * @param {Date|string|number} date - 日期
 * @returns {Date} 季度开始日期
 */
export const getQuarterStart = (date) => {
  const d = new Date(date)
  const quarter = getQuarter(d)
  const startMonth = (quarter - 1) * 3
  
  d.setMonth(startMonth)
  d.setDate(1)
  d.setHours(0, 0, 0, 0)
  
  return d
}

/**
 * 获取季度结束日期
 * @param {Date|string|number} date - 日期
 * @returns {Date} 季度结束日期
 */
export const getQuarterEnd = (date) => {
  const d = new Date(date)
  const quarter = getQuarter(d)
  const endMonth = quarter * 3
  
  d.setMonth(endMonth)
  d.setDate(0) // 设置为0表示上个月的最后一天
  d.setHours(23, 59, 59, 999)
  
  return d
}