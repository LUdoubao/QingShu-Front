import { createApp } from 'vue'
import App from './App.vue'
import router from '@/app/router'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import store from './store'
import './style.css'
import { formatDateTime } from '@/utils/time.js'
import '@/styles/global.scss'
import '@/design-system/tokens.css'
import { AUTH_EXPIRED_EVENT, clearAuthSession } from '@/shared/auth/session'
import { showToast } from '@/utils/toast'

const app = createApp(App)

app.use(store)
app.use(createPinia())
app.use(router)
app.use(ElementPlus)

app.config.globalProperties.$formatDateTime = formatDateTime

app.config.errorHandler = (err, vm, info) => {
    console.error('Global error:', err, 'info:', info)
}

window.addEventListener(AUTH_EXPIRED_EVENT, () => {
    clearAuthSession()
    store.dispatch('logout')
    showToast('Session expired. Please sign in again.')
    router.push('/').catch(() => {})
})

app.mount('#app')
