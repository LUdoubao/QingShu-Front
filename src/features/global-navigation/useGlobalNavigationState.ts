import { computed, ref, watch } from "vue";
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
