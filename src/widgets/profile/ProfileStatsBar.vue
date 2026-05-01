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
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.875rem;
  padding: 0.5rem 0 1rem;
}

.profile-stats-bar__item {
  display: grid;
  justify-items: start;
  gap: 0.25rem;
  padding: 1rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: color-mix(in srgb, var(--ds-color-bg-muted) 72%, white);
  color: var(--ds-color-text-secondary);
}

.profile-stats-bar__item span:first-child {
  font-size: 1.35rem;
  font-weight: 700;
  color: var(--ds-color-text-primary);
}
</style>
