import { createResponsiveView } from "../responsive";

export const contentRoutes = [
  {
    path: "/",
    component: () => import("@/pages/content/HomePageRoute.vue")
  },
  {
    path: "/quotes",
    component: () => import("@/pages/content/QuoteListRoute.vue"),
    name: "QuoteList",
    meta: {
      requiresAuth: true,
      keepAlive: true,
      title: "引文列表",
      saveScrollPosition: true
    }
  },
  {
    path: "/quoteRecommend",
    component: () => import("@/pages/content/QuoteRecommendRoute.vue"),
    name: "QuoteRecommend",
    meta: {
      requiresAuth: true,
      keepAlive: true,
      title: "推荐列表",
      saveScrollPosition: true
    }
  },
  {
    path: "/quotes/create",
    component: () => import("@/pages/content/QuoteCreatePage.vue"),
    name: "QuoteCreate",
    meta: { requiresAuth: true }
  },
  {
    path: "/quotes/edit/:id",
    component: () => import("@/pages/content/QuoteUpdatePage.vue"),
    name: "QuoteUpdate",
    meta: { requiresAuth: true }
  },
  {
    path: "/tags",
    component: () => import("@/pages/content/TagSelectPage.vue"),
    name: "TagList",
    meta: { requiresAuth: true }
  },
  {
    path: "/like/hot",
    component: () => import("@/pages/content/QuoteHotPage.vue"),
    name: "HotContent",
    meta: {
      title: "热门排行榜",
      requiresAuth: true
    }
  },
  {
    path: "/quotes/:id",
    component: () => import("@/pages/content/QuoteDetailPage.vue"),
    name: "QuoteDetail",
    props: true,
    meta: {
      requiresAuth: true,
      isDetailPage: true
    }
  },
  {
    path: "/followFeed",
    component: createResponsiveView(
      () => import("@/pages/content/FollowFeedPage.vue"),
      () => import("@/pages/content/FollowFeedDesktopPage.vue")
    ),
    name: "FollowFeed",
    meta: { requiresAuth: true }
  },
  {
    path: "/topic/detail/:id",
    component: () => import("@/pages/content/TopicDetailPage.vue"),
    name: "TopicDetail",
    meta: { requiresAuth: true }
  },
  {
    path: "/topicList",
    component: () => import("@/pages/content/TopicListPage.vue"),
    name: "TopicList",
    meta: { requiresAuth: true }
  },
  {
    path: "/search",
    component: () => import("@/pages/content/SearchPage.vue"),
    name: "SearchPage",
    meta: {
      requiresAuth: true,
      title: "搜索"
    }
  }
];
