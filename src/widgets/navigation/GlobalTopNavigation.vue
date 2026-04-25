<template>
  <nav v-if="visible" class="global-top-nav">
    <div class="global-top-nav__container">
      <div v-if="!isMobile" class="global-top-nav__desktop">
        <div class="global-top-nav__brand">
          <router-link to="/" class="global-top-nav__logo">青书</router-link>
          <div class="global-top-nav__links">
            <router-link
              v-for="link in desktopLinks"
              :key="link.to"
              :to="link.to"
              class="global-top-nav__link"
              active-class="global-top-nav__link--active"
            >
              <i class="iconfont" :class="link.icon"></i>
              <span>{{ link.label }}</span>
            </router-link>
            <router-link
              v-if="isAdmin"
              to="/quotes/verify"
              class="global-top-nav__link"
              active-class="global-top-nav__link--active"
            >
              <i class="iconfont icon-shenhe"></i>
              <span>审核</span>
            </router-link>
          </div>
        </div>

        <div class="global-top-nav__search">
          <div class="global-top-nav__search-box">
            <input
              v-model="searchPanel.keyword.value"
              type="text"
              placeholder="搜索你感兴趣的内容"
              @focus="searchPanel.openSearchPanel"
              @input="searchPanel.handleInput"
              @keydown.enter="searchPanel.performSearch()"
            />
            <button v-if="searchPanel.keyword.value" type="button" @click="searchPanel.clearKeyword">
              <i class="iconfont icon-guanbi"></i>
            </button>
            <button type="button" @click="searchPanel.performSearch()">
              <i class="iconfont icon-sousuo"></i>
            </button>
          </div>

          <div v-if="searchPanel.panelOpen.value" class="global-top-nav__search-panel">
            <GlobalSearchPanel
              :show-history="!searchPanel.searching.value && !searchPanel.hasSuggestions.value"
              :show-suggestions="!searchPanel.searching.value && searchPanel.hasSuggestions.value"
              :loading="searchPanel.historyLoading.value || searchPanel.suggestionLoading.value"
              :history="searchPanel.searchHistory.value"
              :suggestions="searchPanel.suggestions.value"
              @clear-history="searchPanel.showClearHistoryConfirm.value = true"
              @select-keyword="searchPanel.searchWithKeyword"
            />
          </div>
        </div>

        <div class="global-top-nav__actions">
          <div class="global-top-nav__action-group">
            <button class="global-top-nav__icon-btn" type="button" @click="notificationBadge.toggleNotifications">
              <i class="iconfont icon-tongzhi"></i>
              <span v-if="notificationBadge.totalUnreadCount.value > 0" class="global-top-nav__badge">
                {{ notificationBadge.totalUnreadCount.value > 99 ? "99+" : notificationBadge.totalUnreadCount.value }}
              </span>
            </button>
            <div v-if="notificationBadge.showNotifications.value" class="global-top-nav__notifications">
              <div class="global-top-nav__notifications-head">
                <h3>通知</h3>
                <button type="button" @click="notificationBadge.markAllAsRead">全部标记为已读</button>
              </div>
              <div v-if="notificationBadge.loadingNotifications.value" class="global-top-nav__empty">加载中...</div>
              <div v-else-if="!notificationBadge.notifications.value.length" class="global-top-nav__empty">没有新通知</div>
              <button
                v-for="notification in notificationBadge.notifications.value"
                :key="notification.id"
                class="global-top-nav__notification-item"
                :class="{ 'global-top-nav__notification-item--unread': notification.status === 'UNREAD' }"
                type="button"
                @click="notificationBadge.viewNotification(notification)"
              >
                <div class="global-top-nav__notification-title">{{ notification.title }}</div>
                <div class="global-top-nav__notification-time">{{ $formatDateTime(notification.createdTime) }}</div>
              </button>
              <router-link class="global-top-nav__notifications-footer" to="/notifications" @click="notificationBadge.showNotifications.value = false">
                查看所有通知
              </router-link>
            </div>
          </div>

          <router-link to="/chats" class="global-top-nav__icon-btn">
            <i class="iconfont icon-sixin1"></i>
            <span v-if="notificationBadge.unreadChatCount.value > 0" class="global-top-nav__badge">
              {{ notificationBadge.unreadChatCount.value > 99 ? "99+" : notificationBadge.unreadChatCount.value }}
            </span>
          </router-link>

          <div class="global-top-nav__action-group">
            <button class="global-top-nav__user-btn" type="button" @click="toggleUserMenu">
              <img :src="userAvatar" alt="用户头像" />
              <span>{{ displayName || "用户" }}</span>
            </button>
            <div v-if="showUserMenu" class="global-top-nav__user-menu">
              <div class="global-top-nav__user-info">
                <img :src="userAvatar" alt="用户头像" />
                <div>
                  <div>{{ displayName || "未命名用户" }}</div>
                  <div>{{ email }}</div>
                </div>
              </div>
              <button type="button" @click="toPersonalCenter(currentUserId)">个人主页</button>
              <button type="button" @click="logout">退出登录</button>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="global-top-nav__mobile">
        <button class="global-top-nav__icon-btn" type="button" @click="toggleMobileMenu">
          <i class="iconfont icon-liebiao"></i>
        </button>
        <router-link to="/" class="global-top-nav__mobile-logo">青书</router-link>
        <button class="global-top-nav__icon-btn" type="button" @click="goToSearch">
          <i class="iconfont icon-sousuo"></i>
        </button>
      </div>
    </div>

    <div
      v-if="isMobile"
      class="global-top-nav__mobile-overlay"
      :class="{ 'global-top-nav__mobile-overlay--open': mobileMenuOpen }"
      @click="toggleMobileMenu"
    ></div>

    <aside v-if="isMobile" class="global-top-nav__mobile-drawer" :class="{ 'global-top-nav__mobile-drawer--open': mobileMenuOpen }">
      <div class="global-top-nav__mobile-user">
        <img :src="userAvatar" alt="用户头像" />
        <div>
          <div>{{ displayName || "未登录" }}</div>
          <div>{{ email || "点击进入个人主页" }}</div>
        </div>
      </div>
      <button
        v-for="tab in mobileTabs"
        :key="tab.key"
        class="global-top-nav__mobile-link"
        type="button"
        @click="switchTab(tab.key)"
      >
        {{ tab.label }}
      </button>
      <button class="global-top-nav__mobile-link" type="button" @click="toPersonalCenter(currentUserId)">个人主页</button>
      <button class="global-top-nav__mobile-link" type="button" @click="logout">退出登录</button>
    </aside>

    <DsModal :open="searchPanel.showClearHistoryConfirm.value" title="清空搜索历史" @close="searchPanel.showClearHistoryConfirm.value = false">
      <p class="text-sm text-slate-600">确定清空所有搜索历史？</p>
      <template #footer>
        <div class="global-top-nav__modal-actions">
          <DsButton label="取消" variant="secondary" @click="searchPanel.showClearHistoryConfirm.value = false" />
          <DsButton label="确定" variant="danger" @click="searchPanel.clearSearchHistory" />
        </div>
      </template>
    </DsModal>
  </nav>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from "vue";
