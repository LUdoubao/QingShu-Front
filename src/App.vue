<template>
  <router-view />
  <!-- 智能助手组件 -->
<!--  <AssistantIcon />-->
<!--  <ChatWindow />-->
</template>
<script setup>
import { onMounted } from 'vue';
import { useStore } from 'vuex';
import { useAssistantStore } from './store/assistantStore';

// 在根组件中获取Vuex信息并传递给Pinia
onMounted(() => {
  // 这里是Vue组件上下文，一定能获取到Vuex
  const vuexStore = useStore();
  const assistantStore = useAssistantStore();
  
  // 将Vuex中的用户信息设置到Pinia中
  if (vuexStore.state.user) {
    assistantStore.setUserInfo(vuexStore.state.user);
  } else {
    console.warn('Vuex中未找到用户信息，可能未登录');
  }
});
</script>
<style scoped>
#app {
  min-height: 100vh;
  position: relative; /* 确保助手组件可基于根元素定位 */
}
.toast-container {
  position: fixed;
  top: 20%;
  left: 50%;
  transform: translateX(-50%);
  z-index: 9999;
  background-color: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 12px 24px;
  border-radius: 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  animation: toast-fadein 0.3s, toast-fadeout 0.3s 2.7s;
  animation-fill-mode: forwards;
}

@keyframes toast-fadein {
  from { opacity: 0; transform: translateX(-50%) translateY(-20px); }
  to { opacity: 1; transform: translateX(-50%) translateY(0); }
}

@keyframes toast-fadeout {
  from { opacity: 1; transform: translateX(-50%) translateY(0); }
  to { opacity: 0; transform: translateX(-50%) translateY(-20px); }
}
</style>