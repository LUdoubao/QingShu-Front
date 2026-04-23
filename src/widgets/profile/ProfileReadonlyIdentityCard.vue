<template>
  <DsCard title="账号信息" description="这些字段在当前链路中仅用于展示，不提供编辑入口。">
    <div class="profile-readonly-identity-card">
      <div class="profile-readonly-identity-card__row">
        <span>账号</span>
        <strong>@{{ username || "unknown_user" }}</strong>
      </div>
      <div class="profile-readonly-identity-card__row">
        <span>邮箱</span>
        <strong>{{ email || "未绑定邮箱" }}</strong>
      </div>
    </div>
  </DsCard>
</template>

<script setup lang="ts">
import { DsCard } from "@/design-system";

withDefaults(
  defineProps<{
    username?: string;
    email?: string;
  }>(),
  {
    username: "",
    email: ""
  }
);
</script>

<style scoped>
.profile-readonly-identity-card {
  display: grid;
  gap: var(--ds-space-3);
}

.profile-readonly-identity-card__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
}

.profile-readonly-identity-card__row span {
  color: var(--ds-color-text-secondary);
}
</style>
