<template>
  <div v-if="shouldShow" class="global-bottom-nav">
    <router-link to="/quotes" class="global-bottom-nav__item">
      <i class="iconfont icon-faxian1"></i>
      <span>发现</span>
    </router-link>
    <router-link to="/followFeed" class="global-bottom-nav__item">
      <i class="iconfont icon-faxian"></i>
      <span>动态</span>
    </router-link>
    <router-link to="/quotes/create" class="global-bottom-nav__create">
      <i class="iconfont icon-xinzeng"></i>
    </router-link>
    <router-link to="/notifications" class="global-bottom-nav__item global-bottom-nav__item--badge">
      <i class="iconfont icon-tongzhi"></i>
      <span v-if="notificationBadge.totalUnreadCount.value > 0" class="global-bottom-nav__badge">
        {{ notificationBadge.totalUnreadCount.value > 99 ? "99+" : notificationBadge.totalUnreadCount.value }}
      </span>
      <span>消息</span>
    </router-link>
    <router-link :to="currentUserId ? `/user/profile/${currentUserId}` : '/login'" class="global-bottom-nav__item">
      <i class="iconfont icon-iconuser"></i>
      <span>我的</span>
    </router-link>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { useGlobalNavigationState } from "@/features/global-navigation/useGlobalNavigationState";

const route = useRoute();
const { currentUserId, notificationBadge } = useGlobalNavigationState();

const shouldShow = computed(() => route.path !== "/");
</script>

<style scoped>
.global-bottom-nav {
  position: fixed;
  left: 0;
  right: 0;
  bottom: max(0.75rem, env(safe-area-inset-bottom));
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: space-around;
  width: min(calc(100% - 1rem), 28rem);
  height: 4.75rem;
  margin: 0 auto;
  border: 1px solid color-mix(in srgb, var(--ds-color-border-default) 88%, white);
  border-radius: var(--ds-radius-2xl);
  background: rgba(255, 255, 255, 0.86);
  box-shadow: var(--ds-shadow-md);
  backdrop-filter: blur(18px);
}

.global-bottom-nav__item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.18rem;
  color: var(--ds-color-text-secondary);
  font-size: var(--ds-font-size-xs);
}

.global-bottom-nav__item.router-link-active {
  color: var(--ds-color-brand-primary);
}

.global-bottom-nav__create {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 3.25rem;
  height: 3.25rem;
  margin-top: -1.75rem;
  border-radius: 1.35rem;
  background: linear-gradient(135deg, var(--ds-color-brand-primary) 0%, var(--ds-color-brand-secondary) 100%);
  color: white;
  box-shadow: 0 18px 34px rgba(47, 103, 246, 0.22);
}

.global-bottom-nav__badge {
  position: absolute;
  top: -0.25rem;
  right: -0.875rem;
  min-width: 1.25rem;
  height: 1.25rem;
  padding: 0 0.25rem;
  border-radius: 999px;
  background: var(--ds-color-danger);
  color: var(--ds-color-text-inverse);
  font-size: 0.625rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

@media (min-width: 768px) {
  .global-bottom-nav {
    display: none;
  }
}
</style>
