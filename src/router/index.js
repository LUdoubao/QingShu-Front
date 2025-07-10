import { createRouter, createWebHistory } from 'vue-router'
import axios from '@/api' // 添加这行
import store from '@/store' // 添加这行
import Login from '@/pages/Login.vue'
import ProductList from '@/pages/ProductList.vue'
import OrderCreate from '@/pages/OrderCreate.vue'
import PayOrder from '@/pages/PayOrder.vue'
import OrderList from '@/pages/OrderList.vue'
import OrderDetail from '@/pages/OrderDetail.vue'
import Quotes from '@/pages/Quotes.vue'
import QuoteCreate from '@/pages/QuoteCreate.vue'
import QuoteManager from '@/pages/QuoteManager.vue'
import QuoteUpdate from '@/pages/QuoteUpdate.vue'
import QuoteVerify from '@/pages/QuoteVerify.vue'
import NotificationList from '@/pages/NotificationList.vue'
import NotificationDetail from '@/pages/NotificationDetail.vue'
import HotContentPage from '@/pages/QuoteHot.vue'


const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', component: Login },
  { path: '/products', name: 'ProductList', component: ProductList },
  { path: '/order/create', component: OrderCreate },
  { path: '/order/pay', component: PayOrder },
  { path: '/orders', component: OrderList },
  {
    path: '/order/detail/:orderId', // 动态路由参数
    component: OrderDetail
  },
  {
    path: '/quotes', // 动态路由参数
    component: Quotes
  },
  {
    path: '/quotes/create', // 动态路由参数
    component: QuoteCreate
  },
  {
    path: '/quotes/manager', // 动态路由参数
    component: QuoteManager
  },
  {
    path: '/quotes/edit/:id',
    component: QuoteUpdate
  },
  {
    path: '/quotes/verify',
    name: 'QuoteVerify',
    component: QuoteVerify,
    meta: { 
      requiresAuth: true,
      requiresAdmin: true // 添加管理员标记
    }
  },
  {
    path: '/notifications',
    name: 'NotificationList',
    component: NotificationList,
    meta: { requiresAuth: true }
  },
  {
    path: '/notifications/detail/:id',
    name: 'NotificationDetail',
    component: NotificationDetail,
    meta: { requiresAuth: true }
  },
   {
    path: '/like/hot',
    name: 'HotContent',
    component: HotContentPage,
    meta: { title: '热门排行榜' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 添加导航守卫
router.beforeEach(async (to, from, next) => {
  const token = localStorage.getItem('token')
  
  // 1. 检查是否需要登录
  if (to.meta.requiresAuth && !token) {
    next('/login')
    return
  }

  // 2. 检查是否需要管理员权限
  if (to.meta.requiresAdmin) {
    try {
      // 方案A：直接从本地存储检查（推荐）
      const user = JSON.parse(localStorage.getItem('user'))
      console.log(user)
      if (user?.id === 1 && user?.username === 'admin') {
        next()
      } else {
        next('/')
      }
      // 或者方案B：调用API验证（需要后端配合）
      // const response = await axios.get('/auth/check-admin')
      // if (response.data.isAdmin) {
      //   next()
      // } else {
      //   next('/')
      // }
    } catch (error) {
      console.error('验证管理员失败:', error)
      next('/login')
    }
  } else {
    next() // 普通路由直接放行
  }
})

export default router
