<template>
  <div>
    <h2>支付订单</h2>
    <button @click="pay">立即支付</button>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'
import axios from '@/api'

const route = useRoute()

const pay = async () => {
  await axios.post('/payments/pay', null, {
    params: {
      orderId: route.query.id,
      amount: route.query.amount,
      method: 'ALIPAY'
    }
  })
  alert('支付成功')
}
</script>
