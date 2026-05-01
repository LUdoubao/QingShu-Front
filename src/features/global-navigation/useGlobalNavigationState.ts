import { computed, ref, watch, onMounted, onUnmounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { useNotificationBadge } from "@/features/notification-badge/useNotificationBadge";
import { useGlobalSearchPanel } from "@/features/global-search/useGlobalSearchPanel";
import { useLogoutAction } from "@/features/auth/useLogoutAction";

const desktopLinks = [
  { to: "/quotes", label: "发现", icon: "icon-faxian1" },
  { to: "/quoteRecommend", label: "推荐", icon: "icon-faxian1" },
  { to: "/followFeed", label: "关注动态", icon: "icon-faxian" },
  { to: "/topicList", label: "专题", icon: "icon-huati" },
  { to: "/like/hot", label: "热榜", icon: "icon-remen" },
  { to: "/quotes/create", label: "发布", icon: "icon-yongyan" },
  { to: "/creator/center", label: "工作台", icon: "icon-guanliyuan_guanliyuanrizhi" }
];

const mobileTabs = [
  { key: "discover", path: "/quotes", label: "发现" },
  { key: "follow", path: "/followFeed", label: "动态" },
  { key: "recommend", path: "/quoteRecommend", label: "推荐" },
  { key: "hot", path: "/like/hot", label: "热榜" },
  { key: "topic", path: "/topicList", label: "专题" },
  { key: "workspace", path: "/creator/center", label: "工作台" }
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
  const activeTab = ref("discover");

  const displayName = computed(() => user.value?.nickname || user.value?.username || "");
  const userAvatar = computed(() => user.value?.avatarUrl || "/images/default-avatar.jpg");
  const email = computed(() => user.value?.email || "");
  const currentUserId = computed(() => user.value?.id || null);
  const isAdmin = computed(() => user.value?.id === 1 && user.value?.username === "admin");

  const updateMobileState = () => {
    isMobile.value = window.innerWidth < 768;
    if (!isMobile.value) {
      mobileMenuOpen.value = false;
      document.body.style.overflow = "";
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

  const handleClickOutside = (event: MouseEvent) => {
    const target = event.target as HTMLElement;

    if (mobileMenuOpen.value) return;

    const notificationPanel = document.querySelector(".global-top-nav__notifications");
    const notificationBtn = target.closest(".global-top-nav__icon-btn");
    if (notificationBadge.showNotifications.value && !notificationPanel?.contains(target) && !notificationBtn) {
      notificationBadge.showNotifications.value = false;
    }

    const userMenu = document.querySelector(".global-top-nav__user-menu");
    const userBtn = target.closest(".global-top-nav__user-btn");
    if (showUserMenu.value && !userMenu?.contains(target) && !userBtn) {
      showUserMenu.value = false;
    }

    const searchPanelEl = document.querySelector(".global-top-nav__search-panel");
    const searchBox = target.closest(".global-top-nav__search-box");
    if (searchPanel.panelOpen.value && !searchPanelEl?.contains(target) && !searchBox) {
      searchPanel.panelOpen.value = false;
    }
  };

  onMounted(() => {
    document.addEventListener("click", handleClickOutside, true);
  });

  onUnmounted(() => {
    document.removeEventListener("click", handleClickOutside, true);
  });

  watch(
    () => route.fullPath,
    () => {
      updateActiveTab();
      showUserMenu.value = false;
      notificationBadge.showNotifications.value = false;
      searchPanel.panelOpen.value = false;
      mobileMenuOpen.value = false;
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