import { DsButton, DsModal } from "@/design-system";
import GlobalSearchPanel from "@/widgets/search/GlobalSearchPanel.vue";
import { useGlobalNavigationState } from "@/features/global-navigation/useGlobalNavigationState";

const props = withDefaults(
  defineProps<{
    visible?: boolean;
  }>(),
  {
    visible: true
  }
);

const {
  currentUserId,
  desktopLinks,
  displayName,
  email,
  goToSearch,
  isAdmin,
  isMobile,
  mobileMenuOpen,
  mobileTabs,
  notificationBadge,
  searchPanel,
  showUserMenu,
  toggleMobileMenu,
  toggleUserMenu,
  toPersonalCenter,
  switchTab,
  updateMobileState,
  userAvatar,
  logout
} = useGlobalNavigationState();

onMounted(() => {
  updateMobileState();
  window.addEventListener("resize", updateMobileState);
});

onUnmounted(() => {
  window.removeEventListener("resize", updateMobileState);
});
</script>

<style scoped>
.global-top-nav {
  position: relative;
  z-index: var(--ds-z-dropdown);
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--ds-color-bg-surface) 96%, white) 0%,
      color-mix(in srgb, var(--ds-color-bg-surface) 90%, var(--ds-color-bg-app)) 100%
    );
  border-bottom: 1px solid color-mix(in srgb, var(--ds-color-border-default) 84%, white);
  box-shadow: var(--ds-shadow-sm);
  backdrop-filter: blur(14px);
}

