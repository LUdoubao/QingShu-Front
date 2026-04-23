export const workspaceRoutes = [
  {
    path: "/quotes/manager",
    component: () => import("@/pages/workspace/QuoteManagerPage.vue"),
    meta: { requiresAuth: true }
  },
  {
    path: "/quotes/verify",
    component: () => import("@/pages/workspace/QuoteVerifyPage.vue"),
    name: "QuoteVerify",
    meta: {
      requiresAuth: true,
      requiresAdmin: true
    }
  },
  {
    path: "/notifications/verifyQuote/detail/:id",
    component: () => import("@/pages/workspace/VerifyQuoteDetailPage.vue"),
    name: "VerifyQuoteDetail",
    meta: {
      requiresAuth: true,
      title: "引文待审核详情"
    }
  },
  {
    path: "/notifications/auditQuote/detail/:id",
    component: () => import("@/pages/workspace/AuditQuoteDetailPage.vue"),
    name: "AuditQuoteDetail",
    meta: {
      requiresAuth: true,
      title: "引文审核结果详情"
    }
  },
  {
    path: "/user/report/list",
    component: () => import("@/pages/workspace/UserReportListPage.vue"),
    name: "UserReportList",
    meta: {
      requiresAuth: true,
      title: "举报记录"
    }
  },
  {
    path: "/admin/report/list",
    component: () => import("@/pages/workspace/AdminReportListPage.vue"),
    name: "AdminReportList",
    meta: {
      requiresAuth: true,
      title: "举报管理"
    }
  },
  {
    path: "/user/reports/:id",
    component: () => import("@/pages/workspace/UserReportDetailPage.vue"),
    name: "UserReportDetail",
    meta: {
      requiresAuth: true,
      title: "举报详情"
    }
  },
  {
    path: "/admin/reports/:id",
    component: () => import("@/pages/workspace/AdminReportDetailPage.vue"),
    name: "AdminReportDetail",
    meta: {
      requiresAuth: true,
      title: "举报处理"
    }
  },
  {
    path: "/creator/center",
    component: () => import("@/pages/workspace/CreatorCenterPage.vue"),
    name: "CreatorCenter",
    meta: {
      requiresAuth: true,
      title: "创作者中心"
    }
  },
  {
    path: "/creator/articles",
    component: () => import("@/pages/workspace/ArticleManagementPage.vue"),
    name: "ArticleManagement",
    meta: {
      requiresAuth: true,
      title: "文章管理"
    }
  },
  {
    path: "/content/data",
    component: () => import("@/pages/workspace/ContentDataPage.vue"),
    name: "ContentData",
    meta: {
      requiresAuth: true,
      title: "内容数据"
    }
  }
];
