<template>
  <section class="auth-panel">
    <header class="auth-panel__header">
      <h2>修改密码</h2>
      <p>修改密码后，当前登录态会重新校验，请使用新密码继续登录。</p>
    </header>

    <form class="auth-panel__form" @submit.prevent="handleSubmit">
      <AuthField
        label="当前密码"
        v-model="state.form.oldPassword"
        tone="light"
        type="password"
        placeholder="输入当前密码"
        :error="state.errors.oldPassword"
      />

      <AuthField
        label="新密码"
        v-model="state.form.newPassword"
        tone="light"
        type="password"
        placeholder="8-20 位，需包含字母和数字"
        :error="state.errors.newPassword"
      />

      <div v-if="state.passwordStrength.value.text" class="auth-panel__strength">
        <span>密码强度</span>
        <strong :class="`auth-panel__strength--${state.passwordStrength.value.level}`">
          {{ state.passwordStrength.value.text }}
        </strong>
      </div>

      <AuthField
        label="确认新密码"
        v-model="state.form.confirmNewPassword"
        tone="light"
        type="password"
        placeholder="再次输入新密码"
        :error="state.errors.confirmNewPassword"
      />

      <div class="auth-panel__actions">
        <DsButton
          label="更新密码"
          block
          :busy="state.loading.value"
          :disabled="!state.isFormValid.value"
          @click="handleSubmit"
        />
        <DsButton
          v-if="showCancel"
          label="取消"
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
  color: var(--ds-color-warning);
}

.auth-panel__strength--strong {
  color: var(--ds-color-success);
}
</style>
