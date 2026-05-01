<template>
  <div v-if="visible" class="global-top-nav-shell">
    <div class="global-top-nav-shell__spacer"></div>

    <nav class="global-top-nav">
      <div class="global-top-nav__container">
        <div v-if="!isMobile" class="global-top-nav__desktop">
          <div class="global-top-nav__brand">
            <router-link to="/" class="global-top-nav__logo">
              <span class="global-top-nav__logo-mark">青</span>
              <span class="global-top-nav__logo-text">青书</span>
            </router-link>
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
                placeholder="搜索内容、主题或标签"
                @focus="searchPanel.openSearchPanel"
                @input="searchPanel.handleInput"
                @keydown.enter="searchPanel.performSearch()"
              />
              <button v-if="searchPanel.keyword.value" type="button" aria-label="清空" @click="searchPanel.clearKeyword">
                <i class="iconfont icon-guanbi"></i>
              </button>
              <button type="button" aria-label="搜索" @click="searchPanel.performSearch()">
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
                  <div>
                    <h3>消息提醒</h3>
                    <p>最新通知与会话更新</p>
                  </div>
                  <button type="button" @click="notificationBadge.markAllAsRead">全部已读</button>
                </div>
                <div v-if="notificationBadge.loadingNotifications.value" class="global-top-nav__empty">正在加载通知...</div>
                <div v-else-if="!notificationBadge.notifications.value.length" class="global-top-nav__empty">暂无新通知</div>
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
                  查看全部通知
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
                <div class="global-top-nav__user-copy">
                  <span>{{ displayName || "用户" }}</span>
                  <small>{{ email || "个人主页与设置" }}</small>
                </div>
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
            <router-link to="/" class="global-top-nav__mobile-logo">
              <span class="global-top-nav__logo-mark">青</span>
              <span class="global-top-nav__logo-text">青书</span>
            </router-link>
          </div>

          <button class="global-top-nav__mobile-search-trigger" type="button" @click="goToSearch">
            <i class="iconfont icon-sousuo"></i>
            <span>搜索</span>
          </button>

          <div class="global-top-nav__action-group">
            <button class="global-top-nav__user-btn global-top-nav__user-btn--compact" type="button" @click="toggleMobileMenu">
              <img :src="userAvatar" alt="用户头像" />
            </button>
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
          <div>{{ email || "进入个人主页与设置" }}</div>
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
      <p class="global-top-nav__modal-copy">确定清空所有搜索历史？</p>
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
  background: rgba(248, 251, 255, 0.88);
  border-bottom: 1px solid rgba(21, 32, 51, 0.08);
  box-shadow: 0 10px 34px rgba(21, 32, 51, 0.05);
  backdrop-filter: blur(18px) saturate(140%);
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
  min-width: 0;
}

.global-top-nav__logo,
.global-top-nav__mobile-logo {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  color: var(--ds-color-text-primary);
  text-decoration: none;
}

.global-top-nav__logo-mark {
  display: grid;
  place-items: center;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 0.9rem;
  background: linear-gradient(135deg, var(--ds-color-brand-primary) 0%, var(--ds-color-brand-secondary) 100%);
  color: var(--ds-color-text-inverse);
  font-family: var(--ds-font-family-display);
  font-weight: 800;
}

.global-top-nav__logo-text {
  font-family: var(--ds-font-family-display);
  font-size: 1.15rem;
  font-weight: var(--ds-font-weight-bold);
  letter-spacing: -0.04em;
}

.global-top-nav__links {
  display: flex;
  align-items: center;
  gap: 0.375rem;
}

.global-top-nav__link {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.25rem;
  padding: 0 0.9rem;
  border-radius: var(--ds-radius-pill);
  color: var(--ds-color-text-muted);
  font-size: 0.8125rem;
  font-weight: var(--ds-font-weight-medium);
}

.global-top-nav__link:hover {
  background: color-mix(in srgb, var(--ds-color-brand-secondary) 8%, white);
  color: var(--ds-color-text-primary);
}

.global-top-nav__link--active {
  color: var(--ds-color-brand-primary);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 10%, white);
}

.global-top-nav__search {
  position: relative;
  flex: 1;
  max-width: 34rem;
}

.global-top-nav__search-box {
  position: relative;
}

.global-top-nav__search-box input {
  width: 100%;
  min-height: 2.75rem;
  padding: 0 4.5rem 0 1rem;
  border: 1px solid color-mix(in srgb, var(--ds-feed-border-strong) 70%, white);
  border-radius: var(--ds-radius-pill);
  background: color-mix(in srgb, var(--ds-color-bg-muted) 78%, white);
  color: var(--ds-color-text-primary);
  font-size: 0.875rem;
}

