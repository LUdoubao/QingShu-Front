import { createApp } from 'vue'
import App from './App.vue'
import router from '@/app/router'
import { createPinia } from 'pinia'
// 引入Vuex相关（Vue3中建议优先用Pinia，如需保留Vuex则继续）
import ElementPlus from 'element-plus'
import store from './store'
import './style.css'
// 引入时间工具方法
import { formatDateTime } from '@/utils/time.js';
// 导入智能助手组件
import AssistantIcon from './components/assistant/AssistantIcon.vue'
import ChatWindow from './components/assistant/ChatWindow.vue'
// 导入样式
import './styles/assistant.css'
// 引入全局通用样式
import '@/styles/global.scss'
import '@/design-system/tokens.css'
import { AUTH_EXPIRED_EVENT, clearAuthSession } from '@/shared/auth/session'
import { showToast } from '@/utils/toast'
// 创建app实例
const app = createApp(App)

// 1. 全局注册组件（如需启用则取消注释）
// app.component('AssistantIcon', AssistantIcon)
// app.component('ChatWindow', ChatWindow)

// 2. 挂载插件的正确顺序（规范：先状态管理→路由→UI组件库）
app.use(store) // Vuex（如需保留）
app.use(createPinia()) // Pinia
app.use(router) // 路由
app.use(ElementPlus) // ElementPlus（必须在mount前挂载）

// 3. Vue3 全局挂载方法的正确方式【关键修改】
app.config.globalProperties.$formatDateTime = formatDateTime;

// 全局错误处理
app.config.errorHandler = (err, vm, info) => {
    console.error('全局错误捕获:', err, '信息:', info)
}

window.addEventListener(AUTH_EXPIRED_EVENT, () => {
    clearAuthSession()
    store.dispatch('logout')
    showToast('登录已过期，请重新登录')
    router.push('/').catch(() => {})
})

// 最后挂载应用（mount必须放在所有use之后）
app.mount('#app')
