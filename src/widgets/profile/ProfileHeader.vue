<template>
  <div class="profile-header">
    <div class="profile-header__hero">
      <img :src="bgUrl" :alt="displayName" class="profile-header__cover" />
      <div class="profile-header__overlay"></div>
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
        <p class="profile-header__eyebrow">个人主页</p>
        <h1>{{ displayName }}</h1>
        <p class="profile-header__handle">@{{ username || "qing_user" }}</p>
        <div class="profile-header__signature">{{ signature || "这个人还没有留下个人签名。" }}</div>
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
  overflow: hidden;
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-2xl);
  background: var(--ds-color-bg-surface);
  box-shadow: var(--ds-shadow-md);
}

.profile-header__hero {
  position: relative;
  height: 240px;
}

.profile-header__cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.profile-header__overlay {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(15, 23, 42, 0.12) 0%, rgba(15, 23, 42, 0.56) 100%);
}

.profile-header__back,
.profile-header__settings {
  position: absolute;
  top: 1rem;
  z-index: 1;
  width: 2.5rem;
  height: 2.5rem;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.34);
  color: var(--ds-color-text-inverse);
}

.profile-header__back {
  left: 1rem;
}

.profile-header__settings {
  right: 1rem;
}

.profile-header__content {
  display: grid;
  gap: 1rem;
  padding: 1.5rem;
}

.profile-header__avatar-wrap {
  margin-top: -4.5rem;
  position: relative;
  z-index: 1;
}

.profile-header__avatar {
  width: 6.5rem;
  height: 6.5rem;
  border-radius: 999px;
  border: 4px solid var(--ds-color-bg-elevated);
  object-fit: cover;
  box-shadow: var(--ds-shadow-md);
}

.profile-header__eyebrow {
  margin: 0;
  color: var(--ds-color-brand-secondary);
  font-size: 0.75rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.profile-header__info h1 {
  margin: 0.4rem 0 0;
  font-size: clamp(1.8rem, 1.6rem + 0.8vw, 2.5rem);
  color: var(--ds-color-text-primary);
}

.profile-header__handle {
  margin: 0.4rem 0 0;
  color: var(--ds-color-text-muted);
}

.profile-header__signature {
  margin-top: 0.9rem;
  color: var(--ds-color-text-secondary);
  line-height: 1.7;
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
