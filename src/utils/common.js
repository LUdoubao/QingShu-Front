/**
 * 防抖函数
 * @param {function} fn - 要防抖的函数
 * @param {number} delay - 防抖时间(ms)
 * @returns {function} 防抖后的函数
 */
export { debounce } from "@/shared/lib/data";

/**
 * 检测是否为移动端
 * @returns {boolean}
 */
export { isMobile as isMobileDevice } from "@/shared/lib/device";

/**
 * 屏幕尺寸检测（返回响应式状态）
 * @returns {object} { isMobile: boolean }
 */
export const checkScreenSize = () => {
    return {
        isMobile: window.innerWidth < 768
    }
}
