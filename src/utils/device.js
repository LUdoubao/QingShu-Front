export const isMobile = () => {
    // 检测窗口宽度（推荐，更直观）
    if (typeof window !== 'undefined') {
        return window.innerWidth < 768; // 小于768px视为移动端
    }
    // 也可通过User-Agent检测（兼容性更好，适合需要识别设备类型的场景）
    const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent.toLowerCase() : '';
    return /mobile|android|iphone|ipad|ipod|ios|blackberry|windows phone/.test(userAgent);
};