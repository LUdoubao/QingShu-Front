<template>
  <DsModal :open="modelValue" title="账号安全" @close="$emit('update:modelValue', false)">
    <AccountSecurityScene @open-email="showEmail = true" @open-password="showPassword = true" />
  </DsModal>

  <DsModal :open="showEmail" title="更新邮箱" @close="showEmail = false">
    <EmailUpdateScene show-cancel @success="showEmail = false" @cancel="showEmail = false" />
  </DsModal>

  <DsModal :open="showPassword" title="修改密码" @close="showPassword = false">
    <PasswordChangeScene show-cancel @success="showPassword = false" @cancel="showPassword = false" />
  </DsModal>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { DsModal } from "@/design-system";
import AccountSecurityScene from "@/widgets/auth/AccountSecurityScene.vue";
import EmailUpdateScene from "@/widgets/auth/EmailUpdateScene.vue";
import PasswordChangeScene from "@/widgets/auth/PasswordChangeScene.vue";

defineProps<{
  modelValue: boolean;
}>();

defineEmits(["update:modelValue"]);

const showEmail = ref(false);
const showPassword = ref(false);
</script>
