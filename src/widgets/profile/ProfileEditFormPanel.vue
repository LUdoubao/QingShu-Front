<template>
  <div class="profile-edit-form-panel">
    <slot name="avatarField" />
    <slot name="backgroundField" />

    <DsCard title="基础资料" description="昵称与个性签名会在你的个人主页和内容卡片中展示。">
      <div class="profile-edit-form-panel__fields">
        <DsInput
          :model-value="nickname"
          label="昵称"
          placeholder="请输入昵称"
          :hint="`${nickname.length}/16`"
          :invalid="Boolean(nicknameError)"
          :error-text="nicknameError"
          @update:modelValue="$emit('update:nickname', $event)"
        />

        <DsTextarea
          :model-value="signature"
          label="个性签名"
          placeholder="介绍一下你自己"
          :hint="`${signature.length}/100`"
          :error="Boolean(signatureError)"
          @update:modelValue="$emit('update:signature', $event)"
        />
      </div>
    </DsCard>
  </div>
</template>

<script setup lang="ts">
import { DsCard, DsInput, DsTextarea } from "@/design-system";

withDefaults(
  defineProps<{
    nickname?: string;
    signature?: string;
    nicknameError?: string;
    signatureError?: string;
  }>(),
  {
    nickname: "",
    signature: "",
    nicknameError: "",
    signatureError: ""
  }
);

defineEmits<{
  (event: "update:nickname", value: string): void;
  (event: "update:signature", value: string): void;
}>();
</script>

<style scoped>
.profile-edit-form-panel,
.profile-edit-form-panel__fields {
  display: grid;
  gap: var(--ds-space-4);
}
</style>
