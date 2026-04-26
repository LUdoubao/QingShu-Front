<template>
  <div class="min-h-screen bg-slate-50">
    <!-- Web 端使用全局导航 -->
    <AppTopNav v-if="!isMobile" />

    <!-- 移动端保留自定义头部 -->
    <header v-else class="fixed left-0 right-0 top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div class="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        <button class="flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition-colors hover:bg-slate-100" @click="goBack">
          <i class="iconfont icon-fanhui1 text-lg"></i>
        </button>
        <div class="text-center">
          <h1 class="text-base font-semibold text-slate-900">点赞热榜</h1>
          <p class="text-[11px] text-slate-500">{{ currentTitle }}</p>
        </div>
        <button class="flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition-colors hover:bg-slate-100" @click="shareTo">
          <i class="iconfont icon-a-xianxingfenxiang text-lg"></i>
        </button>
      </div>
    </header>

    <ContentFeedTemplate :wide="true" :page-state="pageState" :state-title="stateTitle" :state-description="stateDescription">
      <main class="pb-8 pt-20 sm:px-4" :class="{ 'md:pt-6': !isMobile }">
        <div class="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div class="min-w-0">
            <section class="overflow-hidden rounded-[28px] bg-gradient-to-br from-orange-500 via-rose-500 to-red-600 px-5 pb-6 pt-5 text-white shadow-lg shadow-orange-200/70">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <p class="text-xs uppercase tracking-[0.3em] text-white/75">轻书热榜</p>
                  <h1 class="mt-2 text-3xl font-bold">点赞热榜</h1>
                  <p class="mt-2 text-sm text-white/85">{{ currentTitle }} · {{ scoreDescription }}</p>
                </div>
                <div class="rounded-2xl bg-white/15 px-3 py-2 text-right backdrop-blur">
                  <div class="text-[11px] text-white/70">最近更新</div>
                  <div class="mt-1 text-sm font-medium">{{ updateTimeText }}</div>
                </div>
              </div>
            </section>

            <section class="sticky top-[68px] z-30 mt-4 rounded-[28px] bg-white p-2 shadow-sm">
              <div class="flex gap-2 overflow-x-auto scrollbar-hide">
                <button
                  v-for="tab in tabs"
                  :key="tab.key"
                  class="whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-medium transition-all"
                  :class="activeType === tab.key ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'"
                  @click="switchTab(tab.key)"
                >
                  {{ tab.label }}
                </button>
              </div>
            </section>

            <section class="mt-4 rounded-[28px] bg-white p-5 shadow-sm">
              <h2 class="text-xl font-semibold text-slate-900">{{ currentTitle }}</h2>
              <p class="mt-2 text-sm leading-6 text-slate-500">{{ descriptionLine }}</p>
              <div class="mt-4 flex flex-wrap gap-2 text-xs text-slate-500">
                <span class="rounded-full bg-slate-100 px-3 py-1">{{ totalText }}</span>
                <span class="rounded-full bg-slate-100 px-3 py-1">刷新周期 {{ refreshText }}</span>
                <span v-if="windowText" class="rounded-full bg-slate-100 px-3 py-1">{{ windowText }}</span>
                <span v-if="risingThresholdText" class="rounded-full bg-slate-100 px-3 py-1">{{ risingThresholdText }}</span>
              </div>
            </section>

            <section v-if="pageState === 'ready'" class="mt-6 space-y-4">
              <article
                v-for="item in hotContents"
                :key="item.contentId"
                class="rounded-[28px] bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md md:p-5"
              >
                <div class="flex gap-5">
                  <div class="flex flex-col items-center">
                    <div class="flex h-12 w-12 items-center justify-center rounded-2xl text-lg font-bold" :class="rankClass(item.rank)">
                      {{ item.rank }}
                    </div>
                    <span class="mt-2 text-xs font-medium text-slate-400">No.{{ item.rank }}</span>
                  </div>

                  <div class="min-w-0 flex-1">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium" :class="trendBadgeClass(item.trend)">
                        {{ trendText(item.trend) }}
                      </span>
                      <span class="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium" :class="rankChangeClass(item.rankChange)">
                        {{ rankChangeText(item.rankChange) }}
                      </span>
                      <span class="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
                        热度值 {{ formatNumber(item.heatValue) }}
                      </span>
                    </div>

                    <router-link :to="`/quotes/${item.contentId}`" class="mt-4 block text-base font-semibold leading-8 text-slate-900 transition-colors hover:text-rose-600 md:text-xl md:leading-9">
                      {{ item.quoteContent || '内容暂不可用' }}
                    </router-link>

                    <div class="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-500">
                      <span v-if="item.authorName">作者 {{ item.authorName }}</span>
                      <span v-if="item.quoteId">内容ID {{ item.quoteId }}</span>
                      <span v-if="item.authorId">作者ID {{ item.authorId }}</span>
                    </div>

                    <div class="mt-5 grid gap-3 md:grid-cols-2">
                      <div class="rounded-3xl bg-slate-50 px-4 py-4">
                        <div class="text-sm font-medium text-slate-500">{{ primaryMetricLabel }}</div>
                        <div class="mt-2 text-2xl font-bold text-slate-900">{{ formatNumber(primaryMetricValue(item)) }}</div>
                      </div>
                      <div class="rounded-3xl bg-slate-50 px-4 py-4">
                        <div class="text-sm font-medium text-slate-500">{{ secondaryMetricLabel }}</div>
                        <div class="mt-2 text-2xl font-bold text-slate-900">{{ formatNumber(secondaryMetricValue(item)) }}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </article>

              <div v-if="hotContents.length" class="py-4 text-center">
                <button v-if="hasMore && !loadingMore" class="rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-medium text-slate-700 shadow-sm" @click="fetchContents()">
                  加载更多
                </button>
                <p v-else-if="loadingMore" class="text-sm text-slate-500">正在加载更多内容...</p>
                <p v-else class="text-sm text-slate-400">已经到底啦</p>
              </div>
            </section>
          </div>

          <aside class="hidden space-y-6 lg:block">
            <section class="rounded-[28px] bg-white p-6 shadow-sm">
              <h3 class="text-lg font-semibold text-slate-900">榜单说明</h3>
              <p class="mt-3 text-sm leading-7 text-slate-500">{{ descriptionLine }}</p>
              <div class="mt-5 space-y-3 text-sm text-slate-600">
                <div class="rounded-2xl bg-slate-50 px-4 py-3">
                  <div class="text-xs text-slate-400">统计方式</div>
                  <div class="mt-1 font-medium text-slate-800">{{ scoreDescription }}</div>
                </div>
                <div class="rounded-2xl bg-slate-50 px-4 py-3">
                  <div class="text-xs text-slate-400">刷新频率</div>
                  <div class="mt-1 font-medium text-slate-800">{{ refreshText }}</div>
                </div>
              </div>
            </section>

            <section class="rounded-[28px] bg-white p-6 shadow-sm">
              <div class="flex items-center justify-between">
                <h3 class="text-lg font-semibold text-slate-900">创作中心</h3>
                <span class="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-600">投稿上榜</span>
              </div>
              <p class="mt-3 text-sm leading-7 text-slate-500">发布优质内容、积累点赞互动，你的作品也有机会出现在当前热榜。</p>
              <div class="mt-5 grid gap-3">
                <button class="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white" @click="router.push('/creator/center')">进入创作中心</button>
                <button class="rounded-2xl bg-orange-50 px-4 py-3 text-sm font-medium text-orange-600" @click="router.push('/quotes/create')">发布新引文</button>
              </div>
            </section>
          </aside>
        </div>
      </main>

      <template #stateAction>
        <button class="rounded-full bg-slate-900 px-5 py-2.5 text-sm font-medium text-white" @click="fetchContents(true)">重新加载</button>
      </template>
    </ContentFeedTemplate>

    <AppBottomNav v-if="isMobile" class="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white lg:hidden" />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import ContentFeedTemplate from "@/widgets/layout/ContentFeedTemplate.vue";
