<template>
  <div v-if="visible" class="global-top-nav-shell">
    <div class="global-top-nav-shell__spacer"></div>

    <nav class="global-top-nav">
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

          <div v-if="searchPanel.panelOpen.value" class="global-top-nav__search-panel" @click.stop>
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
            <div v-if="notificationBadge.showNotifications.value" class="global-top-nav__notifications" @click.stop>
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
                <div class="global-top-nav__notification-time">{{ formatDateTime(notification.createdTime) }}</div>
              </button>
              <router-link class="global-top-nav__notifications-footer" to="/notifications" @click="notificationBadge.showNotifications.value = false">
                查看所有通知
              </router-link>
            </div>
          </div>

          <router-link to="/chats" class="global-top-nav__icon-btn">
            <i class="iconfont icon-sixin"></i>
            <span v-if="notificationBadge.unreadChatCount.value > 0" class="global-top-nav__badge">
              {{ notificationBadge.unreadChatCount.value > 99 ? "99+" : notificationBadge.unreadChatCount.value }}
            </span>
          </router-link>

          <div class="global-top-nav__action-group">
            <button class="global-top-nav__user-btn" type="button" @click="toggleUserMenu">
              <img :src="userAvatar" alt="用户头像" />
              <span>{{ displayName || "用户" }}</span>
            </button>
            <div v-if="showUserMenu" class="global-top-nav__user-menu" @click.stop>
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
        
        <div class="global-top-nav__mobile-center">
          <router-link to="/" class="global-top-nav__mobile-logo">青书</router-link>
        </div>

        <button class="global-top-nav__mobile-search-trigger" type="button" @click="goToSearch">
          <i class="iconfont icon-sousuo"></i>
          <span>搜索内容</span>
        </button>

        <div class="global-top-nav__action-group">
          <button class="global-top-nav__user-btn" type="button" @click="isMobile ? toggleMobileMenu() : toggleUserMenu()">
            <img :src="userAvatar" alt="用户头像" />
          </button>
          <div v-if="showUserMenu && !isMobile" class="global-top-nav__user-menu">
            <button type="button" @click="toPersonalCenter(currentUserId)">个人主页</button>
            <button type="button" @click="logout">退出登录</button>
          </div>
        </div>
      </div>
      </div>
    </nav>

    <div
      v-if="isMobile"
      class="global-top-nav__mobile-overlay"
      :class="{ 'global-top-nav__mobile-overlay--open': mobileMenuOpen }"
      @click="toggleMobileMenu"
    ></div>

    <aside v-if="isMobile" class="global-top-nav__mobile-drawer" :class="{ 'global-top-nav__mobile-drawer--open': mobileMenuOpen }" @click.stop>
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
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from "vue";
import { DsButton, DsModal } from "@/design-system";
import GlobalSearchPanel from "@/widgets/search/GlobalSearchPanel.vue";
import { useGlobalNavigationState } from "@/features/global-navigation/useGlobalNavigationState";
import { formatDateTime } from "@/shared/lib/time";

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
.global-top-nav-shell {
  position: relative;
}

.global-top-nav-shell__spacer {
  height: var(--ds-top-nav-height);
}

.global-top-nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: var(--ds-z-nav);
  background: color-mix(in srgb, var(--ds-feed-surface) 92%, white);
  border-bottom: 1px solid var(--ds-feed-border);
  box-shadow:
    0 1px 0 rgba(15, 23, 42, 0.04),
    0 16px 36px rgba(15, 23, 42, 0.06);
  backdrop-filter: blur(18px) saturate(140%);
  transition: all var(--ds-motion-normal) var(--ds-ease-standard);
}

.global-top-nav__container {
  max-width: var(--ds-layout-container-content-wide);
  margin: 0 auto;
  padding: 0 clamp(var(--ds-layout-gutter-mobile), 3vw, var(--ds-layout-gutter-desktop));
  height: var(--ds-top-nav-height);
  display: flex;
  align-items: center;
}

.global-top-nav__desktop,
.global-top-nav__mobile {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  gap: 1.25rem;
}

