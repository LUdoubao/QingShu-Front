/**
 * 数据处理工具函数库
 */

/**
 * 数组分组
 * @param {Array} array - 源数组
 * @param {Function} keyFn - 分组键函数
 * @returns {Object} 分组后的对象
 */
export const groupBy = (array, keyFn) => {
  return array.reduce((groups, item) => {
    const key = keyFn(item)
    if (!groups[key]) {
      groups[key] = []
    }
    groups[key].push(item)
    return groups
  }, {})
}

/**
 * 数组去重（根据特定属性）
 * @param {Array} array - 源数组
 * @param {Function|string} keyFn - 唯一键函数或属性名
 * @returns {Array} 去重后的数组
 */
export const uniqueBy = (array, keyFn) => {
  const seen = new Set()
  return array.filter(item => {
    const key = typeof keyFn === 'function' ? keyFn(item) : item[keyFn]
    if (seen.has(key)) {
      return false
    }
    seen.add(key)
    return true
  })
}

/**
 * 数组扁平化
 * @param {Array} array - 源数组
 * @param {number} depth - 扁平化深度
 * @returns {Array} 扁平化后的数组
 */
export const flatten = (array, depth = 1) => {
  return array.flat(depth)
}

/**
 * 数组分页
 * @param {Array} array - 源数组
 * @param {number} size - 每页大小
 * @returns {Array<Array>} 分页后的二维数组
 */
export const paginate = (array, size = 10) => {
  const pages = []
  for (let i = 0; i < array.length; i += size) {
    pages.push(array.slice(i, i + size))
  }
  return pages
}

/**
 * 数组洗牌（随机打乱顺序）
 * @param {Array} array - 源数组
 * @returns {Array} 洗牌后的数组
 */
