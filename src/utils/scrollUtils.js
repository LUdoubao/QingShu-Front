/**
 * 滚动处理工具函数库
 */

import { debounce } from './commonUtils'

/**
 * 检查是否滚动到底部
 * @param {number} threshold - 距离底部的阈值，默认200px
 * @returns {boolean} 是否滚动到底部
 */
export const isScrolledToBottom = (threshold = 200) => {
  const scrollTop = window.scrollY || document.documentElement.scrollTop
  const windowHeight = window.innerHeight || document.documentElement.clientHeight
  const documentHeight = Math.max(
    document.body.scrollHeight,
    document.body.offsetHeight,
    document.documentElement.clientHeight,
    document.documentElement.scrollHeight,
    document.documentElement.offsetHeight
  )

  const distanceToBottom = documentHeight - (scrollTop + windowHeight)
  return distanceToBottom <= threshold
}

/**
 * 绑定滚动事件监听器
 * @param {Function} handler - 滚动处理函数
 * @param {number} delay - 防抖延迟时间
 * @returns {Function} 解绑函数
 */
export const bindScrollListener = (handler, delay = 100) => {
  const debouncedHandler = debounce(handler, delay)
  window.addEventListener('scroll', debouncedHandler)
  
  return () => {
    window.removeEventListener('scroll', debouncedHandler)
  }
}

/**
 * 获取当前滚动位置
 * @returns {number} 当前滚动位置
 */
export const getScrollPosition = () => {
  return window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0
}

/**
 * 获取窗口高度
 * @returns {number} 窗口高度
 */
export const getWindowHeight = () => {
  return window.innerHeight || document.documentElement.clientHeight || document.body.clientHeight || 0
}

/**
 * 获取文档总高度
 * @returns {number} 文档总高度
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
 * 滚动到指定位置
 * @param {number} position - 目标滚动位置
 * @param {string} behavior - 滚动行为 ('auto'|'smooth')
 */
export const scrollToPosition = (position, behavior = 'smooth') => {
  window.scrollTo({
    top: position,
    behavior
  })
}

/**
 * 滚动到顶部
 * @param {string} behavior - 滚动行为 ('auto'|'smooth')
 */
export const scrollToTop = (behavior = 'smooth') => {
  scrollToPosition(0, behavior)
}

/**
 * 滚动到元素
 * @param {Element|string} element - 目标元素或CSS选择器
 * @param {string} behavior - 滚动行为 ('auto'|'smooth')
 * @param {number} offset - 偏移量
 */
export const scrollToElement = (element, behavior = 'smooth', offset = 0) => {
  let targetElement
  
  if (typeof element === 'string') {
    targetElement = document.querySelector(element)
  } else {
    targetElement = element
  }
  
  if (targetElement) {
    const rect = targetElement.getBoundingClientRect()
    const currentPosition = window.pageYOffset || document.documentElement.scrollTop
    const targetPosition = rect.top + currentPosition - offset
    
    scrollToPosition(targetPosition, behavior)
  }
}

/**
 * 监听滚动方向变化
 * @param {Function} callback - 方向变化回调函数，接收(direction)参数，direction为'up'或'down'
 * @returns {Function} 解绑函数
 */
export const observeScrollDirection = (callback) => {
  let lastScrollTop = 0
  
  const handleScroll = () => {
    const currentScrollTop = getScrollPosition()
    const direction = currentScrollTop > lastScrollTop ? 'down' : 'up'
    
    if (currentScrollTop !== lastScrollTop) {
      callback(direction)
      lastScrollTop = currentScrollTop
    }
  }
  
  return bindScrollListener(handleScroll, 16) // ~60fps
}

/**
 * 监听滚动百分比
 * @param {Function} callback - 百分比回调函数，接收(percentage)参数，percentage为0-1之间的数值
 * @returns {Function} 解绑函数
 */
export const observeScrollPercentage = (callback) => {
  const handleScroll = () => {
    const scrollPosition = getScrollPosition()
    const windowHeight = getWindowHeight()
    const documentHeight = getDocumentHeight()
    
    const maxScroll = documentHeight - windowHeight
    const percentage = maxScroll > 0 ? Math.min(1, scrollPosition / maxScroll) : 0
    
    callback(percentage)
  }
  
  return bindScrollListener(handleScroll, 100)
}

/**
 * 创建滚动加载更多功能
 * @param {Function} loadMoreCallback - 加载更多的回调函数
 * @param {number} threshold - 触发加载的距离阈值
 * @param {number} debounceDelay - 防抖延迟时间
 * @returns {Function} 解绑函数
 */
export const createInfiniteScroll = (loadMoreCallback, threshold = 200, debounceDelay = 100) => {
  let isLoading = false
  
  const handleScroll = async () => {
    if (isLoading || !isScrolledToBottom(threshold)) {
      return
    }
    
    isLoading = true
    try {
      await loadMoreCallback()
    } finally {
      isLoading = false
    }
  }
  
  const debouncedHandler = debounce(handleScroll, debounceDelay)
  window.addEventListener('scroll', debouncedHandler)
  
  return () => {
    window.removeEventListener('scroll', debouncedHandler)
  }
}

/**
 * 保存滚动位置到sessionStorage
 * @param {string} key - 存储键名
 */
export const saveScrollPosition = (key) => {
  sessionStorage.setItem(`scrollPosition_${key}`, getScrollPosition().toString())
}

/**
 * 恢复滚动位置
 * @param {string} key - 存储键名
 * @param {boolean} smooth - 是否平滑滚动
 */
export const restoreScrollPosition = (key, smooth = true) => {
  const savedPosition = sessionStorage.getItem(`scrollPosition_${key}`)
  if (savedPosition !== null) {
    scrollToPosition(parseInt(savedPosition), smooth ? 'smooth' : 'auto')
  }
}

/**
 * 创建滚动锁定功能
 * @returns {{lock: Function, unlock: Function}} 锁定和解锁函数
 */
export const createScrollLock = () => {
  let originalStyle = null
  
  const lock = () => {
    originalStyle = {
      overflow: document.body.style.overflow,
      position: document.body.style.position,
      top: document.body.style.top,
      left: document.body.style.left
    }
    
    const scrollPosition = {
      top: window.pageYOffset,
      left: window.pageXOffset
    }
    
    document.body.style.overflow = 'hidden'
    document.body.style.position = 'fixed'
    document.body.style.top = `-${scrollPosition.top}px`
    document.body.style.left = `-${scrollPosition.left}px`
  }
  
  const unlock = () => {
    if (originalStyle) {
      document.body.style.overflow = originalStyle.overflow
      document.body.style.position = originalStyle.position
      document.body.style.top = originalStyle.top
      document.body.style.left = originalStyle.left
      
      window.scrollTo({
        left: -parseFloat(originalStyle.left || 0),
        top: -parseFloat(originalStyle.top || 0),
        behavior: 'instant'
      })
      
      originalStyle = null
    }
  }
  
  return { lock, unlock }
}