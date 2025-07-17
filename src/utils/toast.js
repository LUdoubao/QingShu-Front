import { ElNotification } from 'element-plus' // 如果你使用 Element Plus

export function showToast(message, type = 'success') {
  ElNotification({
    title: type === 'error' ? '错误' : '成功',
    message,
    type,
    duration: 2000
  })
}

// // 或者使用自定义实现
// export function showToast(message, options = {}) {
//   const toast = document.createElement('div')
//   toast.className = `toast ${options.type || 'success'}`
//   toast.textContent = message
//   document.body.appendChild(toast)
  
//   setTimeout(() => {
//     toast.remove()
//   }, options.duration || 2000)
// }