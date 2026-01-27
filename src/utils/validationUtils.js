/**
 * 表单验证工具函数库
 */

/**
 * 验证邮箱格式
 * @param {string} email - 邮箱地址
 * @returns {boolean} 是否为有效邮箱
 */
export const validateEmail = (email) => {
  if (!email) return false
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * 验证手机号格式
 * @param {string} phone - 手机号
 * @returns {boolean} 是否为有效手机号
 */
export const validatePhone = (phone) => {
  if (!phone) return false
  const phoneRegex = /^1[3-9]\d{9}$/
  return phoneRegex.test(phone)
}

/**
 * 验证密码强度
 * @param {string} password - 密码
 * @param {Object} options - 配置选项
 * @returns {Object} 验证结果，包含valid(boolean)和message(string)
 */
export const validatePassword = (password, options = {}) => {
  const {
    minLength = 6,
    maxLength = 20,
    requireLowercase = true,
    requireUppercase = true,
    requireNumbers = true,
    requireSpecialChars = false
  } = options

  if (!password) {
    return { valid: false, message: '密码不能为空' }
  }

  if (password.length < minLength) {
    return { valid: false, message: `密码长度至少${minLength}位` }
  }

  if (password.length > maxLength) {
    return { valid: false, message: `密码长度不能超过${maxLength}位` }
  }

  if (requireLowercase && !/[a-z]/.test(password)) {
    return { valid: false, message: '密码必须包含小写字母' }
  }

  if (requireUppercase && !/[A-Z]/.test(password)) {
    return { valid: false, message: '密码必须包含大写字母' }
  }

  if (requireNumbers && !/\d/.test(password)) {
    return { valid: false, message: '密码必须包含数字' }
  }

  if (requireSpecialChars && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    return { valid: false, message: '密码必须包含特殊字符' }
  }

  return { valid: true, message: '' }
}

/**
 * 验证用户名格式
 * @param {string} username - 用户名
 * @returns {boolean} 是否为有效用户名
 */
export const validateUsername = (username) => {
  if (!username) return false
  // 用户名允许字母、数字、下划线，长度3-20位
  const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/
  return usernameRegex.test(username)
}

/**
 * 验证身份证号码格式
 * @param {string} idCard - 身份证号码
 * @returns {boolean} 是否为有效身份证号码
 */
export const validateIdCard = (idCard) => {
  if (!idCard) return false
  const idCardRegex = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/
  return idCardRegex.test(idCard)
}

/**
 * 验证URL格式
 * @param {string} url - URL地址
 * @returns {boolean} 是否为有效URL
 */
export const validateUrl = (url) => {
  if (!url) return false
  try {
    new URL(url)
    return true
  } catch (e) {
    return false
  }
}

/**
 * 验证中文姓名
 * @param {string} name - 姓名
 * @returns {boolean} 是否为有效中文姓名
 */
export const validateChineseName = (name) => {
  if (!name) return false
  // 中文姓名，2-4个汉字
  const chineseNameRegex = /^[\u4e00-\u9fa5]{2,4}$/
  return chineseNameRegex.test(name)
}

/**
 * 验证邮政编码
 * @param {string} zipCode - 邮政编码
 * @returns {boolean} 是否为有效邮政编码
 */
export const validateZipCode = (zipCode) => {
  if (!zipCode) return false
  // 中国邮政编码，6位数字
  const zipCodeRegex = /^\d{6}$/
  return zipCodeRegex.test(zipCode)
}

/**
 * 验证IP地址格式
 * @param {string} ip - IP地址
 * @returns {boolean} 是否为有效IP地址
 */
export const validateIp = (ip) => {
  if (!ip) return false
  // IPv4格式验证
  const ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/
  return ipv4Regex.test(ip)
}

/**
 * 验证是否为正整数
 * @param {string|number} value - 待验证值
 * @returns {boolean} 是否为正整数
 */
export const validatePositiveInteger = (value) => {
  if (value === null || value === undefined || value === '') return false
  const num = Number(value)
  return Number.isInteger(num) && num > 0
}

/**
 * 验证是否为非负整数
 * @param {string|number} value - 待验证值
 * @returns {boolean} 是否为非负整数
 */
export const validateNonNegativeInteger = (value) => {
  if (value === null || value === undefined || value === '') return false
  const num = Number(value)
  return Number.isInteger(num) && num >= 0
}

/**
 * 验证是否为正数
 * @param {string|number} value - 待验证值
 * @returns {boolean} 是否为正数
 */
export const validatePositiveNumber = (value) => {
  if (value === null || value === undefined || value === '') return false
  const num = Number(value)
  return !isNaN(num) && num > 0
}

/**
 * 验证字符串长度范围
 * @param {string} str - 待验证字符串
 * @param {number} min - 最小长度
 * @param {number} max - 最大长度
 * @returns {boolean} 是否在长度范围内
 */
export const validateStringLength = (str, min, max) => {
  if (typeof str !== 'string') return false
  return str.length >= min && str.length <= max
}

/**
 * 验证字符串是否只包含字母
 * @param {string} str - 待验证字符串
 * @returns {boolean} 是否只包含字母
 */
export const validateAlpha = (str) => {
  if (typeof str !== 'string') return false
  return /^[a-zA-Z]+$/.test(str)
}

/**
 * 验证字符串是否只包含字母和数字
 * @param {string} str - 待验证字符串
 * @returns {boolean} 是否只包含字母和数字
 */
export const validateAlphanumeric = (str) => {
  if (typeof str !== 'string') return false
  return /^[a-zA-Z0-9]+$/.test(str)
}

/**
 * 验证字符串是否包含特定子串
 * @param {string} str - 待验证字符串
 * @param {string} substr - 子串
 * @returns {boolean} 是否包含子串
 */
export const validateContains = (str, substr) => {
  if (typeof str !== 'string' || typeof substr !== 'string') return false
  return str.includes(substr)
}

/**
 * 验证字符串是否匹配正则表达式
 * @param {string} str - 待验证字符串
 * @param {RegExp|string} regex - 正则表达式
 * @returns {boolean} 是否匹配
 */
export const validateRegex = (str, regex) => {
  if (typeof str !== 'string') return false
  const re = typeof regex === 'string' ? new RegExp(regex) : regex
  return re.test(str)
}

/**
 * 验证日期格式
 * @param {string} dateStr - 日期字符串
 * @returns {boolean} 是否为有效日期
 */
export const validateDate = (dateStr) => {
  if (!dateStr) return false
  const date = new Date(dateStr)
  return date instanceof Date && !isNaN(date)
}

/**
 * 验证日期范围
 * @param {string|Date} startDate - 开始日期
 * @param {string|Date} endDate - 结束日期
 * @returns {boolean} 日期范围是否有效
 */
export const validateDateRange = (startDate, endDate) => {
  const start = new Date(startDate)
  const end = new Date(endDate)
  
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return false
  }
  
  return start <= end
}

