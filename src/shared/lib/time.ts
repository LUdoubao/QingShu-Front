export const formatDate = (date: Date | string | number, format = "YYYY-MM-DD HH:mm:ss") => {
  if (!date) return "";

  const value = new Date(date);
  if (Number.isNaN(value.getTime())) return "";

  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  const hours = String(value.getHours()).padStart(2, "0");
  const minutes = String(value.getMinutes()).padStart(2, "0");
  const seconds = String(value.getSeconds()).padStart(2, "0");

  return format
    .replace(/YYYY/g, String(year))
    .replace(/MM/g, month)
    .replace(/DD/g, day)
    .replace(/HH/g, hours)
    .replace(/mm/g, minutes)
    .replace(/ss/g, seconds);
};

export const formatStandardDate = (date: Date | string | number) => formatDate(date, "YYYY-MM-DD");

export const formatRelativeTime = (date: Date | string | number) => {
  if (!date) return "";

  const now = Date.now();
  const target = new Date(date).getTime();
  if (Number.isNaN(target)) return "";

  const diff = now - target;
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diff < minute) return "刚刚";
  if (diff < hour) return `${Math.floor(diff / minute)} 分钟前`;
  if (diff < day) return `${Math.floor(diff / hour)} 小时前`;
  if (diff < 7 * day) return `${Math.floor(diff / day)} 天前`;
  return formatStandardDate(target);
};

export const formatDateTime = (date: Date | string | number) => {
  if (!date) return "未知时间";

  const now = Date.now();
  const target = new Date(date).getTime();
  if (Number.isNaN(target)) return "未知时间";

  const diff = now - target;
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  const dayDiff = Math.floor(diff / day);

  if (diff < minute) return "刚刚";
  if (diff < hour) return `${Math.floor(diff / minute)} 分钟前`;
  if (diff < day) return `${Math.floor(diff / hour)} 小时前`;
  if (dayDiff === 1) return "1 天前";
  if (dayDiff === 2) return "2 天前";
  if (dayDiff === 3) return "3 天前";

  const targetDate = new Date(target);
  const currentDate = new Date(now);
  const month = String(targetDate.getMonth() + 1).padStart(2, "0");
  const dateValue = String(targetDate.getDate()).padStart(2, "0");

  if (targetDate.getFullYear() === currentDate.getFullYear()) {
    return `${month}月${dateValue}日`;
  }

  return `${targetDate.getFullYear()}年${month}月${dateValue}日`;
};
