<template>
  <div class="profile-stats-bar">
    <button class="profile-stats-bar__item" type="button" @click="$emit('select-tab', 'works')">
      <span>{{ workCount }}</span>
      <span>作品</span>
    </button>
    <button class="profile-stats-bar__item" type="button" @click="$emit('followers')">
      <span>{{ followerCount }}</span>
      <span>粉丝</span>
    </button>
    <button class="profile-stats-bar__item" type="button" @click="$emit('following')">
      <span>{{ followingCount }}</span>
      <span>关注</span>
    </button>
  </div>
</template>

<script setup lang="ts">
defineEmits(["followers", "following", "select-tab"]);

withDefaults(
  defineProps<{
    workCount?: number | string;
    followerCount?: number | string;
    followingCount?: number | string;
  }>(),
  {
    workCount: 0,
    followerCount: 0,
    followingCount: 0
  }
);
</script>

<style scoped>
.profile-stats-bar {
  display: flex;
  gap: 1rem;
  padding: 1rem 0;
}

.profile-stats-bar__item {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  border: none;
  background: transparent;
  color: var(--ds-color-text-secondary);
}

.profile-stats-bar__item span:first-child {
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--ds-color-text-primary);
}
</style>