import AppBottomNav from "@/widgets/navigation/AppBottomNav.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";
import { fetchHotRankings } from "@/entities/quote/api";
import { useResponsiveDevice } from "@/shared/lib/device";
import { formatDate } from "@/shared/lib/time";
import { showToast } from "@/shared/lib/toast";

const router = useRouter();
const { isMobile } = useResponsiveDevice();

const tabs = [
  { key: "all", label: "热门榜" },
  { key: "daily", label: "24小时榜" },
  { key: "weekly", label: "本周榜" },
  { key: "monthly", label: "本月榜" },
  { key: "rising", label: "飙升榜" }
];

const titleMap = { all: "热门榜", daily: "24小时榜", weekly: "本周榜", monthly: "本月榜", rising: "飙升榜" };
const scoreSourceTextMap = {
  blended_heat: "综合累计热度与近期热度",
  recent_likes_24h: "按近24小时点赞热度排序",
  recent_likes_7d: "按近7天点赞热度排序",
  recent_likes_30d: "按近30天点赞热度排序",
  rising_score: "按增长速度与增长量综合排序"
};
const trendTextMap = { NEW: "新上榜", UP: "上升", DOWN: "下降", HOT: "持续热门", STABLE: "稳定" };

const hotContents = ref([]);
const activeType = ref("all");
const loading = ref(false);
const loadingMore = ref(false);
const error = ref("");
const page = ref(1);
const limit = ref(20);
const total = ref(0);
const generatedAt = ref("");
const scoreSource = ref("");
const rankMeta = ref({});

