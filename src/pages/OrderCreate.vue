<template>
  <div>
    <h2>创建订单</h2>
    <label>数量：</label>
    <input v-model="count" type="number" />
    <button @click="create">下单</button>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from '@/api'
import { useRoute, useRouter } from 'vue-router'

const count = ref(1)
const route = useRoute()
const router = useRouter()

const create = async () => {
  const res = await axios.post('/order/create', {
    productId: route.query.id,
    count: count.value,
    userId: 1
  })
  router.push('/orders')
}
</script>
