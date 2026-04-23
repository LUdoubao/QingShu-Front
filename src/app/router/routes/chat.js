import { createResponsiveView } from "../responsive";
import { showToast } from "@/utils/toast";

export const chatRoutes = [
  {
    path: "/notifications",
    component: createResponsiveView(
      () => import("@/pages/NotificationList.vue"),
      () => import("@/pages/NotificationList_PC.vue")
    ),
    name: "NotificationList",
    meta: { requiresAuth: true }
  },
  {
    path: "/notifications/detail/:id",
    component: () => import("@/pages/NotificationDetail.vue"),
    name: "NotificationDetail",
    meta: { requiresAuth: true }
  },
  {
    path: "/notifications/type/system",
    component: () => import("@/pages/SystemNotification.vue"),
    name: "SystemNotification",
    meta: {
      requiresAuth: true,
      title: "系统通知"
    }
  },
  {
    path: "/notifications/type/like",
    component: () => import("@/pages/LikeNotification.vue"),
    name: "LikeNotification",
    meta: {
      requiresAuth: true,
      title: "点赞通知"
    }
  },
  {
    path: "/notifications/type/comment",
    component: () => import("@/pages/CommentNotification.vue"),
    name: "CommentNotification",
    meta: {
      requiresAuth: true,
      title: "评论通知"
    }
  },
  {
    path: "/chats",
    component: () => import("@/pages/ChatList.vue"),
    name: "ChatList",
    props: (route) => ({
      shareSessionId: route.query.shareSessionId,
      defaultContent: route.query.defaultContent
    }),
    meta: { requiresAuth: true }
  },
  {
    path: "/chat/detail",
    component: () => import("@/pages/DialogDetail.vue"),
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