.global-top-nav__container {
  max-width: var(--ds-layout-container-content-wide);
  margin: 0 auto;
  padding: 0 clamp(var(--ds-layout-gutter-mobile), 3vw, var(--ds-layout-gutter-desktop));
}

.global-top-nav__desktop,
.global-top-nav__mobile {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 3.75rem;
  gap: 1rem;
}

.global-top-nav__brand,
.global-top-nav__links,
.global-top-nav__actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.global-top-nav__logo,
.global-top-nav__mobile-logo {
  font-size: 1.25rem;
  font-weight: var(--ds-font-weight-bold);
  letter-spacing: var(--ds-letter-spacing-tight);
  color: var(--ds-color-brand-primary);
}

.global-top-nav__logo {
  position: relative;
  padding-right: var(--ds-space-4);
}

.global-top-nav__logo::after {
  content: "";
  position: absolute;
  top: 50%;
  right: 0;
  width: 1px;
  height: 1rem;
  background: color-mix(in srgb, var(--ds-color-border-default) 72%, white);
  transform: translateY(-50%);
}

.global-top-nav__link {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  min-height: 2.25rem;
  padding: 0 var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  color: var(--ds-color-text-secondary);
  transition:
    background-color var(--ds-motion-fast) var(--ds-ease-standard),
    color var(--ds-motion-fast) var(--ds-ease-standard),
    transform var(--ds-motion-fast) var(--ds-ease-standard);
}

.global-top-nav__link:hover {
  background: color-mix(in srgb, var(--ds-color-bg-muted) 88%, white);
  color: var(--ds-color-text-primary);
}

.global-top-nav__link--active {
  color: var(--ds-color-brand-primary);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 8%, white);
}

.global-top-nav__search {
  position: relative;
  flex: 1;
  max-width: 42rem;
}

.global-top-nav__search-box {
  position: relative;
}

.global-top-nav__search-box input {
  width: 100%;
  min-height: 3rem;
  padding: 0 4.75rem 0 1.125rem;
  border: 1px solid color-mix(in srgb, var(--ds-color-border-default) 88%, white);
  border-radius: 999px;
  background: color-mix(in srgb, var(--ds-color-bg-muted) 72%, white);
  color: var(--ds-color-text-primary);
  transition:
    border-color var(--ds-motion-fast) var(--ds-ease-standard),
    box-shadow var(--ds-motion-fast) var(--ds-ease-standard),
    background-color var(--ds-motion-fast) var(--ds-ease-standard);
}

.global-top-nav__search-box input::placeholder {
  color: var(--ds-color-text-muted);
}

.global-top-nav__search-box input:focus {
  outline: none;
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 62%, white);
  background: var(--ds-color-bg-surface);
  box-shadow: 0 0 0 4px var(--ds-color-focus-ring);
}

.global-top-nav__search-box button {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  border: none;
  background: transparent;
  color: var(--ds-color-text-muted);
  cursor: pointer;
}

.global-top-nav__search-box button:first-of-type {
  right: 2.5rem;
}

.global-top-nav__search-box button:last-of-type {
  right: 0.75rem;
}

