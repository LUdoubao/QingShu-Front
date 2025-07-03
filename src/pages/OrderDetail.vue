<template>
  <div v-if="order">
    <h2>订单详情</h2>
    <div class="order-info">
      <p><strong>订单编号：</strong> {{ order.id }}</p>
      <p><strong>商品ID：</strong> {{ order.productId }}</p>
      <p><strong>数量：</strong> {{ order.count }}</p>
      <p><strong>总金额：</strong> ¥{{ order.totalAmount }}</p>
      <p><strong>状态：</strong> {{ order.status }}</p>
    </div>
    
    <!-- 支付按钮（仅当订单未支付时显示） -->
    <button 
      v-if="order.status === 'PENDING'" 
      @click="handlePayment"
      class="pay-button"
    >
      立即支付
    </button>
    
    <button @click="goBack">返回列表</button>
  </div>
  <div v-else>
    <p>加载中...</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from '@/api'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const order = ref(null)

onMounted(async () => {
  // 从路由参数获取订单ID
  const orderId = route.params.orderId
  // 获取订单详情
  const res = await axios.get(`/order/detail/${orderId}`)
  order.value = res.data
})

// 处理支付
const handlePayment = async () => {
  try {
    // 调用支付接口
    const res = await axios.post('/payment/pay', {
      orderId: order.value.id,
      amount: order.value.totalAmount,
      paymentMethod: 'ALIPAY'
    })
    console.log("res--",res);
    
    // 支付成功处理
    if (res.data.code === 200) {
        alert('支付成功！')
        // 更新订单状态
        order.value.status = 'PAID'
    } else {
        alert(`支付失败: ${res.data.message}`)
    }
  } catch (error) {
    console.error('支付请求失败:', error)
    alert('支付请求失败，请重试')
  }
}

// 返回订单列表
const goBack = () => {
  router.push('/orders')
}
</script>

<style scoped>
.order-info {
  padding: 20px;
  border: 1px solid #eee;
  margin-bottom: 20px;
}
.pay-button {
  background-color: #4CAF50;
  color: white;
  padding: 10px 20px;
  margin-right: 10px;
}
</style>