<template>
  <!-- 移动端底部导航 - 仅在非首页且屏幕较小时显示 -->
  <div v-if="shouldShow" class="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50">
    <div class="flex justify-around items-center h-16">
      
      <router-link to="/quotes" class="nav-item flex flex-col items-center justify-center text-gray-500 hover:text-amber-500 transition-colors">
        <i class="iconfont icon-faxian1 text-xl"></i>
        <span class="text-xs mt-1">发现</span>
      </router-link>
      <router-link to="/followFeed" class="nav-item flex flex-col items-center justify-center text-gray-500 hover:text-amber-500 transition-colors">
        <i class="iconfont icon-faxian text-xl"></i>
        <span class="text-xs mt-1">动态</span>
      </router-link>
      <router-link to="/quotes/create" class="flex items-center justify-center w-12 h-12 bg-amber-500 rounded-full -mt-6 text-white shadow-lg">
        <i class="iconfont icon-xinzeng text-xl"></i>
      </router-link>
      <router-link to="/notifications" class="nav-item flex flex-col items-center justify-center text-gray-500 hover:text-amber-500 transition-colors">
        <i class="iconfont icon-tongzhi text-xl"></i>
        <span class="text-xs mt-1">消息</span>
      </router-link>
      <router-link :to="`/user/profile/${store.state.user?.id}`" class="nav-item flex flex-col items-center justify-center  text-gray-500 hover:text-amber-500 transition-colors">
        <i class="iconfont icon-iconuser text-xl"></i>
        <span class="text-xs mt-1">我的</span>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'
import { computed } from 'vue'
import { useStore } from 'vuex'
const route = useRoute()
const store = useStore()
// 计算是否应该显示底部导航（非首页且是移动端视图）
const shouldShow = computed(() => {
  // 首页路径不显示
  return route.path !== '/'
})

</script>

<style scoped>
/* 为底部导航留出空间 */
body {
  padding-bottom: 4rem;
}

/* 为普通导航项添加活跃状态样式 */
.nav-item.router-link-exact-active {
  color: #f59e0b !important;
}

/* 中间按钮的样式和动画效果 */
.create-button {
  transition: transform 0.2s ease;
}
.create-button:hover {
  transform: scale(1.05);
}

/* 确保中间按钮的图标在任何状态下都保持白色 */
.create-button .iconfont {
  color: white !important;
}

/* 确保激活状态下的图标也会变色 */
.nav-item.router-link-exact-active .iconfont {
  color: #f59e0b !important;
}
</style>
