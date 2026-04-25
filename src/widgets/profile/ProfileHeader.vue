<template>
  <div class="profile-header">
    <div class="profile-header__hero">
      <img :src="bgUrl" :alt="displayName" class="profile-header__cover" />
      <button v-if="showBack" class="profile-header__back" type="button" @click="$emit('back')">
        <i class="iconfont icon-fanhui1"></i>
      </button>
      <button v-if="showSettings" class="profile-header__settings" type="button" @click="$emit('settings')">
        <i class="iconfont icon-shezhi"></i>
      </button>
    </div>

    <div class="profile-header__content">
      <div class="profile-header__avatar-wrap">
        <img :src="avatarUrl" :alt="displayName" class="profile-header__avatar" />
      </div>
      <div class="profile-header__info">
        <h1>{{ displayName }}</h1>
        <p>@{{ username || "unknown_user" }}</p>
        <div class="profile-header__signature">{{ signature || "暂无个性签名" }}</div>
      </div>
      <div class="profile-header__actions">
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineEmits(["back", "settings"]);

withDefaults(
  defineProps<{
    bgUrl?: string;
    avatarUrl?: string;
    displayName?: string;
    username?: string;
    signature?: string;
    showBack?: boolean;
    showSettings?: boolean;
  }>(),
  {
    bgUrl: "/images/default-avatar.jpg",
    avatarUrl: "/images/default-avatar.jpg",
    displayName: "用户",
    username: "",
    signature: "",
    showBack: false,
    showSettings: false
  }
);
</script>

<style scoped>
.profile-header {
  background: var(--ds-color-bg-surface);
  border-radius: var(--ds-radius-xl);
  overflow: hidden;
  box-shadow: var(--ds-shadow-sm);
}

.profile-header__hero {
  position: relative;
  height: 220px;
}

.profile-header__cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.profile-header__back,
.profile-header__settings {
  position: absolute;
  top: 1rem;
  width: 2rem;
  height: 2rem;
  border: none;
  border-radius: 999px;
  background: color-mix(in srgb, var(--ds-color-bg-overlay) 60%, transparent);
  color: var(--ds-color-text-inverse);
}

.profile-header__back { left: 1rem; }
.profile-header__settings { right: 1rem; }

.profile-header__content {
  display: grid;
  gap: 1rem;
  padding: 1.25rem;
}

.profile-header__avatar-wrap {
  margin-top: -4rem;
}

.profile-header__avatar {
  width: 6rem;
  height: 6rem;
  border-radius: 999px;
  border: 4px solid var(--ds-color-bg-surface);
  object-fit: cover;
  box-shadow: var(--ds-shadow-sm);
}

.profile-header__info h1 {
  margin: 0;
  font-size: 1.5rem;
  color: var(--ds-color-text-primary);
}

.profile-header__info p {
  margin: 0.25rem 0 0;
  color: var(--ds-color-text-muted);
}

.profile-header__signature {
  margin-top: 0.75rem;
  color: var(--ds-color-text-secondary);
}

.profile-header__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

@media (min-width: 768px) {
  .profile-header__content {
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: end;
  }
}
</style>
