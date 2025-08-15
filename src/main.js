import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import store from './store'
import axios from '@/api'
import './style.css'
// 导入智能助手组件
import AssistantIcon from './components/assistant/AssistantIcon.vue'
import ChatWindow from './components/assistant/ChatWindow.vue'

// 导入样式
import './styles/assistant.css'


const app = createApp(App)
app.use(router)
app.use(createPinia())
// 全局注册组件
app.component('AssistantIcon', AssistantIcon)
app.component('ChatWindow', ChatWindow)

app.mount('#app')
app.use(store)
app.use(ElementPlus)

app.config.errorHandler = (err, vm, info) => {

  console.error('全局错误捕获:', err)
  // 可以在这里添加错误上报或用户提示
}
