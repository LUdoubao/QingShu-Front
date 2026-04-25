<template>
  <AuthLayout
    title="Sign In"
    subtitle="Write softly, keep moving."
    description="Use your account to continue to the reading flow."
  >
    <form class="auth-scene" @submit.prevent="state.submit">
      <AuthField
        label="Username"
        v-model="state.username.value"
        tone="light"
        placeholder="Enter your username"
        autocomplete="username"
        :error="state.error.value"
        @update:modelValue="state.clearError"
      />

      <AuthField
        label="Password"
        v-model="state.password.value"
        tone="light"
        :type="state.showPassword.value ? 'text' : 'password'"
        placeholder="Enter your password"
        autocomplete="current-password"
        toggleable
        @toggle-visibility="state.showPassword.value = !state.showPassword.value"
        @update:modelValue="state.clearError"
      />

      <div class="auth-scene__row">
        <router-link to="/forgot-password">Forgot password?</router-link>
        <router-link to="/register">Create account</router-link>
      </div>

      <DsButton
        label="Sign In"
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
  gap: 1rem;
}

.auth-scene__row {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  font-size: 0.875rem;
}

.auth-scene__row a {
  color: var(--ds-color-brand-primary);
}
</style>
