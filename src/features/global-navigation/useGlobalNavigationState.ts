import { computed, ref, watch, onMounted, onUnmounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { useNotificationBadge } from "@/features/notification-badge/useNotificationBadge";
import { useGlobalSearchPanel } from "@/features/global-search/useGlobalSearchPanel";
import { useLogoutAction } from "@/features/auth/useLogoutAction";

const desktopLinks = [
  { to: "/quotes", label: "全部", icon: "icon-faxian1" },
  { to: "/quoteRecommend", label: "推荐", icon: "icon-faxian1" },
  { to: "/followFeed", label: "动态", icon: "icon-faxian" },
  { to: "/topicList", label: "话题", icon: "icon-huati" },
  { to: "/like/hot", label: "热榜", icon: "icon-remen" },
  { to: "/quotes/create", label: "发布", icon: "icon-yongyan" },
  { to: "/creator/center", label: "创作者中心", icon: "icon-guanliyuan_guanliyuanrizhi" }
];

const mobileTabs = [
  { key: "follow", path: "/followFeed", label: "关注" },
  { key: "all", path: "/quotes", label: "全部" },
  { key: "recommend", path: "/quoteRecommend", label: "推荐" },
  { key: "hot", path: "/like/hot", label: "热门" },
  { key: "topic", path: "/topicList", label: "话题" },
  { key: "creator", path: "/creator/center", label: "创作中心" }
];

export const useGlobalNavigationState = () => {
  const router = useRouter();
  const route = useRoute();
  const { user, authenticated } = useAuthSession();
  const { logout } = useLogoutAction();
  const searchPanel = useGlobalSearchPanel();
  const notificationBadge = useNotificationBadge();

  const isMobile = ref(typeof window !== "undefined" ? window.innerWidth < 768 : false);
  const mobileMenuOpen = ref(false);
  const showUserMenu = ref(false);
  const activeTab = ref("recommend");

  const displayName = computed(() => user.value?.nickname || user.value?.username || "");
  const userAvatar = computed(() => user.value?.avatarUrl || "/images/default-avatar.jpg");
  const email = computed(() => user.value?.email || "");
  const currentUserId = computed(() => user.value?.id || null);
  const isAdmin = computed(() => user.value?.id === 1 && user.value?.username === "admin");

  const updateMobileState = () => {
    isMobile.value = window.innerWidth < 768;
    if (!isMobile.value) {
      mobileMenuOpen.value = false;
    }
  };

  const toggleUserMenu = () => {
    showUserMenu.value = !showUserMenu.value;
    if (showUserMenu.value) {
      notificationBadge.showNotifications.value = false;
      searchPanel.panelOpen.value = false;
    }
  };

  const toggleMobileMenu = () => {
    mobileMenuOpen.value = !mobileMenuOpen.value;
    if (mobileMenuOpen.value) {
      notificationBadge.showNotifications.value = false;
      showUserMenu.value = false;
      searchPanel.panelOpen.value = false;
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  };

  const goToSearch = () => {
    router.push("/search");
  };

  const toPersonalCenter = async (userId: number | string | null) => {
    if (!userId) return;
    showUserMenu.value = false;
    mobileMenuOpen.value = false;
    await router.push(`/user/profile/${userId}`);
  };

  const switchTab = async (tab: string) => {
    const target = mobileTabs.find((item) => item.key === tab);
    if (!target) return;
    activeTab.value = tab;
    mobileMenuOpen.value = false;
    await router.push(target.path);
  };

  const updateActiveTab = () => {
    const currentPath = route.path;
    const matched = mobileTabs.find((item) => item.path === currentPath);
    if (matched) {
      activeTab.value = matched.key;
    }
  };

  // 点击外部区域关闭菜单的逻辑
  const handleClickOutside = (event: MouseEvent) => {
    const target = event.target as HTMLElement;
    
    // 如果移动端抽屉已打开，不处理其他菜单的点击外部关闭
    if (mobileMenuOpen.value) {
      return;
    }
    
    // 检查是否点击了通知面板或其触发按钮
    const notificationPanel = document.querySelector('.global-top-nav__notifications');
    const notificationBtn = target.closest('.global-top-nav__icon-btn');
    if (notificationBadge.showNotifications.value && 
        !notificationPanel?.contains(target) && 
        !notificationBtn) {
      notificationBadge.showNotifications.value = false;
    }

    // 检查是否点击了用户菜单或其触发按钮
    const userMenu = document.querySelector('.global-top-nav__user-menu');
    const userBtn = target.closest('.global-top-nav__user-btn');
    if (showUserMenu.value && 
        !userMenu?.contains(target) && 
        !userBtn) {
      showUserMenu.value = false;
    }

    // 检查是否点击了搜索面板或其触发区域
    const searchPanelEl = document.querySelector('.global-top-nav__search-panel');
    const searchBox = target.closest('.global-top-nav__search-box');
    if (searchPanel.panelOpen.value && 
        !searchPanelEl?.contains(target) && 
        !searchBox) {
      searchPanel.panelOpen.value = false;
    }
  };

  // 在组件挂载时添加全局点击监听
  onMounted(() => {
    document.addEventListener('click', handleClickOutside, true);
  });

  // 在组件卸载时移除监听
  onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside, true);
  });

  watch(
    () => route.fullPath,
    () => {
      updateActiveTab();
      showUserMenu.value = false;
      notificationBadge.showNotifications.value = false;
      searchPanel.panelOpen.value = false;
    },
    { immediate: true }
  );

  return {
    authenticated,
    currentUserId,
    displayName,
    email,
    isAdmin,
    isMobile,
    mobileMenuOpen,
    desktopLinks,
    mobileTabs,
    showUserMenu,
    activeTab,
    userAvatar,
    searchPanel,
    notificationBadge,
    logout,
    updateMobileState,
    toggleUserMenu,
    toggleMobileMenu,
    goToSearch,
    toPersonalCenter,
    switchTab
  };
};
