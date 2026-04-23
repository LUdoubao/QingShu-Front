/**
 * 统一的时间格式化方法（全项目复用）
 * @param {string|number} dateString - 时间字符串/时间戳
 * @returns {string} 格式化后的时间文本（如：刚刚、2小时前、一天前、01月22日）
 */
export { formatDateTime } from "@/shared/lib/time";

// 可选：导出其他时间相关工具方法（如格式化标准日期、时间戳转换等）
export { formatStandardDate } from "@/shared/lib/time";
