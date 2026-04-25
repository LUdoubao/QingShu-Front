import { createResponsiveView } from "../responsive";
import { showToast } from "@/shared/lib/toast";

export const chatRoutes = [
  {
    path: "/notifications",
    component: createResponsiveView(
      () => import("@/pages/chat/NotificationListPage.vue"),
      () => import("@/pages/chat/NotificationListDesktopPage.vue")
    ),
    name: "NotificationList",
    meta: { requiresAuth: true }
  },
  {
    path: "/notifications/detail/:id",
    component: () => import("@/pages/chat/NotificationDetailPage.vue"),
    name: "NotificationDetail",
    meta: { requiresAuth: true }
  },
  {
    path: "/notifications/type/system",
    component: () => import("@/pages/chat/SystemNotificationPage.vue"),
    name: "SystemNotification",
    meta: {
      requiresAuth: true,
      title: "系统通知"
    }
  },
  {
    path: "/notifications/type/like",
    component: () => import("@/pages/chat/LikeNotificationPage.vue"),
    name: "LikeNotification",
    meta: {
      requiresAuth: true,
      title: "点赞通知"
    }
  },
  {
    path: "/notifications/type/comment",
    component: () => import("@/pages/chat/CommentNotificationPage.vue"),
    name: "CommentNotification",
    meta: {
      requiresAuth: true,
      title: "评论通知"
    }
  },
  {
    path: "/chats",
    component: () => import("@/pages/chat/ChatListPage.vue"),
    name: "ChatList",
    props: (route) => ({
      shareSessionId: route.query.shareSessionId,
      defaultContent: route.query.defaultContent
    }),
    meta: { requiresAuth: true }
  },
  {
    path: "/chat/detail",
    component: () => import("@/pages/chat/DialogDetailPage.vue"),
    name: "DialogDetail",
    props: (route) => ({
      sessionId: route.query.sessionId,
      targetUserId: route.query.targetUserId,
      targetUserName: route.query.targetUserName,
      targetUserAvatar: route.query.targetUserAvatar,
      defaultContent: route.query.defaultContent
    }),
    meta: {
      title: "聊天详情",
      requiresAuth: true,
      keepAlive: false,
      noSidebar: true
    },
    beforeEnter: (to, from, next) => {
      const { sessionId, targetUserId } = to.query;
      if (!sessionId || !targetUserId) {
        showToast("聊天参数缺失，无法进入聊天页");
        next({ name: "NotificationList" });
        return;
      }
      next();
    }
  }
];