export const shuffle = (array) => {
  const result = [...array]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/**
 * 查找数组中最常见的元素
 * @param {Array} array - 源数组
 * @returns {*} 最常见的元素
 */
export const mostFrequent = (array) => {
  if (!array || array.length === 0) return undefined
  
  const counts = {}
  let maxCount = 0
  let mostFrequentItem = array[0]
  
  for (const item of array) {
    counts[item] = (counts[item] || 0) + 1
    if (counts[item] > maxCount) {
      maxCount = counts[item]
      mostFrequentItem = item
    }
  }
  
  return mostFrequentItem
}

/**
 * 过滤数组中的重复对象（根据特定属性）
 * @param {Array} array - 源数组
 * @param {string} property - 用于比较的属性名
 * @returns {Array} 过滤后的数组
 */
export const filterDuplicatesByProperty = (array, property) => {
  const seen = new Set()
  return array.filter(item => {
    const value = item[property]
    if (seen.has(value)) {
      return false
    }
    seen.add(value)
    return true
  })
}

/**
 * 根据属性值对数组进行排序
 * @param {Array} array - 源数组
 * @param {string} property - 用于排序的属性名
 * @param {boolean} descending - 是否降序排列
 * @returns {Array} 排序后的数组
 */
export const sortByProperty = (array, property, descending = false) => {
  return [...array].sort((a, b) => {
    const valueA = a[property]
    const valueB = b[property]
    
    if (valueA < valueB) {
      return descending ? 1 : -1
    }
    if (valueA > valueB) {
      return descending ? -1 : 1
    }
    return 0
  })
}

/**
 * 根据多个属性值对数组进行排序
 * @param {Array} array - 源数组
 * @param {Array<Object>} sortCriteria - 排序规则数组，每个元素包含property和descending
 * @returns {Array} 排序后的数组
 */
export const sortByMultipleProperties = (array, sortCriteria) => {
  return [...array].sort((a, b) => {
    for (const criteria of sortCriteria) {
      const { property, descending = false } = criteria
      const valueA = a[property]
      const valueB = b[property]
      
      if (valueA < valueB) {
        return descending ? 1 : -1
      }
      if (valueA > valueB) {
        return descending ? -1 : 1
      }
      // 如果相等，继续下一个排序条件
    }
    return 0
  })
}

/**
 * 数组求和
 * @param {Array} array - 源数组
 * @param {Function|string} [mapper] - 值映射函数或属性名
 * @returns {number} 总和
 */
export const sum = (array, mapper) => {
  if (!Array.isArray(array)) return 0
  
  if (typeof mapper === 'function') {
    return array.reduce((acc, item) => acc + mapper(item), 0)
  } else if (typeof mapper === 'string') {
    return array.reduce((acc, item) => acc + (item[mapper] || 0), 0)
  } else {
    return array.reduce((acc, item) => acc + (item || 0), 0)
  }
}

/**
 * 数组平均值
 * @param {Array} array - 源数组
 * @param {Function|string} [mapper] - 值映射函数或属性名
 * @returns {number} 平均值
 */
export const average = (array, mapper) => {
  if (!Array.isArray(array) || array.length === 0) return 0
  return sum(array, mapper) / array.length
}

/**
 * 数组最大值
 * @param {Array} array - 源数组
 * @param {Function|string} [mapper] - 值映射函数或属性名
 * @returns {*} 最大值
 */
export const max = (array, mapper) => {
  if (!Array.isArray(array) || array.length === 0) return undefined
  
  if (typeof mapper === 'function') {
    return array.reduce((maxItem, item) => 
      mapper(item) > mapper(maxItem) ? item : maxItem
    )
  } else if (typeof mapper === 'string') {
    return array.reduce((maxItem, item) => 
      (item[mapper] || 0) > (maxItem[mapper] || 0) ? item : maxItem
    )
  } else {
    return Math.max(...array)
  }
}

/**
 * 数组最小值
 * @param {Array} array - 源数组
 * @param {Function|string} [mapper] - 值映射函数或属性名
 * @returns {*} 最小值
 */
export const min = (array, mapper) => {
  if (!Array.isArray(array) || array.length === 0) return undefined
  
  if (typeof mapper === 'function') {
    return array.reduce((minItem, item) => 
      mapper(item) < mapper(minItem) ? item : minItem
    )
  } else if (typeof mapper === 'string') {
    return array.reduce((minItem, item) => 
      (item[mapper] || 0) < (minItem[mapper] || 0) ? item : minItem
    )
  } else {
    return Math.min(...array)
  }
}

/**
 * 数组去重并保持顺序
 * @param {Array} array - 源数组
 * @returns {Array} 去重后的数组
 */
export const uniqueArrayOrdered = (array) => {
  return [...new Set(array)]
}

/**
 * 检查数组是否包含所有指定元素
 * @param {Array} array - 源数组
 * @param {Array} elements - 要检查的元素数组
 * @returns {boolean} 是否包含所有元素
 */
export const containsAll = (array, elements) => {
  return elements.every(element => array.includes(element))
}

/**
 * 检查数组是否包含任意指定元素
 * @param {Array} array - 源数组
 * @param {Array} elements - 要检查的元素数组
 * @returns {boolean} 是否包含任意元素
 */
export const containsAny = (array, elements) => {
  return elements.some(element => array.includes(element))
}

/**
 * 计算数组中满足条件的元素数量
 * @param {Array} array - 源数组
 * @param {Function} predicate - 判断函数
 * @returns {number} 满足条件的元素数量
 */
export const countBy = (array, predicate) => {
  return array.filter(predicate).length
}

/**
 * 将对象数组转换为Map
 * @param {Array} array - 源数组
 * @param {Function|string} keyFn - 键函数或属性名
 * @param {Function} [valueFn] - 值函数
 * @returns {Map} 转换后的Map
 */
export const arrayToMap = (array, keyFn, valueFn) => {
  const map = new Map()
  for (const item of array) {
    const key = typeof keyFn === 'function' ? keyFn(item) : item[keyFn]
    const value = valueFn ? valueFn(item) : item
    map.set(key, value)
  }
  return map
}

/**
 * 将数组分割为两部分（满足条件和不满足条件）
 * @param {Array} array - 源数组
 * @param {Function} predicate - 判断函数
 * @returns {Array<Array>} 分割后的两个数组
 */
export const partition = (array, predicate) => {
  const truthy = []
  const falsy = []
  for (const item of array) {
    if (predicate(item)) {
      truthy.push(item)
    } else {
      falsy.push(item)
    }
  }
  return [truthy, falsy]
}

/**
 * 从嵌套对象中获取值（支持路径）
 * @param {Object} obj - 源对象
 * @param {string} path - 路径，例如 'user.profile.name'
 * @param {*} defaultValue - 默认值
 * @returns {*} 获取的值
 */
export const getNestedValue = (obj, path, defaultValue = undefined) => {
  const keys = path.split('.')
  let current = obj
  
  for (const key of keys) {
    if (current == null || typeof current !== 'object') {
      return defaultValue
    }
    current = current[key]
  }
  
  return current !== undefined ? current : defaultValue
}

/**
 * 设置嵌套对象的值（支持路径）
 * @param {Object} obj - 源对象
 * @param {string} path - 路径，例如 'user.profile.name'
 * @param {*} value - 要设置的值
 * @returns {Object} 修改后的对象
 */
export const setNestedValue = (obj, path, value) => {
  const keys = path.split('.')
  const lastKey = keys.pop()
  let current = obj
  
  for (const key of keys) {
    if (!(key in current) || typeof current[key] !== 'object') {
      current[key] = {}
    }
    current = current[key]
  }
  
  current[lastKey] = value
  return obj
}

/**
 * 深度合并对象
 * @param {...Object} sources - 源对象
 * @returns {Object} 合并后的对象
 */
export const deepMerge = (...sources) => {
  const result = {}
  
  for (const source of sources) {
    if (!source || typeof source !== 'object') continue
    
    for (const key in source) {
      if (Object.prototype.hasOwnProperty.call(source, key)) {
        if (typeof source[key] === 'object' && source[key] !== null && !Array.isArray(source[key])) {
          result[key] = deepMerge(result[key], source[key])
        } else {
          result[key] = source[key]
        }
      }
    }
  }
  
  return result
}

/**
 * 过滤对象属性
 * @param {Object} obj - 源对象
 * @param {Function} predicate - 过滤函数
 * @returns {Object} 过滤后的对象
 */
export const pickBy = (obj, predicate) => {
  const result = {}
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key) && predicate(obj[key], key, obj)) {
      result[key] = obj[key]
    }
  }
  return result
}

