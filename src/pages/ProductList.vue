<template>
  <div>
    <h2>商品列表</h2>
    <ul>
      <li v-for="p in products" :key="p.id">
        {{ p.name }} - ¥{{ p.price }}
        <button @click="addToOrder(p)">购买</button>
      </li>
    </ul>
    <button @click="goOrderList">订单列表</button>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from '@/api'
import { useRouter } from 'vue-router'

const products = ref([])
const router = useRouter()

onMounted(async () => {
  try {
    const res = await axios.get('/products/list')
    if (res.status === 200) {
      products.value = res.data
    } else {
      console.error('获取商品失败:', res)
    }
  } catch (err) {
    console.error('获取商品失败:', err)
  }
})
const goOrderList = () => {
  router.push('/orders')
}
const addToOrder = (product) => {
  router.push({ path: '/order/create', query: { id: product.id } })
}
</script>
