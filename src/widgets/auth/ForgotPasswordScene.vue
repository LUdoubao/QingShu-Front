<template>
  <AuthLayout
    title="重置密码"
    subtitle="找回您的账号访问权限。"
    description="先验证邮箱，然后设置新密码。"
  >
    <form class="auth-scene" @submit.prevent="handleSubmit">
      <AuthField
        label="邮箱"
        v-model="state.email.value"
        tone="light"
        placeholder="请输入邮箱地址"
        autocomplete="email"
      />

      <div class="auth-scene__code">
        <AuthField
          label="验证码"
          v-model="state.code.value"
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

      <template v-if="state.step.value === 2">
        <AuthField
          label="新密码"
          v-model="state.newPassword.value"
          tone="light"
          :type="state.showPassword.value ? 'text' : 'password'"
          placeholder="8-20个字符"
          autocomplete="new-password"
          toggleable
          @toggle-visibility="state.showPassword.value = !state.showPassword.value"
        />

        <AuthField
          label="确认密码"
          v-model="state.confirmPassword.value"
          tone="light"
          :type="state.showConfirmPassword.value ? 'text' : 'password'"
          placeholder="请再次输入新密码"
          autocomplete="new-password"
          :error="state.confirmPassword.value && !state.passwordsMatch.value ? '两次输入的密码不一致' : ''"
          toggleable
          @toggle-visibility="state.showConfirmPassword.value = !state.showConfirmPassword.value"
        />
      </template>

      <div v-if="state.error.value" class="auth-scene__error">{{ state.error.value }}</div>

      <DsButton
        :label="state.step.value === 1 ? '验证验证码' : '重置密码'"
        block
        :busy="state.loading.value"
        @click="handleSubmit"
      />

      <div class="auth-scene__row">
        <span>想起密码了？</span>
        <router-link to="/login">返回登录</router-link>
      </div>
    </form>
  </AuthLayout>
</template>

<script setup lang="ts">
import { DsButton } from "@/design-system";
import AuthLayout from "./AuthLayout.vue";
import AuthField from "./AuthField.vue";
import { useForgotPasswordState } from "@/features/auth/useForgotPasswordState";

const state = useForgotPasswordState();

const handleSubmit = async () => {
  if (state.step.value === 1) {
    await state.verify();
    return;
  }
  await state.submit();
};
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
