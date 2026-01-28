/**
 * 防抖函数
 * @param {function} fn - 要防抖的函数
 * @param {number} delay - 防抖时间(ms)
 * @returns {function} 防抖后的函数
 */
export const debounce = (fn, delay) => {
    let timer = null
    return (...args) => {
        if (timer) clearTimeout(timer)
        timer = setTimeout(() => {
            fn.apply(this, args)
        }, delay)
    }
}

/**
 * 检测是否为移动端
 * @returns {boolean}
 */
export const isMobileDevice = () => {
    return window.innerWidth < 768
}

/**
 * 屏幕尺寸检测（返回响应式状态）
 * @returns {object} { isMobile: boolean }
 */
export const checkScreenSize = () => {
    return {
        isMobile: window.innerWidth < 768
    }
}