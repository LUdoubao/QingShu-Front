export const publicRoutes = [
  {
    path: "/public/share/:type/:id/:hash",
    component: () => import("@/components/card/ShareCard.vue"),
    name: "QuoteShare",
    props: (route) => ({
      shareType: route.params.type,
      resourceId: route.params.id,
      shareHash: route.params.hash
    })
  }
];
