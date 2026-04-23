import { createResponsiveView } from "../responsive";

export const accountRoutes = [
  {
    path: "/login",
    component: () => import("@/pages/Login.vue"),
    name: "Login"
  },
  {
    path: "/register",
    component: () => import("@/pages/Register.vue"),
    name: "Register"
  },
  {
    path: "/forgot-password",
    component: () => import("@/pages/ForgotPassword.vue"),
    name: "ForgotPassword"
  },
  {
    path: "/user/profile/:userId",
    component: createResponsiveView(
      () => import("@/pages/PersonalCenter.vue"),
      () => import("@/pages/PersonalCenter_PC.vue")
    ),
    name: "PersonalCenter",
    meta: { requiresAuth: true }
  },
  {
    path: "/settings",
    component: () => import("@/pages/SettingsPage.vue"),
    name: "SettingsPage",
    meta: { requiresAuth: true }
  },
  {
    path: "/settings/privacy",
    component: () => import("@/pages/PrivacySettingsPage.vue"),
    name: "PrivacySettingsPage",
    meta: { requiresAuth: true }
  },
  {
    path: "/user/following/:userId",
    component: () => import("@/pages/UserFollowing.vue"),
    name: "UserFollowing",
    meta: {
      requiresAuth: true,
      title: "关注列表"
    }
  },
  {
    path: "/user/followers/:userId",
    component: () => import("@/pages/UserFollowers.vue"),
    name: "UserFollowers",
    meta: {
      requiresAuth: true,
      title: "粉丝列表"
    }
  },
  {
    path: "/user/edit/:userId",
    component: () => import("@/pages/EditProfile.vue"),
    name: "EditProfile",
    meta: {
      requiresAuth: true,
      title: "编辑主页"
    }
  },
  {
    path: "/settings/account-security/:userId",
    component: () => import("@/pages/AccountSecurity.vue"),
    name: "AccountSecurity",
    meta: {
      requiresAuth: true,
      title: "账号安全"
    }
  },
  {
    path: "/user/edit/nickname/:userId",
    component: () => import("@/pages/Nickname.vue"),
    name: "Nickname",
    meta: {
      requiresAuth: true,
      title: "编辑昵称"
    }
  },
  {
    path: "/user/edit/signature/:userId",
    component: () => import("@/pages/Signature.vue"),
    name: "Signature",
    meta: {
      requiresAuth: true,
      title: "编辑签名"
    }
  },
  {
    path: "/folder/manage/:folderId",
    component: () => import("@/pages/FolderManagement.vue"),
    name: "FolderManagement",
    meta: {
      requiresAuth: true,
      title: "收藏夹管理"
    }
  },
  {
    path: "/user/updateEmail",
    component: () => import("@/pages/EmailForm.vue"),
    name: "UpdateEmail",
    meta: {
      requiresAuth: true,
      title: "更新邮箱"
    }
  },
  {
    path: "/user/changePwd",
    component: () => import("@/pages/ChangePassword.vue"),
    name: "ChangePassword",
    meta: {
      requiresAuth: true,
      title: "更新密码"
    }
  },
  {
    path: "/privacy/blacklist",
    component: () => import("@/pages/BlacklistManagement.vue"),
    name: "BlacklistManagement",
    meta: {
      requiresAuth: true,
      title: "黑名单管理"
    }
  }
];
