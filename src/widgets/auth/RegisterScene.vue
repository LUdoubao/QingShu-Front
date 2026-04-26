<template>
  <AuthLayout
    title="创建账号"
    subtitle="加入静谧的书写空间。"
    description="通过验证码注册，开始构建您的文库。"
  >
    <form class="auth-scene" @submit.prevent="state.submit">
      <AuthField
        label="用户名"
        v-model="state.username.value"
        tone="light"
        placeholder="支持字母、数字或下划线"
        autocomplete="username"
        hint="仅支持字母、数字和下划线"
      />

      <AuthField
        label="邮箱"
        v-model="state.email.value"
        tone="light"
        placeholder="请输入邮箱地址"
        autocomplete="email"
      />

      <AuthField
        label="密码"
        v-model="state.password.value"
        tone="light"
        :type="state.showPassword.value ? 'text' : 'password'"
        placeholder="8-20个字符"
        autocomplete="new-password"
        hint="请使用8-20个字符"
        toggleable
        @toggle-visibility="state.showPassword.value = !state.showPassword.value"
      />

      <AuthField
        label="确认密码"
        v-model="state.confirmPassword.value"
        tone="light"
        :type="state.showConfirmPassword.value ? 'text' : 'password'"
        placeholder="请再次输入密码"
        autocomplete="new-password"
        :error="state.confirmPassword.value && !state.passwordsMatch.value ? '两次输入的密码不一致' : ''"
        toggleable
        @toggle-visibility="state.showConfirmPassword.value = !state.showConfirmPassword.value"
      />

      <div class="auth-scene__code">
        <AuthField
          label="验证码"
          v-model="state.verificationCode.value"
          tone="light"
          placeholder="请输入验证码"
        />
        <DsButton
          :label="state.countdown.value > 0 ? `${state.countdown.value}秒` : '发送验证码'"
          variant="secondary"
          :busy="state.sendingCode.value"
          :disabled="!state.canSendCode.value"
          @click="state.sendCode"
        />
      </div>

      <div v-if="state.error.value" class="auth-scene__error">{{ state.error.value }}</div>

      <DsButton
        label="注册"
        block
        :busy="state.loading.value"
        :disabled="!state.isFormValid.value"
        @click="state.submit"
      />

      <div class="auth-scene__row">
        <span>已有账号？</span>
        <router-link to="/login">立即登录</router-link>
      </div>
    </form>
  </AuthLayout>
</template>

<script setup lang="ts">
import { DsButton } from "@/design-system";
import AuthLayout from "./AuthLayout.vue";
import AuthField from "./AuthField.vue";
import { useRegisterState } from "@/features/auth/useRegisterState";

const state = useRegisterState();
</script>

<style scoped>
.auth-scene {
  display: grid;
  gap: var(--ds-space-4);
}

.auth-scene__code {
  display: grid;
  gap: var(--ds-space-3);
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

.auth-scene__error {
  color: var(--ds-color-danger);
  font-size: var(--ds-font-size-sm);
  padding: var(--ds-space-2) var(--ds-space-3);
  background: color-mix(in srgb, var(--ds-color-danger) 8%, transparent);
  border-radius: var(--ds-radius-md);
  border-left: 3px solid var(--ds-color-danger);
}

@media (min-width: 640px) {
  .auth-scene__code {
    grid-template-columns: 1fr auto;
    align-items: end;
  }
}
</style>
