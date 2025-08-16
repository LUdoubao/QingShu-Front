import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { createPinia } from 'pinia'
// 引入Vuex相关
import { createStore } from 'vuex';
import ElementPlus from 'element-plus'
import store from './store'
import './style.css'
// 导入智能助手组件
import AssistantIcon from './components/assistant/AssistantIcon.vue'
import ChatWindow from './components/assistant/ChatWindow.vue'

// 导入样式
import './styles/assistant.css'


const app = createApp(App)
// 全局注册组件
app.component('AssistantIcon', AssistantIcon)
app.component('ChatWindow', ChatWindow)
// 先安装Vuex（必须在使用useStore之前）
app.use(store);
app.use(createPinia())
app.use(router)


app.mount('#app')
app.use(ElementPlus)

app.config.errorHandler = (err, vm, info) => {
  console.error('全局错误捕获:', err)
}
