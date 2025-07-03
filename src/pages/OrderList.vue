<template>
  <div>
    <h2>订单列表</h2>
    <ul>
      <!-- 添加点击事件 @click 和路由跳转 -->
      <li 
        v-for="order in orders" 
        :key="order.id"
        @click="viewOrderDetail(order.id)"
        class="order-item" 
        :class="{'cursor-pointer': true}"
      >
        订单编号: {{ order.id }}，商品ID: {{ order.productId }}，数量: {{ order.count }}，总金额: ¥{{ order.totalAmount }}，状态: {{ order.status }}
      </li>
    </ul>
    <button @click="goHome">返回首页</button>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from '@/api'
import { useRouter } from 'vue-router'

const orders = ref([])
const router = useRouter()

onMounted(async () => {
  const res = await axios.get('/order/list')

  orders.value = res.data
})

// 查看订单详情
const viewOrderDetail = (orderId) => {
  router.push(`/order/detail/${orderId}`)  // 跳转到订单详情页
}

const goHome = () => {
  router.push('/products')
}
</script>

<style scoped>
.order-item {
  padding: 10px;
  margin: 5px 0;
  border: 1px solid #eee;
  transition: background-color 0.2s;
}
.order-item:hover {
  background-color: #f5f5f5;
}
.cursor-pointer {
  cursor: pointer;
}
</style>