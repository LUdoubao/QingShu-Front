/**
 * 统一的时间格式化方法（全项目复用）
 * @param {string|number} dateString - 时间字符串/时间戳
 * @returns {string} 格式化后的时间文本（如：刚刚、2小时前、一天前、01月22日）
 */
export const formatDateTime = (dateString) => {
    // 兼容时间戳/字符串格式
    const targetTime = new Date(dateString);
    // 校验日期合法性
    if (isNaN(targetTime.getTime())) {
        return '未知时间';
    }

    const now = new Date();

    // 时间戳（毫秒）
    const targetStamp = targetTime.getTime();
    const nowStamp = now.getTime();
    const diff = nowStamp - targetStamp;

    // 时间单位换算
    const unitMinute = 60 * 1000;
    const unitHour = 60 * unitMinute;
    const unitDay = 24 * unitHour;

    // 1分钟内
    if (diff < unitMinute) {
        return '刚刚';
    }

    // 1小时内
    if (diff < unitHour) {
        const minutes = Math.floor(diff / unitMinute);
        return `${minutes}分钟前`;
    }

    // 1天内（当天）
    if (diff < unitDay) {
        const hours = Math.floor(diff / unitHour);
        return `${hours}小时前`;
    }

    // 计算天数差（向下取整）
    const dayDiff = Math.floor(diff / unitDay);

    // 1天前（昨天）
    if (dayDiff === 1) {
        return '一天前';
    }

    // 2天前
    if (dayDiff === 2) {
        return '两天前';
    }

    // 3天前
    if (dayDiff === 3) {
        return '三天前';
    }

    // 超过3天：显示具体日期
    const targetYear = targetTime.getFullYear();
    const targetMonth = (targetTime.getMonth() + 1).toString().padStart(2, '0');
    const targetDay = targetTime.getDate().toString().padStart(2, '0');

    // 今年内：仅显示月日
    const isThisYear = targetYear === now.getFullYear();
    if (isThisYear) {
        return `${targetMonth}月${targetDay}日`;
    }

    // 非今年：显示年月日
    return `${targetYear}年${targetMonth}月${targetDay}日`;
}

// 可选：导出其他时间相关工具方法（如格式化标准日期、时间戳转换等）
export const formatStandardDate = (dateString) => {
    const targetTime = new Date(dateString);
    if (isNaN(targetTime.getTime())) return '未知日期';
    const year = targetTime.getFullYear();
    const month = (targetTime.getMonth() + 1).toString().padStart(2, '0');
    const day = targetTime.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
}