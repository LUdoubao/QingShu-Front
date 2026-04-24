export const publicRoutes = [
  {
    path: "/public/share/:type/:id/:hash",
    component: () => import("@/pages/public/PublicSharePage.vue"),
    name: "QuoteShare"
  }
];
