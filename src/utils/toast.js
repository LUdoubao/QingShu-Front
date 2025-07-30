export const showToast = (message, duration = 3000) => {
  const toast = document.createElement('div');
  toast.className = 'toast-container';
  toast.textContent = message;
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.remove();
  }, duration);
}