.global-top-nav__search-box input::placeholder {
  color: var(--ds-color-text-muted);
}

.global-top-nav__search-box input:focus {
  outline: none;
  border-color: var(--ds-color-brand-secondary);
  background: var(--ds-feed-surface-strong);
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
  padding: 0.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.global-top-nav__search-box button:first-of-type {
  right: 2.35rem;
}

.global-top-nav__search-box button:last-of-type {
  right: 0.75rem;
}

.global-top-nav__search-panel,
.global-top-nav__notifications,
.global-top-nav__user-menu {
  position: absolute;
  top: calc(100% + 0.625rem);
  right: 0;
  min-width: 19rem;
  max-width: 24rem;
  background: var(--ds-feed-surface-strong);
  border: 1px solid var(--ds-feed-border);
  border-radius: var(--ds-radius-2xl);
  box-shadow: var(--ds-shadow-md);
  backdrop-filter: blur(18px) saturate(140%);
  overflow: hidden;
  z-index: var(--ds-z-dropdown);
  max-width: calc(100vw - 2rem);
}

.global-top-nav__search-panel {
  max-height: 24rem;
  overflow-y: auto;
}

.global-top-nav__actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.global-top-nav__action-group {
  position: relative;
}

.global-top-nav__icon-btn,
.global-top-nav__user-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.625rem;
  min-height: 2.5rem;
  min-width: 2.5rem;
  padding: 0 0.8rem;
  border: 1px solid transparent;
  border-radius: var(--ds-radius-pill);
  background: transparent;
  color: var(--ds-color-text-secondary);
  cursor: pointer;
}

.global-top-nav__icon-btn:hover,
.global-top-nav__user-btn:hover {
  background: color-mix(in srgb, var(--ds-color-brand-secondary) 6%, white);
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

.global-top-nav__user-copy {
  display: grid;
  text-align: left;
}

.global-top-nav__user-copy span {
  color: var(--ds-color-text-primary);
  font-size: 0.8125rem;
  font-weight: 600;
}

.global-top-nav__user-copy small {
  color: var(--ds-color-text-muted);
  font-size: 0.6875rem;
}

.global-top-nav__user-btn--compact {
  padding-inline: 0.35rem;
}

.global-top-nav__badge {
  position: absolute;
  top: -0.15rem;
  right: -0.15rem;
  min-width: 1.15rem;
  height: 1.15rem;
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
  padding: 0.9rem 1.1rem;
  text-align: left;
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 0.875rem;
  font-weight: var(--ds-font-weight-medium);
  color: var(--ds-color-text-primary);
  line-height: 1.5;
}

.global-top-nav__user-menu button:hover {
  background: color-mix(in srgb, var(--ds-color-brand-secondary) 8%, white);
  color: var(--ds-color-brand-secondary);
}

.global-top-nav__notifications-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  background: color-mix(in srgb, var(--ds-color-bg-muted) 74%, white);
}

.global-top-nav__notifications-head h3,
.global-top-nav__notifications-head p {
  margin: 0;
}

.global-top-nav__notifications-head p {
  margin-top: 0.25rem;
  font-size: 0.75rem;
  color: var(--ds-color-text-muted);
}

.global-top-nav__notification-item--unread {
  background: color-mix(in srgb, var(--ds-color-brand-secondary) 6%, white);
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
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.4rem;
  padding: 0 0.9rem;
  border: 1px solid color-mix(in srgb, var(--ds-feed-border-strong) 72%, white);
  border-radius: var(--ds-radius-pill);
  background: color-mix(in srgb, var(--ds-color-bg-muted) 76%, white);
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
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
  width: min(84vw, 340px);
  height: 100vh;
  padding: 1.5rem;
  background: color-mix(in srgb, var(--ds-feed-surface-strong) 94%, white);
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
  border-radius: var(--ds-radius-xl);
  background: color-mix(in srgb, var(--ds-color-bg-muted) 70%, white);
  margin-bottom: 1rem;
}

.global-top-nav__mobile-user div:last-child {
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-xs);
}

.global-top-nav__mobile-link {
  display: block;
  width: 100%;
  padding: 0.9rem 1rem;
  border: none;
  background: transparent;
  text-align: left;
  color: var(--ds-color-text-primary);
  font-size: var(--ds-font-size-md);
  cursor: pointer;
  border-radius: var(--ds-radius-xl);
}

.global-top-nav__mobile-link:hover {
  background: color-mix(in srgb, var(--ds-color-brand-secondary) 6%, white);
}

.global-top-nav__modal-copy {
  margin: 0;
  color: var(--ds-color-text-secondary);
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
