<template>
  <DsCard class="profile-edit-summary-card">
    <div class="profile-edit-summary-card__cover">
      <img :src="bgUrl" :alt="displayName" />
    </div>

    <div class="profile-edit-summary-card__content">
      <img :src="avatarUrl" :alt="displayName" class="profile-edit-summary-card__avatar" />
      <div>
        <h3>{{ displayName || "未命名用户" }}</h3>
        <p>@{{ username || "unknown_user" }}</p>
        <span>{{ signature || "暂无个性签名" }}</span>
      </div>
    </div>
  </DsCard>
</template>

<script setup lang="ts">
import { DsCard } from "@/design-system";

withDefaults(
  defineProps<{
    bgUrl?: string;
    avatarUrl?: string;
    displayName?: string;
    username?: string;
    signature?: string;
  }>(),
  {
    bgUrl: "/images/default-avatar.jpg",
    avatarUrl: "/images/default-avatar.jpg",
    displayName: "",
    username: "",
    signature: ""
  }
);
</script>

<style scoped>
.profile-edit-summary-card {
  overflow: hidden;
  padding: 0;
}

.profile-edit-summary-card__cover {
  aspect-ratio: 16 / 5;
  overflow: hidden;
}

.profile-edit-summary-card__cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.profile-edit-summary-card__content {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: var(--ds-space-4);
  padding: var(--ds-space-5);
}

.profile-edit-summary-card__avatar {
  width: 5rem;
  height: 5rem;
  margin-top: calc(var(--ds-space-6) * -1);
  border-radius: 999px;
  border: 3px solid white;
  object-fit: cover;
  box-shadow: var(--ds-shadow-sm);
}

.profile-edit-summary-card__content h3,
.profile-edit-summary-card__content p,
.profile-edit-summary-card__content span {
  display: block;
  margin: 0;
}

.profile-edit-summary-card__content p,
.profile-edit-summary-card__content span {
  color: var(--ds-color-text-secondary);
}

.profile-edit-summary-card__content span {
  margin-top: var(--ds-space-2);
}
</style>
