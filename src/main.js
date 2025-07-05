import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import store from './store'

const app = createApp(App)
app.use(router)
app.use(createPinia())
app.mount('#app')
app.use(store)
app.use(ElementPlus)

