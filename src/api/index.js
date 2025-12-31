import axios from 'axios'
import router from '@/router'  // 直接导入 router 实例
import store from '@/store'    // 直接导入 store 实例
import {showToast} from '@/utils/toast'
import { ENV } from '@/config/env'

// 用于标记是否正在处理token失效
let isRefreshing = false

const instance = axios.create({
  baseURL: `${ENV.API_FRONT}` + '/api',
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器可添加 token
instance.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  // 登录接口不需要 Authorization
  if (token && config.url !== '/user/login') {
    config.headers['Authorization'] = 'Bearer ' + token
  }
  return config
}, error => {
  return Promise.reject(error)
})

// 响应拦截器统一处理错误
instance.interceptors.response.use(response => {
    return response
}, error => {
    // 关键：判断是否需要跳过错误处理
    if (error.config?.skipErrorHandler) {
        // 直接返回错误，不执行后续统一处理
        return Promise.reject(error);
    }
    const { response } = error
    // 处理401状态码（通常表示token失效）
    if (response && response.status === 401) {
        // 防止重复处理
        if (!isRefreshing) {
            isRefreshing = true
            // 提示用户登录已过期
            showToast('登录已过期，请重新登录')
            // 清除本地存储的所有用户相关信息
            localStorage.removeItem('token')
            localStorage.removeItem('user')

            store.dispatch('logout')


            // 自动跳转到登录页
            router.push('/').catch(err => {
                console.error('导航失败:', err)
            })

            // 重置标记，避免影响后续登录
            setTimeout(() => {
                isRefreshing = false
            }, 1000)
        }
    } else {
        // 其他错误处理
        showToast(error.response.data.message || '请求失败')
    }

    return Promise.reject(error)
})

export default instance
