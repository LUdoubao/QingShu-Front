<template>
  <section class="auth-panel">
    <header class="auth-panel__header">
      <h2>Change Password</h2>
      <p>After updating your password, the current session will be cleared and you will sign in again.</p>
    </header>

    <form class="auth-panel__form" @submit.prevent="handleSubmit">
      <AuthField
        label="Current Password"
        v-model="state.form.oldPassword"
        tone="light"
        type="password"
        placeholder="Enter current password"
        :error="state.errors.oldPassword"
      />

      <AuthField
        label="New Password"
        v-model="state.form.newPassword"
        tone="light"
        type="password"
        placeholder="8-20 characters with letters and numbers"
        :error="state.errors.newPassword"
      />

      <div v-if="state.passwordStrength.value.text" class="auth-panel__strength">
        <span>Password Strength</span>
        <strong :class="`auth-panel__strength--${state.passwordStrength.value.level}`">
          {{ state.passwordStrength.value.text }}
        </strong>
      </div>

      <AuthField
        label="Confirm Password"
        v-model="state.form.confirmNewPassword"
        tone="light"
        type="password"
        placeholder="Repeat the new password"
        :error="state.errors.confirmNewPassword"
      />

      <div class="auth-panel__actions">
        <DsButton
          label="Update Password"
          block
          :busy="state.loading.value"
          :disabled="!state.isFormValid.value"
          @click="handleSubmit"
        />
        <DsButton
          v-if="showCancel"
          label="Cancel"
          block
          variant="secondary"
          @click="$emit('cancel')"
        />
      </div>
    </form>
  </section>
</template>

<script setup lang="ts">
import { DsButton } from "@/design-system";
import AuthField from "./AuthField.vue";
import { usePasswordChangeState } from "@/features/auth/usePasswordChangeState";

withDefaults(
  defineProps<{
    showCancel?: boolean;
  }>(),
  {
    showCancel: false
  }
);

const emit = defineEmits(["success", "cancel"]);
const state = usePasswordChangeState();

const handleSubmit = async () => {
  const success = await state.submit();
  if (success) {
    emit("success");
  }
};
</script>

<style scoped>
.auth-panel {
  display: grid;
  gap: 1.5rem;
}

.auth-panel__header h2,
.auth-panel__header p {
  margin: 0;
}

.auth-panel__header p {
  margin-top: 0.5rem;
  color: var(--ds-color-text-muted);
  line-height: 1.6;
}

.auth-panel__form,
.auth-panel__actions {
  display: grid;
  gap: 1rem;
}

.auth-panel__strength {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--ds-color-text-muted);
  font-size: 0.875rem;
}

.auth-panel__strength--weak {
  color: var(--ds-color-danger);
}

.auth-panel__strength--medium {
  color: #d97706;
}

.auth-panel__strength--strong {
  color: #16a34a;
}
</style>