.global-top-nav__brand {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.global-top-nav__links {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.global-top-nav__actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.global-top-nav__action-group {
  position: relative;
}

.global-top-nav__logo,
.global-top-nav__mobile-logo {
  font-family: var(--ds-font-family-body);
  font-size: 1.25rem;
  font-weight: var(--ds-font-weight-bold);
  letter-spacing: -0.02em;
  color: var(--ds-color-brand-primary);
  text-decoration: none;
}

.global-top-nav__logo {
  position: relative;
  padding-right: var(--ds-space-3);
}

.global-top-nav__logo::after {
  content: "";
  position: absolute;
  top: 50%;
  right: 0;
  width: 1px;
  height: 1.25rem;
  background: color-mix(in srgb, var(--ds-color-border-default) 72%, white);
  transform: translateY(-50%);
}

.global-top-nav__link {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  min-height: 2.125rem;
  padding: 0 0.75rem;
  border-radius: var(--ds-radius-pill);
  color: var(--ds-color-text-muted);
  font-size: 0.8125rem;
  font-weight: var(--ds-font-weight-medium);
  transition:
    background-color var(--ds-motion-fast) var(--ds-ease-standard),
    color var(--ds-motion-fast) var(--ds-ease-standard);
}

.global-top-nav__link:hover {
  background: color-mix(in srgb, var(--ds-color-brand-primary) 6%, white);
  color: var(--ds-color-text-primary);
}

.global-top-nav__link--active {
  color: var(--ds-color-brand-primary);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 10%, white);
}

.global-top-nav__search {
  position: relative;
  flex: 1;
  max-width: 40rem;
}

.global-top-nav__search-box {
  position: relative;
}

.global-top-nav__search-box input {
  width: 100%;
  min-height: 2.5rem;
  padding: 0 4.5rem 0 1rem;
  border: 1px solid color-mix(in srgb, var(--ds-feed-border-strong) 70%, white);
  border-radius: var(--ds-radius-pill);
  background: color-mix(in srgb, var(--ds-color-bg-muted) 72%, white);
  color: var(--ds-color-text-primary);
  font-size: 0.875rem;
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
  border-color: var(--ds-color-brand-primary);
  background: var(--ds-feed-surface-strong);
  box-shadow: 0 0 0 3px var(--ds-color-focus-ring);
}

.global-top-nav__search-box button {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  border: none;
  background: transparent;
  color: var(--ds-color-text-muted);
  cursor: pointer;
  padding: 0.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.global-top-nav__search-box button:first-of-type {
  right: 2.25rem;
}

.global-top-nav__search-box button:last-of-type {
  right: 0.5rem;
}

.global-top-nav__search-panel,
.global-top-nav__notifications,
.global-top-nav__user-menu {
  position: absolute;
  top: calc(100% + 0.5rem);
  right: 0;
  min-width: 18rem;
  max-width: 24rem;
  padding: 0;
  background: var(--ds-feed-surface-strong);
  border: 1px solid var(--ds-feed-border);
  border-radius: var(--ds-radius-xl);
  box-shadow:
    0 4px 6px -1px rgba(15, 23, 42, 0.08),
    0 12px 24px -4px rgba(15, 23, 42, 0.12),
    0 0 0 1px rgba(15, 23, 42, 0.04);
  backdrop-filter: blur(20px) saturate(160%);
  overflow: hidden;
  z-index: var(--ds-z-dropdown);
  /* 防止菜单溢出视口 */
  max-width: calc(100vw - 2rem);
  /* 进入和离开动画 */
  animation: menu-fade-in 0.15s ease-out;
  transition:
    opacity 0.15s ease-out,
    transform 0.15s ease-out,
    visibility 0.15s;
}

/* 搜索面板特殊样式：支持内部滚动 */
.global-top-nav__search-panel {
  max-height: 24rem;
  overflow-y: auto;
}

/* 自定义滚动条样式 */
.global-top-nav__search-panel::-webkit-scrollbar {
  width: 6px;
}

.global-top-nav__search-panel::-webkit-scrollbar-track {
  background: transparent;
}

.global-top-nav__search-panel::-webkit-scrollbar-thumb {
  background: color-mix(in srgb, var(--ds-color-border-default) 50%, transparent);
  border-radius: 3px;
}

.global-top-nav__search-panel::-webkit-scrollbar-thumb:hover {
  background: color-mix(in srgb, var(--ds-color-border-default) 70%, transparent);
}

/* 当菜单被隐藏时的状态（通过 v-if 控制，这里为未来可能的 v-show 做准备） */
.global-top-nav__search-panel.is-closing,
.global-top-nav__notifications.is-closing,
.global-top-nav__user-menu.is-closing {
  opacity: 0;
  transform: translateY(-0.5rem);
  pointer-events: none;
}

@keyframes menu-fade-in {
  from {
    opacity: 0;
    transform: translateY(-0.5rem);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.global-top-nav__icon-btn,
.global-top-nav__user-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-height: 2.375rem;
  min-width: 2.375rem;
  padding: 0 0.75rem;
  border: 1px solid transparent;
  border-radius: var(--ds-radius-pill);
  background: transparent;
  color: var(--ds-color-text-secondary);
  cursor: pointer;
  transition:
    background-color var(--ds-motion-fast) var(--ds-ease-standard),
    border-color var(--ds-motion-fast) var(--ds-ease-standard),
    color var(--ds-motion-fast) var(--ds-ease-standard);
}

.global-top-nav__icon-btn:hover,
.global-top-nav__user-btn:hover {
  background: color-mix(in srgb, var(--ds-color-brand-primary) 5%, white);
  border-color: var(--ds-feed-border);
  color: var(--ds-color-text-primary);
}

.global-top-nav__user-btn img,
.global-top-nav__mobile-user img {
  width: 2rem;
  height: 2rem;
  border-radius: 999px;
  object-fit: cover;
  border: 1px solid color-mix(in srgb, var(--ds-feed-border) 88%, white);
}

.global-top-nav__badge {
  position: absolute;
  top: -0.125rem;
  right: -0.125rem;
  min-width: 1.125rem;
  height: 1.125rem;
  padding: 0 0.25rem;
  border-radius: 999px;
  background: var(--ds-color-danger);
  color: var(--ds-color-text-inverse);
  font-size: 0.625rem;
  font-weight: var(--ds-font-weight-bold);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 0 2px var(--ds-color-bg-surface);
}

.global-top-nav__notifications-head,
.global-top-nav__notification-item,
.global-top-nav__notifications-footer,
.global-top-nav__user-menu button {
  display: block;
  width: 100%;
  padding: 0.75rem 1.25rem;
  text-align: left;
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 0.875rem;
  font-weight: var(--ds-font-weight-medium);
  color: var(--ds-color-text-primary);
  line-height: 1.5;
  transition:
    background-color var(--ds-motion-fast) var(--ds-ease-standard),
    color var(--ds-motion-fast) var(--ds-ease-standard);
}

.global-top-nav__user-menu button:hover {
  background: color-mix(in srgb, var(--ds-color-brand-primary) 8%, white);
  color: var(--ds-color-brand-primary);
}

.global-top-nav__notifications-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: color-mix(in srgb, var(--ds-color-bg-muted) 70%, white);
}

.global-top-nav__notification-item--unread {
  background: color-mix(in srgb, var(--ds-color-brand-primary) 6%, white);
}

.global-top-nav__notification-title {
  color: var(--ds-color-text-primary);
  font-weight: 600;
  font-size: var(--ds-font-size-sm);
}

.global-top-nav__notification-time,
.global-top-nav__empty {
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-xs);
}

.global-top-nav__empty {
  padding: 1.5rem;
  text-align: center;
}

/* Mobile Top Navigation Styles */
.global-top-nav__mobile {
  justify-content: space-between;
}

.global-top-nav__mobile-center {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
}

.global-top-nav__mobile-search-trigger {
  flex: 1;
  max-width: 20rem;
  background: color-mix(in srgb, var(--ds-color-bg-muted) 72%, white);
  border-radius: var(--ds-radius-pill);
  padding: 0.5rem 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
  cursor: pointer;
  border: 1px solid transparent;
  transition: all var(--ds-motion-fast) var(--ds-ease-standard);
}

.global-top-nav__mobile-search-trigger:hover {
  background: var(--ds-feed-surface-strong);
  border-color: var(--ds-feed-border);
}

.global-top-nav__mobile-overlay {
  position: fixed;
  inset: 0;
  z-index: calc(var(--ds-z-nav) - 1);
  background: rgba(0, 0, 0, 0.45);
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--ds-motion-normal) var(--ds-ease-standard);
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
  padding: 1.5rem;
  background: color-mix(in srgb, var(--ds-feed-surface-strong) 92%, white);
  transform: translateX(-100%);
  transition: transform var(--ds-motion-slow) var(--ds-ease-standard);
  z-index: var(--ds-z-modal);
  box-shadow: var(--ds-feed-shadow-hover);
  backdrop-filter: blur(18px);
}

.global-top-nav__mobile-drawer--open {
  transform: translateX(0);
}

.global-top-nav__mobile-user {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  border-radius: var(--ds-radius-lg);
  background: color-mix(in srgb, var(--ds-color-bg-muted) 60%, white);
  margin-bottom: 1rem;
}

.global-top-nav__mobile-user div:last-child {
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-xs);
}

.global-top-nav__mobile-link {
  display: block;
  width: 100%;
  padding: 0.875rem 1rem;
  border: none;
  background: transparent;
  text-align: left;
  color: var(--ds-color-text-primary);
  font-size: var(--ds-font-size-md);
  cursor: pointer;
  border-radius: var(--ds-radius-md);
  transition: background-color var(--ds-motion-fast) var(--ds-ease-standard);
}

.global-top-nav__mobile-link:hover {
  background: color-mix(in srgb, var(--ds-color-brand-primary) 6%, white);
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