/**
 * 从对象中选择指定属性
 * @param {Object} obj - 源对象
 * @param {Array<string>} keys - 要选择的属性名数组
 * @returns {Object} 选择后的对象
 */
export const pick = (obj, keys) => {
  const result = {}
  for (const key of keys) {
    if (key in obj) {
      result[key] = obj[key]
    }
  }
  return result
}

/**
 * 从对象中排除指定属性
 * @param {Object} obj - 源对象
 * @param {Array<string>} keys - 要排除的属性名数组
 * @returns {Object} 排除后的对象
 */
export const omit = (obj, keys) => {
  const result = { ...obj }
  for (const key of keys) {
    delete result[key]
  }
  return result
}

/**
 * 将对象转换为formData格式
 * @param {Object} obj - 源对象
 * @param {FormData} formData - FormData实例
 * @returns {FormData} 转换后的FormData
 */
export const objectToFormData = (obj, formData = new FormData()) => {
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const value = obj[key]
      if (value instanceof File) {
        formData.append(key, value)
      } else if (Array.isArray(value)) {
        value.forEach((item, index) => {
          if (typeof item === 'object') {
            objectToFormData({ [`${key}[${index}]`]: item }, formData)
          } else {
            formData.append(`${key}[${index}]`, item)
          }
        })
      } else if (typeof value === 'object' && value !== null) {
        objectToFormData(value, formData)
      } else {
        formData.append(key, value)
      }
    }
  }
  return formData
}