/**
 * 综合验证器类
 */
export class Validator {
  constructor() {
    this.rules = new Map()
    this.errors = {}
  }

  /**
   * 添加验证规则
   * @param {string} field - 字段名
   * @param {Array<Function>} validators - 验证函数数组
   * @param {string} fieldName - 字段显示名称
   * @returns {Validator} 验证器实例
   */
  addRule(field, validators, fieldName = field) {
    this.rules.set(field, { validators, fieldName })
    return this
  }

  /**
   * 执行验证
   * @param {Object} data - 待验证的数据对象
   * @returns {boolean} 是否验证通过
   */
  validate(data) {
    this.errors = {}

    for (const [field, { validators, fieldName }] of this.rules) {
      const value = data[field]
      
      for (const validator of validators) {
        const result = validator(value, data)
        
        if (typeof result === 'boolean') {
          if (!result) {
            if (!this.errors[field]) {
              this.errors[field] = []
            }
            this.errors[field].push(`${fieldName}格式不正确`)
          }
        } else if (typeof result === 'object' && result.valid === false) {
          if (!this.errors[field]) {
            this.errors[field] = []
          }
          this.errors[field].push(result.message || `${fieldName}格式不正确`)
        } else if (typeof result === 'string' && result) {
          if (!this.errors[field]) {
            this.errors[field] = []
          }
          this.errors[field].push(result)
        }
      }
    }

    return Object.keys(this.errors).length === 0
  }