const currentTitle = computed(() => titleMap[activeType.value] || "点赞热榜");
const currentScoreSource = computed(() => rankMeta.value.scoreSource || scoreSource.value);
const scoreDescription = computed(() => scoreSourceTextMap[currentScoreSource.value] || "按实时热度综合排序");
const refreshText = computed(() => (rankMeta.value.refreshIntervalMinutes ? `${rankMeta.value.refreshIntervalMinutes} 分钟` : "以服务端刷新为准"));
const windowText = computed(() => (rankMeta.value.windowHours ? `统计窗口 ${rankMeta.value.windowHours} 小时` : ""));
const risingThresholdText = computed(() => (rankMeta.value.risingMinCurrentLikes != null ? `最低上榜点赞数 ${rankMeta.value.risingMinCurrentLikes}` : ""));
const totalText = computed(() => `当前已收录 ${formatNumber(total.value)} 条内容`);
const descriptionLine = computed(() => [currentTitle.value, scoreDescription.value, risingThresholdText.value].filter(Boolean).join(" · "));
const updateTimeText = computed(() => (generatedAt.value ? formatDate(generatedAt.value, "YYYY-MM-DD HH:mm") : "刚刚"));
const hasMore = computed(() => hotContents.value.length < total.value);
const pageState = computed(() => {
  if (loading.value) return "loading";
  if (error.value) return "error";
  if (!hotContents.value.length) return "empty";
  return "ready";
});
const stateTitle = computed(() => (error.value ? error.value : "当前榜单暂时没有内容"));
const stateDescription = computed(() => (error.value ? "请稍后重试" : "稍后再来看看，新的热度内容正在生成中。"));
const primaryMetricLabel = computed(() => (activeType.value === "all" ? "总点赞" : "本周期点赞"));
const secondaryMetricLabel = computed(() => (activeType.value === "all" ? "近窗口热度" : "总点赞"));

const normalizeItem = (item) => {
  const quote = item?.quote || {};
  return {
    contentId: item?.contentId,
    rank: item?.rank || 0,
    likeCount: item?.likeCount || 0,
    recentLikeCount: item?.recentLikeCount || 0,
    heatValue: item?.heatValue || 0,
    rankChange: item?.rankChange ?? null,
    trend: item?.trend || "STABLE",
    quoteId: quote.id || item?.contentId,
    quoteContent: quote.content || "",
    authorName: quote.authorName || quote.author || "",
    authorId: quote.authorId || ""
  };
};

const primaryMetricValue = (item) => (activeType.value === "all" ? item.likeCount : item.recentLikeCount);
const secondaryMetricValue = (item) => (activeType.value === "all" ? item.recentLikeCount : item.likeCount);

const fetchContents = async (reset = false) => {
  if (loading.value || loadingMore.value) return;
  const nextPage = reset ? 1 : page.value + 1;
  if (!reset && !hasMore.value) return;

  if (reset) {
    loading.value = true;
    error.value = "";
  } else {
    loadingMore.value = true;
  }

  try {
    const payload = await fetchHotRankings({
      type: activeType.value,
      page: nextPage,
      limit: limit.value
    });

    const list = Array.isArray(payload?.hotContents) ? payload.hotContents.map(normalizeItem) : [];
    page.value = payload?.page || nextPage;
    limit.value = payload?.limit || limit.value;
    total.value = Number(payload?.total || 0);
    generatedAt.value = payload?.generatedAt || "";
    scoreSource.value = payload?.scoreSource || "";
    rankMeta.value = payload?.rankMeta || {};
    hotContents.value = reset ? list : [...hotContents.value, ...list];
  } catch (err) {
    error.value = err?.message || "加载失败，请稍后重试";
  } finally {
    loading.value = false;
    loadingMore.value = false;
  }
};

const switchTab = async (type) => {
  if (activeType.value === type) return;
  activeType.value = type;
  await fetchContents(true);
};

const goBack = () => router.back();
const shareTo = () => showToast("分享功能开发中...");
const trendText = (trend) => trendTextMap[trend] || "稳定";
const trendBadgeClass = (trend) => (trend === "UP" ? "bg-emerald-50 text-emerald-600" : trend === "DOWN" ? "bg-slate-100 text-slate-500" : trend === "NEW" ? "bg-amber-50 text-amber-600" : trend === "HOT" ? "bg-rose-50 text-rose-600" : "bg-sky-50 text-sky-600");
const rankChangeText = (rankChange) => (rankChange == null ? "NEW" : rankChange > 0 ? `+${rankChange}` : rankChange < 0 ? `${rankChange}` : "-");
const rankChangeClass = (rankChange) => (rankChange == null ? "bg-amber-50 text-amber-600" : rankChange > 0 ? "bg-rose-50 text-rose-600" : "bg-slate-100 text-slate-500");
const rankClass = (rank) => (rank === 1 ? "bg-yellow-100 text-yellow-700" : rank === 2 ? "bg-slate-200 text-slate-700" : rank === 3 ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-600");
const formatNumber = (num) => {
  const value = Number(num || 0);
  if (value >= 10000) return `${(value / 10000).toFixed(value >= 100000 ? 0 : 1)}w`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
  return `${value}`;
};

onMounted(() => {
  fetchContents(true);
});
</script>
