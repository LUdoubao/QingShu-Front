<template>
  <DsModal :open="modelValue" title="Account Security" @close="$emit('update:modelValue', false)">
    <AccountSecurityScene
      @open-email="showEmail = true"
      @open-password="showPassword = true"
    />
  </DsModal>
  <EmailFormModal v-model="showEmail" />
  <ChangePasswordModal v-model="showPassword" />
</template>

<script setup lang="ts">
import { ref } from "vue";
import { DsModal } from "@/design-system";
import AccountSecurityScene from "@/widgets/auth/AccountSecurityScene.vue";
import EmailFormModal from "@/components/EmailFormModal.vue";
import ChangePasswordModal from "@/components/ChangePasswordModal.vue";

defineProps<{
  modelValue: boolean;
}>();

defineEmits(["update:modelValue"]);

const showEmail = ref(false);
const showPassword = ref(false);
</script>
