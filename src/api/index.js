import axios from 'axios'

const instance = axios.create({
  baseURL: 'http://192.168.179.129:9005', // 网关地址
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器可添加 token
instance.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  console.log("Token",token)
  console.log("请求路径:",config.url)
  // 登录接口不需要 Authorization
  if (token && config.url !== '/auth/login') {
    config.headers['Authorization'] = 'Bearer ' + token
  }
  return config
}, error => {
  return Promise.reject(error)
})

// 可选：响应拦截器统一处理错误
instance.interceptors.response.use(response => {
  return response
}, error => {
  // 可添加统一错误提示
  return Promise.reject(error)
})

export default instance
