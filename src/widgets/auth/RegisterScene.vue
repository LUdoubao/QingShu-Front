<template>
  <AuthLayout
    title="Create Account"
    subtitle="Join the quiet writing space."
    description="Register with a verification code and start building your library."
  >
    <form class="auth-scene" @submit.prevent="state.submit">
      <AuthField
        label="Username"
        v-model="state.username.value"
        tone="light"
        placeholder="Letters, numbers or underscore"
        autocomplete="username"
        hint="Only letters, numbers and underscore are supported."
      />

      <AuthField
        label="Email"
        v-model="state.email.value"
        tone="light"
        placeholder="Enter your email"
        autocomplete="email"
      />

      <AuthField
        label="Password"
        v-model="state.password.value"
        tone="light"
        :type="state.showPassword.value ? 'text' : 'password'"
        placeholder="8-20 characters"
        autocomplete="new-password"
        hint="Use 8-20 characters."
        toggleable
        @toggle-visibility="state.showPassword.value = !state.showPassword.value"
      />

      <AuthField
        label="Confirm Password"
        v-model="state.confirmPassword.value"
        tone="light"
        :type="state.showConfirmPassword.value ? 'text' : 'password'"
        placeholder="Repeat the password"
        autocomplete="new-password"
        :error="state.confirmPassword.value && !state.passwordsMatch.value ? 'Passwords do not match' : ''"
        toggleable
        @toggle-visibility="state.showConfirmPassword.value = !state.showConfirmPassword.value"
      />

      <div class="auth-scene__code">
        <AuthField
          label="Verification Code"
          v-model="state.verificationCode.value"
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

      <div v-if="state.error.value" class="auth-scene__error">{{ state.error.value }}</div>

      <DsButton
        label="Register"
        block
        :busy="state.loading.value"
        :disabled="!state.isFormValid.value"
        @click="state.submit"
      />

      <div class="auth-scene__row">
        <span>Already have an account?</span>
        <router-link to="/login">Sign in</router-link>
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
