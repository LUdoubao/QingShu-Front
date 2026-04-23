<template>
  <section class="auth-panel">
    <header class="auth-panel__header">
      <h2>Update Email</h2>
      <p>Keep your account email up to date for recovery and notifications.</p>
    </header>

    <form class="auth-panel__form" @submit.prevent="handleSubmit">
      <AuthField
        label="Current Email"
        :model-value="state.currentEmail.value"
        tone="light"
        disabled
        placeholder="No email found"
      />

      <AuthField
        label="New Email"
        v-model="state.newEmail.value"
        tone="light"
        placeholder="Enter a new email"
        autocomplete="email"
        :error="state.emailError.value"
        @update:modelValue="state.validateEmail"
      />

      <div class="auth-panel__code">
        <AuthField
          label="Verification Code"
          v-model="state.verificationCode.value"
          tone="light"
          placeholder="Enter the code"
        />
        <DsButton
          :label="state.countdown.value > 0 ? `${state.countdown.value}s` : 'Send Code'"
          variant="secondary"
          :busy="state.sendingCode.value || state.checkingEmail.value"
          :disabled="!state.isEmailValid.value"
          @click="state.sendCode"
        />
      </div>

      <div class="auth-panel__actions">
        <DsButton
          label="Save Email"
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
import { onMounted } from "vue";
import { DsButton } from "@/design-system";
import AuthField from "./AuthField.vue";
import { useEmailUpdateState } from "@/features/auth/useEmailUpdateState";

withDefaults(
  defineProps<{
    showCancel?: boolean;
  }>(),
  {
    showCancel: false
  }
);

const emit = defineEmits(["success", "cancel"]);
const state = useEmailUpdateState();

const handleSubmit = async () => {
  const success = await state.submit();
  if (success) {
    emit("success");
  }
};

onMounted(() => {
  state.loadCurrentEmail();
});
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
.auth-panel__actions,
.auth-panel__code {
  display: grid;
  gap: 1rem;
}

@media (min-width: 640px) {
  .auth-panel__code {
    grid-template-columns: 1fr auto;
    align-items: end;
  }
}
</style>
