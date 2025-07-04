import { createRouter, createWebHistory } from 'vue-router'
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
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
