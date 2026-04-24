<template>
  <section class="auth-panel">
    <header class="auth-panel__header">
      <h2>更新邮箱</h2>
      <p>保持邮箱信息最新，用于账号找回和通知提醒。</p>
    </header>

    <form class="auth-panel__form" @submit.prevent="handleSubmit">
      <AuthField
        label="当前邮箱"
        :model-value="state.currentEmail.value"
        tone="light"
        disabled
        placeholder="暂无已绑定邮箱"
      />

      <AuthField
        label="新邮箱"
        v-model="state.newEmail.value"
        tone="light"
        placeholder="输入新的邮箱地址"
        autocomplete="email"
        :error="state.emailError.value"
        @update:modelValue="state.validateEmail"
      />

      <div class="auth-panel__code">
        <AuthField
          label="验证码"
          v-model="state.verificationCode.value"
          tone="light"
          placeholder="输入邮箱验证码"
        />
        <DsButton
          :label="state.countdown.value > 0 ? `${state.countdown.value}s` : '发送验证码'"
          variant="secondary"
          :busy="state.sendingCode.value || state.checkingEmail.value"
          :disabled="!state.isEmailValid.value"
          @click="state.sendCode"
        />
      </div>

      <div class="auth-panel__actions">
        <DsButton
          label="保存邮箱"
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
