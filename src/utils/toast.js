// 导入样式（如果使用单文件组件，可在style标签中定义）
import '@/styles/toast.css';

export const showToast = (message, duration = 3000) => {
  // 先移除可能存在的旧toast
  const oldToast = document.querySelector('.toast-container');
  if (oldToast) {
    oldToast.remove();
  }
  
  // 创建新toast元素
  const toast = document.createElement('div');
  toast.className = 'toast-container';
  toast.textContent = message;
  document.body.appendChild(toast);
  
  // 添加显示动画
  setTimeout(() => {
    toast.classList.add('toast-visible');
  }, 10);
  
  // 定时移除
  setTimeout(() => {
    toast.classList.remove('toast-visible');
    // 等待动画结束后完全移除元素
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, duration);
}