.global-top-nav__search-panel,
.global-top-nav__notifications,
.global-top-nav__user-menu {
  position: absolute;
  top: calc(100% + 0.5rem);
  right: 0;
  width: 22rem;
  background: var(--ds-color-bg-surface);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  box-shadow: var(--ds-shadow-md);
  overflow: hidden;
  z-index: var(--ds-z-dropdown);
}

.global-top-nav__icon-btn,
.global-top-nav__user-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-height: 2.5rem;
  min-width: 2.5rem;
  padding: 0 0.75rem;
  border: 1px solid transparent;
  border-radius: 999px;
  background: transparent;
  color: var(--ds-color-text-secondary);
  cursor: pointer;
  transition:
    background-color var(--ds-motion-fast) var(--ds-ease-standard),
    border-color var(--ds-motion-fast) var(--ds-ease-standard),
    color var(--ds-motion-fast) var(--ds-ease-standard),
    transform var(--ds-motion-fast) var(--ds-ease-standard);
}

.global-top-nav__icon-btn:hover,
.global-top-nav__user-btn:hover {
  background: color-mix(in srgb, var(--ds-color-bg-muted) 88%, white);
  border-color: color-mix(in srgb, var(--ds-color-border-default) 88%, white);
  color: var(--ds-color-text-primary);
  transform: translateY(-1px);
}

.global-top-nav__user-btn img,
.global-top-nav__mobile-user img {
  width: 2rem;
  height: 2rem;
  border-radius: 999px;
  object-fit: cover;
}

.global-top-nav__badge {
  position: absolute;
  top: -0.25rem;
  right: -0.25rem;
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
  box-shadow: 0 0 0 2px var(--ds-color-bg-surface);
}

.global-top-nav__notifications-head,
.global-top-nav__user-info,
.global-top-nav__notification-item,
.global-top-nav__notifications-footer,
.global-top-nav__user-menu button {
  display: block;
  width: 100%;
  padding: 0.875rem 1rem;
  text-align: left;
}

.global-top-nav__notifications-head,
.global-top-nav__user-info {
  border-bottom: 1px solid var(--ds-color-border-default);
}

.global-top-nav__notifications-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: color-mix(in srgb, var(--ds-color-bg-muted) 90%, white);
}

.global-top-nav__notification-item--unread {
  background: color-mix(in srgb, var(--ds-color-brand-primary) 8%, white);
}

.global-top-nav__notification-title {
  color: var(--ds-color-text-primary);
  font-weight: 600;
}

.global-top-nav__notification-time,
.global-top-nav__empty,
.global-top-nav__user-info div:last-child {
  color: var(--ds-color-text-muted);
  font-size: 0.875rem;
}

.global-top-nav__empty {
  padding: 1rem;
  text-align: center;
}

.global-top-nav__mobile-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease;
}

.global-top-nav__mobile-overlay--open {
  opacity: 1;
  pointer-events: auto;
}

.global-top-nav__mobile-drawer {
  position: fixed;
  top: 0;
  left: 0;
  width: min(80vw, 320px);
  height: 100vh;
  padding: 1rem;
  background: var(--ds-color-bg-surface);
  transform: translateX(-100%);
  transition: transform 0.2s ease;
  z-index: var(--ds-z-modal);
  box-shadow: var(--ds-shadow-lg);
}

.global-top-nav__mobile-drawer--open {
  transform: translateX(0);
}

.global-top-nav__mobile-user {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--ds-color-border-default);
}

.global-top-nav__mobile-user div:last-child {
  color: var(--ds-color-text-muted);
  font-size: 0.875rem;
}

.global-top-nav__mobile-link {
  display: block;
  width: 100%;
  padding: 0.875rem 0;
  border: none;
  background: transparent;
  text-align: left;
  color: var(--ds-color-text-primary);
  cursor: pointer;
}

.global-top-nav__modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  width: 100%;
}

@media (max-width: 767px) {
  .global-top-nav__desktop {
    display: none;
  }
}

@media (min-width: 768px) {
  .global-top-nav__mobile,
  .global-top-nav__mobile-overlay,
  .global-top-nav__mobile-drawer {
    display: none;
  }
}
</style>