  /**
   * 获取验证错误
   * @returns {Object} 错误对象
   */
  getErrors() {
    return this.errors
  }

  /**
   * 获取第一个错误信息
   * @returns {string} 错误信息
   */
  getFirstError() {
    for (const field in this.errors) {
      return this.errors[field][0]
    }
    return ''
  }

  /**
   * 检查字段是否有错误
   * @param {string} field - 字段名
   * @returns {boolean} 是否有错误
   */
  hasError(field) {
    return !!this.errors[field]
  }

  /**
   * 获取字段错误信息
   * @param {string} field - 字段名
   * @returns {Array<string>} 错误信息数组
   */
  getFieldErrors(field) {
    return this.errors[field] || []
  }
}

/**
 * 创建常用的验证函数
 */
export const ValidationRules = {
  /**
   * 必填验证
   * @param {any} value - 待验证值
   * @returns {boolean|string} 验证结果
   */
  required: (value) => {
    if (value === null || value === undefined) return '此字段必填'
    if (typeof value === 'string' && value.trim() === '') return '此字段必填'
    if (Array.isArray(value) && value.length === 0) return '此字段必填'
    return true
  },

  /**
   * 邮箱验证
   * @param {string} value - 待验证值
   * @returns {boolean|string} 验证结果
   */
  email: (value) => validateEmail(value) || '请输入有效的邮箱地址',

  /**
   * 手机号验证
   * @param {string} value - 待验证值
   * @returns {boolean|string} 验证结果
   */
  phone: (value) => validatePhone(value) || '请输入有效的手机号码',

  /**
   * 最小长度验证
   * @param {number} min - 最小长度
   * @returns {Function} 验证函数
   */
  minLength: (min) => (value) => {
    if (typeof value !== 'string') return '请输入字符串'
    return value.length >= min || `最少输入${min}个字符`
  },

  /**
   * 最大长度验证
   * @param {number} max - 最大长度
   * @returns {Function} 验证函数
   */
  maxLength: (max) => (value) => {
    if (typeof value !== 'string') return '请输入字符串'
    return value.length <= max || `最多输入${max}个字符`
  },

  /**
   * 长度范围验证
   * @param {number} min - 最小长度
   * @param {number} max - 最大长度
   * @returns {Function} 验证函数
   */
  lengthRange: (min, max) => (value) => {
    if (typeof value !== 'string') return '请输入字符串'
    return (value.length >= min && value.length <= max) || `长度应在${min}-${max}之间`
  },

  /**
   * 最小值验证
   * @param {number} min - 最小值
   * @returns {Function} 验证函数
   */
  minValue: (min) => (value) => {
    const num = Number(value)
    return (!isNaN(num) && num >= min) || `值不能小于${min}`
  },

  /**
   * 最大值验证
   * @param {number} max - 最大值
   * @returns {Function} 验证函数
   */
  maxValue: (max) => (value) => {
    const num = Number(value)
    return (!isNaN(num) && num <= max) || `值不能大于${max}`
  },

  /**
   * 正则验证
   * @param {RegExp|string} regex - 正则表达式
   * @param {string} message - 错误信息
   * @returns {Function} 验证函数
   */
  pattern: (regex, message = '格式不正确') => (value) => {
    return validateRegex(value, regex) || message
  }
}