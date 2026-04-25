<template>
  <AuthLayout
    title="Reset Password"
    subtitle="Recover access to your account."
    description="Verify your email first, then set a new password."
  >
    <form class="auth-scene" @submit.prevent="handleSubmit">
      <AuthField
        label="Email"
        v-model="state.email.value"
        tone="light"
        placeholder="Enter your email"
        autocomplete="email"
      />

      <div class="auth-scene__code">
        <AuthField
          label="Verification Code"
          v-model="state.code.value"
          tone="light"
          placeholder="Enter the code"
        />
        <DsButton
          :label="state.countdown.value > 0 ? `${state.countdown.value}s` : 'Send Code'"
          variant="secondary"
          :busy="state.sendingCode.value"
          :disabled="!state.canSendCode.value"
          @click="state.sendCode"
        />
      </div>

      <template v-if="state.step.value === 2">
        <AuthField
          label="New Password"
          v-model="state.newPassword.value"
          tone="light"
          :type="state.showPassword.value ? 'text' : 'password'"
          placeholder="8-20 characters"
          autocomplete="new-password"
          toggleable
          @toggle-visibility="state.showPassword.value = !state.showPassword.value"
        />

        <AuthField
          label="Confirm Password"
          v-model="state.confirmPassword.value"
          tone="light"
          :type="state.showConfirmPassword.value ? 'text' : 'password'"
          placeholder="Repeat the new password"
          autocomplete="new-password"
          :error="state.confirmPassword.value && !state.passwordsMatch.value ? 'Passwords do not match' : ''"
          toggleable
          @toggle-visibility="state.showConfirmPassword.value = !state.showConfirmPassword.value"
        />
      </template>

      <div v-if="state.error.value" class="auth-scene__error">{{ state.error.value }}</div>

      <DsButton
        :label="state.step.value === 1 ? 'Verify Code' : 'Reset Password'"
        block
        :busy="state.loading.value"
        @click="handleSubmit"
      />

      <div class="auth-scene__row">
        <span>Remembered your password?</span>
        <router-link to="/login">Back to sign in</router-link>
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
  gap: 1rem;
}

.auth-scene__code {
  display: grid;
  gap: 0.75rem;
}

.auth-scene__row {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  font-size: 0.875rem;
  color: var(--ds-color-text-secondary);
}

.auth-scene__row a {
  color: var(--ds-color-brand-primary);
}

.auth-scene__error {
  color: var(--ds-color-danger);
  font-size: 0.875rem;
}

@media (min-width: 640px) {
  .auth-scene__code {
    grid-template-columns: 1fr auto;
    align-items: end;
  }
}
</style>
