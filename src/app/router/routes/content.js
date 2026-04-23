import { createResponsiveView } from "../responsive";

export const contentRoutes = [
  {
    path: "/",
    component: () => import("@/pages/HomePage.vue")
  },
  {
    path: "/quotes",
    component: () => import("@/views/QuoteListPage.vue"),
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
    component: () => import("@/views/QuoteRecommendPage.vue"),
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
    component: () => import("@/pages/TagSelect.vue"),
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
    component: createResponsiveView(
      () => import("@/pages/QuoteDetail.vue"),
      () => import("@/pages/QuoteDetail_PC.vue")
    ),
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
      () => import("@/pages/FollowFeed.vue"),
      () => import("@/pages/FollowFeed_PC.vue")
    ),
    name: "FollowFeed",
    meta: { requiresAuth: true }
  },
  {
    path: "/topic/detail/:id",
    component: () => import("@/pages/TopicDetail.vue"),
    name: "TopicDetail",
    meta: { requiresAuth: true }
  },
  {
    path: "/topicList",
    component: () => import("@/pages/TopicList.vue"),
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
