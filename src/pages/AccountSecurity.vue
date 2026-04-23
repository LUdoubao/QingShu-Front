<template>
  <div class="auth-page-shell">
    <div class="auth-page-shell__header">
      <button type="button" @click="router.back()">
        <i class="iconfont icon-fanhui1"></i>
        <span>Back</span>
      </button>
      <h1>Account Security</h1>
      <span></span>
    </div>

    <div class="auth-page-shell__content">
      <AccountSecurityScene @open-email="router.push('/user/updateEmail')" @open-password="router.push('/user/changePwd')" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";
import AccountSecurityScene from "@/widgets/auth/AccountSecurityScene.vue";

const router = useRouter();
</script>

<style scoped>
.auth-page-shell {
  min-height: 100vh;
  background: var(--ds-color-bg-app);
}

.auth-page-shell__header {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem;
  border-bottom: 1px solid var(--ds-color-border-default);
  background: white;
}

.auth-page-shell__header h1 {
  margin: 0;
}

.auth-page-shell__header button {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  border: none;
  background: transparent;
  color: var(--ds-color-text-secondary);
}

.auth-page-shell__content {
  max-width: 720px;
  margin: 0 auto;
  padding: 1.5rem 1rem;
}
</style>
