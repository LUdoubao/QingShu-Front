<template>
  <AuthLayout
    title="账号登录"
    subtitle="书写温柔，步履不停。"
    description="使用您的账号继续进入阅读流。"
  >
    <form class="auth-scene" @submit.prevent="state.submit">
      <AuthField
        label="用户名"
        v-model="state.username.value"
        tone="light"
        placeholder="请输入用户名"
        autocomplete="username"
        :error="state.error.value"
        @update:modelValue="state.clearError"
      />

      <AuthField
        label="密码"
        v-model="state.password.value"
        tone="light"
        :type="state.showPassword.value ? 'text' : 'password'"
        placeholder="请输入密码"
        autocomplete="current-password"
        toggleable
        @toggle-visibility="state.showPassword.value = !state.showPassword.value"
        @update:modelValue="state.clearError"
      />

      <div class="auth-scene__row">
        <router-link to="/forgot-password">忘记密码？</router-link>
        <router-link to="/register">创建账号</router-link>
      </div>

      <DsButton
        label="登录"
        block
        :busy="state.loading.value"
        :disabled="!state.isFormValid.value"
        @click="state.submit"
      />
    </form>
  </AuthLayout>
</template>

<script setup lang="ts">
import { DsButton } from "@/design-system";
import AuthLayout from "./AuthLayout.vue";
import AuthField from "./AuthField.vue";
import { useLoginState } from "@/features/auth/useLoginState";

const state = useLoginState();
</script>

<style scoped>
.auth-scene {
  display: grid;
  gap: var(--ds-space-4);
}

.auth-scene__row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--ds-space-4);
  font-size: var(--ds-font-size-sm);
  color: var(--ds-color-text-secondary);
}

.auth-scene__row a {
  color: var(--ds-color-brand-primary);
  text-decoration: none;
  font-weight: var(--ds-font-weight-medium);
  transition: color var(--ds-motion-fast) var(--ds-ease-standard);
}

.auth-scene__row a:hover {
  color: var(--ds-color-brand-primary-hover);
  text-decoration: underline;
}

.auth-scene__row a:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--ds-color-focus-ring);
  border-radius: var(--ds-radius-sm);
}
</style>
