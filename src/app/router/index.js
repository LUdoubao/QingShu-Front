import { createRouter, createWebHistory } from "vue-router";
import { contentRoutes } from "./routes/content";
import { accountRoutes } from "./routes/account";
import { chatRoutes } from "./routes/chat";
import { workspaceRoutes } from "./routes/workspace";
import { publicRoutes } from "./routes/public";
import { getToken, getUser, syncAuthSessionFromStorage } from "@/shared/auth/session";

const routes = [...contentRoutes, ...accountRoutes, ...chatRoutes, ...workspaceRoutes, ...publicRoutes];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (to.meta?.saveScrollPosition && from.meta?.isDetailPage) {
      if (savedPosition) return savedPosition;
      return false;
    }

    return { top: 0, behavior: "smooth" };
  }
});

router.beforeEach((to, from, next) => {
  syncAuthSessionFromStorage();
  const token = getToken();
  const user = getUser();
  const hasSession = Boolean(token && user);
  const isAuthRoute = ["/login", "/register", "/forgot-password"].includes(to.path);

  // 已登录用户访问认证页面，重定向到首页
  if (isAuthRoute) {
    if (hasSession) {
      next("/quotes");
      return;
    }

    next();
    return;
  }

  // 未登录用户访问首页，正常显示；已登录用户访问首页，重定向到内容流
  if (to.path === "/" && hasSession) {
    next("/quotes");
    return;
  }

  // 检查是否为受保护路由（需要登录）
  const isProtectedRoute = to.matched.some((record) => record.meta.requiresAuth || record.meta.requireAuth);
  if (isProtectedRoute && !token) {
    // 保存用户想要访问的页面，登录后跳转回去
    next({
      path: "/login",
      query: { redirect: to.fullPath }
    });
    return;
  }

  // 管理员路由检查
  if (to.meta.requiresAdmin) {
    if (user?.id === 1 && user?.username === "admin") {
      next();
      return;
    }
    next("/");
    return;
  }

  next();
});

router.afterEach((to) => {
  if (to.path === "/quotes") {
    setTimeout(() => {
      document.body.style.overflow = "auto";
      document.documentElement.style.overflow = "auto";
      window.dispatchEvent(new Event("scroll"));
    }, 0);
  }
});

export default router;
