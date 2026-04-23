import { createResponsiveView } from "../responsive";

export const accountRoutes = [
  {
    path: "/login",
    component: () => import("@/pages/account/LoginPage.vue"),
    name: "Login"
  },
  {
    path: "/register",
    component: () => import("@/pages/account/RegisterPage.vue"),
    name: "Register"
  },
  {
    path: "/forgot-password",
    component: () => import("@/pages/account/ForgotPasswordPage.vue"),
    name: "ForgotPassword"
  },
  {
    path: "/user/profile/:userId",
    component: createResponsiveView(
      () => import("@/pages/profile/ProfilePage.vue"),
      () => import("@/pages/profile/ProfilePage_PC.vue")
    ),
    name: "PersonalCenter",
    meta: { requiresAuth: true }
  },
  {
    path: "/settings",
    component: () => import("@/pages/account/SettingsPage.vue"),
    name: "SettingsPage",
    meta: { requiresAuth: true }
  },
  {
    path: "/settings/privacy",
    component: () => import("@/pages/account/PrivacySettingsPage.vue"),
    name: "PrivacySettingsPage",
    meta: { requiresAuth: true }
  },
  {
    path: "/user/following/:userId",
    component: () => import("@/pages/profile/UserFollowingPage.vue"),
    name: "UserFollowing",
    meta: {
      requiresAuth: true,
      title: "关注列表"
    }
  },
  {
    path: "/user/followers/:userId",
    component: () => import("@/pages/profile/UserFollowersPage.vue"),
    name: "UserFollowers",
    meta: {
      requiresAuth: true,
      title: "粉丝列表"
    }
  },
  {
    path: "/user/edit/:userId",
    component: () => import("@/pages/profile/EditProfilePage.vue"),
    name: "EditProfile",
    meta: {
      requiresAuth: true,
      title: "编辑主页"
    }
  },
  {
    path: "/settings/account-security/:userId",
    component: () => import("@/pages/account/AccountSecurityPage.vue"),
    name: "AccountSecurity",
    meta: {
      requiresAuth: true,
      title: "账号安全"
    }
  },
  {
    path: "/user/edit/nickname/:userId",
    component: () => import("@/pages/profile/NicknamePage.vue"),
    name: "Nickname",
    meta: {
      requiresAuth: true,
      title: "编辑昵称"
    }
  },
  {
    path: "/user/edit/signature/:userId",
    component: () => import("@/pages/profile/SignaturePage.vue"),
    name: "Signature",
    meta: {
      requiresAuth: true,
      title: "编辑签名"
    }
  },
  {
    path: "/folder/manage/:folderId",
    component: () => import("@/pages/profile/FolderManagementPage.vue"),
    name: "FolderManagement",
    meta: {
      requiresAuth: true,
      title: "收藏夹管理"
    }
  },
  {
    path: "/user/updateEmail",
    component: () => import("@/pages/account/UpdateEmailPage.vue"),
    name: "UpdateEmail",
    meta: {
      requiresAuth: true,
      title: "更新邮箱"
    }
  },
  {
    path: "/user/changePwd",
    component: () => import("@/pages/account/ChangePasswordPage.vue"),
    name: "ChangePassword",
    meta: {
      requiresAuth: true,
      title: "更新密码"
    }
  },
  {
    path: "/privacy/blacklist",
    component: () => import("@/pages/account/BlacklistManagementPage.vue"),
    name: "BlacklistManagement",
    meta: {
      requiresAuth: true,
      title: "黑名单管理"
    }
  }
];
