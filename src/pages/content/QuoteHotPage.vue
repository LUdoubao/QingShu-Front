<template>
  <div class="quote-hot-page">
    <AppTopNav />

    <ContentFeedTemplate
      :wide="true"
      :page-state="pageState"
      :state-title="stateTitle"
      :state-description="stateDescription"
    >
      <template #summary>
        <DsCard class="quote-hot-page__hero" variant="content">
          <div class="quote-hot-page__hero-copy">
            <p class="quote-hot-page__eyebrow">内容热榜</p>
            <h1 class="quote-hot-page__title">点赞热榜</h1>
            <p class="quote-hot-page__description">
              围绕点赞热度、增长趋势和刷新周期，持续追踪当前最受关注的内容。
            </p>
            <div class="quote-hot-page__hero-actions">
              <DsButton label="返回上一页" variant="secondary" @click="goBack" />
              <DsButton label="分享榜单" variant="ghost" @click="shareTo" />
            </div>
          </div>

          <div class="quote-hot-page__metric-grid">
            <DsMetricCard label="当前榜单" :value="currentTitle" />
            <DsMetricCard label="最近刷新" :value="updateTimeText" />
            <DsMetricCard label="已收录内容" :value="`${formatNumber(total)}`" />
          </div>
        </DsCard>

        <div class="quote-hot-page__tab-row">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            class="quote-hot-page__tab"
            :class="{ 'quote-hot-page__tab--active': activeType === tab.key }"
            type="button"
            @click="switchTab(tab.key)"
          >
            {{ tab.label }}
          </button>
        </div>

        <div class="quote-hot-page__info-grid">
          <DsCard title="榜单说明" description="热榜会根据不同周期展示当下最受关注的内容。">
            <div class="quote-hot-page__info-stack">
              <div class="quote-hot-page__info-item">
                <span>统计方式</span>
                <strong>{{ scoreDescription }}</strong>
              </div>
              <div class="quote-hot-page__info-item">
                <span>刷新周期</span>
                <strong>{{ refreshText }}</strong>
              </div>
              <div class="quote-hot-page__info-item">
                <span>当前范围</span>
                <strong>{{ descriptionLine }}</strong>
              </div>
            </div>
          </DsCard>

          <DsCard title="创作建议" description="优质内容会进入更多用户视野，也更容易被热榜捕捉。">
            <div class="quote-hot-page__info-stack">
              <div class="quote-hot-page__info-item">
                <span>推荐动作</span>
                <strong>稳定更新并积累互动</strong>
              </div>
              <div class="quote-hot-page__info-item">
                <span>当前窗口</span>
                <strong>{{ windowText || "按全量热度计算" }}</strong>
              </div>
              <div class="quote-hot-page__info-item">
                <span>上榜门槛</span>
                <strong>{{ risingThresholdText || "系统自动评估" }}</strong>
              </div>
            </div>
            <template #footer>
              <div class="quote-hot-page__aside-actions">
                <DsButton label="进入创作中心" variant="secondary" @click="router.push('/creator/center')" />
                <DsButton label="发布新引文" @click="router.push('/quotes/create')" />
              </div>
            </template>
          </DsCard>
        </div>
      </template>

      <section v-if="pageState === 'ready'" class="quote-hot-page__feed">
        <DsCard
          v-for="item in hotContents"
          :key="item.contentId"
          class="quote-hot-page__item"
          variant="content"
          interactive
        >
          <div class="quote-hot-page__item-shell">
            <div class="quote-hot-page__rank-shell">
              <div class="quote-hot-page__rank" :class="`quote-hot-page__rank--${rankTone(item.rank)}`">
                {{ item.rank }}
              </div>
              <span class="quote-hot-page__rank-label">No.{{ item.rank }}</span>
            </div>

            <div class="quote-hot-page__item-main">
              <div class="quote-hot-page__badge-row">
                <span class="quote-hot-page__badge" :class="`quote-hot-page__badge--${trendTone(item.trend)}`">
                  {{ trendText(item.trend) }}
                </span>
                <span class="quote-hot-page__badge" :class="`quote-hot-page__badge--${rankChangeTone(item.rankChange)}`">
                  {{ rankChangeText(item.rankChange) }}
                </span>
                <span class="quote-hot-page__badge quote-hot-page__badge--neutral">
                  热度值 {{ formatNumber(item.heatValue) }}
                </span>
              </div>

              <router-link :to="`/quotes/${item.contentId}`" class="quote-hot-page__item-title">
                {{ item.quoteContent || "内容暂不可用" }}
              </router-link>

              <div class="quote-hot-page__meta-row">
                <span v-if="item.authorName">作者 {{ item.authorName }}</span>
                <span v-if="item.quoteId">内容 ID {{ item.quoteId }}</span>
                <span v-if="item.authorId">作者 ID {{ item.authorId }}</span>
              </div>

              <div class="quote-hot-page__stat-grid">
                <div class="quote-hot-page__stat-card">
                  <span>{{ primaryMetricLabel }}</span>
                  <strong>{{ formatNumber(primaryMetricValue(item)) }}</strong>
                </div>
                <div class="quote-hot-page__stat-card">
                  <span>{{ secondaryMetricLabel }}</span>
                  <strong>{{ formatNumber(secondaryMetricValue(item)) }}</strong>
                </div>
              </div>
            </div>
          </div>
        </DsCard>

        <div class="quote-hot-page__load-state">
          <DsButton
            v-if="hasMore && !loadingMore"
            label="加载更多"
            variant="secondary"
            @click="fetchContents()"
          />
          <p v-else-if="loadingMore">正在加载更多内容…</p>
          <p v-else-if="hotContents.length">已经看到全部热榜内容</p>
        </div>
      </section>

      <template #stateAction>
        <DsButton label="重新加载" @click="fetchContents(true)" />
      </template>
    </ContentFeedTemplate>

    <AppBottomNav v-if="isMobile" class="quote-hot-page__bottom-nav" />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { DsButton, DsCard, DsMetricCard } from "@/design-system";
import { fetchHotRankings } from "@/entities/quote/api";
import { useResponsiveDevice } from "@/shared/lib/device";
import { formatDate } from "@/shared/lib/time";
import { showToast } from "@/shared/lib/toast";
import ContentFeedTemplate from "@/widgets/layout/ContentFeedTemplate.vue";
import AppBottomNav from "@/widgets/navigation/AppBottomNav.vue";
import AppTopNav from "@/widgets/navigation/AppTopNav.vue";

const router = useRouter();
const { isMobile } = useResponsiveDevice();

const tabs = [
  { key: "all", label: "热门榜" },
  { key: "daily", label: "24 小时榜" },
  { key: "weekly", label: "本周榜" },
  { key: "monthly", label: "本月榜" },
  { key: "rising", label: "飙升榜" }
];

const titleMap = {
  all: "热门榜",
  daily: "24 小时榜",
  weekly: "本周榜",
  monthly: "本月榜",
  rising: "飙升榜"
};

const scoreSourceTextMap = {
  blended_heat: "综合累计热度与近期热度排序",
  recent_likes_24h: "按近 24 小时点赞热度排序",
  recent_likes_7d: "按近 7 天点赞热度排序",
  recent_likes_30d: "按近 30 天点赞热度排序",
  rising_score: "按增长速度与增长量综合排序"
};

const trendTextMap = {
  NEW: "新上榜",
  UP: "上升",
  DOWN: "下降",
  HOT: "持续热门",
  STABLE: "稳定"
};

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
const refreshText = computed(() =>
  rankMeta.value.refreshIntervalMinutes ? `${rankMeta.value.refreshIntervalMinutes} 分钟` : "以服务端刷新为准"
);
const windowText = computed(() => (rankMeta.value.windowHours ? `统计窗口 ${rankMeta.value.windowHours} 小时` : ""));
const risingThresholdText = computed(() =>
  rankMeta.value.risingMinCurrentLikes != null ? `最低上榜点赞数 ${rankMeta.value.risingMinCurrentLikes}` : ""
);
const descriptionLine = computed(() => [currentTitle.value, scoreDescription.value, windowText.value].filter(Boolean).join(" · "));
const updateTimeText = computed(() => (generatedAt.value ? formatDate(generatedAt.value, "YYYY-MM-DD HH:mm") : "刚刚"));
const hasMore = computed(() => hotContents.value.length < total.value);
const pageState = computed(() => {
  if (loading.value) return "loading";
  if (error.value) return "error";
  if (!hotContents.value.length) return "empty";
  return "ready";
});
const stateTitle = computed(() => (error.value ? error.value : "当前榜单暂时没有内容"));
const stateDescription = computed(() => (error.value ? "请稍后重试" : "新的热榜内容正在生成中。"));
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
  } catch (requestError) {
    error.value = requestError?.message || "加载失败，请稍后重试";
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
const shareTo = () => showToast("分享功能开发中…");
const trendText = (trend) => trendTextMap[trend] || "稳定";
const rankChangeText = (rankChange) => (rankChange == null ? "NEW" : rankChange > 0 ? `+${rankChange}` : rankChange < 0 ? `${rankChange}` : "持平");
const formatNumber = (num) => {
  const value = Number(num || 0);
  if (value >= 10000) return `${(value / 10000).toFixed(value >= 100000 ? 0 : 1)} 万`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)} 千`;
  return `${value}`;
};

const trendTone = (trend) => {
  if (trend === "UP") return "up";
  if (trend === "DOWN") return "down";
  if (trend === "NEW") return "new";
  if (trend === "HOT") return "hot";
  return "neutral";
};

const rankChangeTone = (rankChange) => {
  if (rankChange == null) return "new";
  if (rankChange > 0) return "up";
  if (rankChange < 0) return "down";
  return "neutral";
};

const rankTone = (rank) => {
  if (rank === 1) return "top";
  if (rank === 2) return "high";
  if (rank === 3) return "warm";
  return "base";
};

onMounted(() => {
  fetchContents(true);
});
</script>

<style scoped>
.quote-hot-page {
  min-height: 100vh;
  background:
    radial-gradient(circle at top left, rgba(255, 129, 66, 0.18), transparent 28rem),
    radial-gradient(circle at top right, rgba(46, 95, 255, 0.1), transparent 30rem),
    var(--ds-color-bg-app);
}

.quote-hot-page__hero,
.quote-hot-page__hero-copy,
.quote-hot-page__metric-grid,
.quote-hot-page__info-grid,
.quote-hot-page__feed {
  display: grid;
  gap: var(--ds-space-4);
}

.quote-hot-page__hero {
  gap: var(--ds-space-6);
  background:
    linear-gradient(135deg, rgba(255, 243, 235, 0.96), rgba(255, 255, 255, 0.92)),
    var(--ds-color-bg-surface);
}

.quote-hot-page__eyebrow {
  margin: 0;
  color: #e35b2d;
  font-size: var(--ds-font-size-xs);
  font-weight: var(--ds-font-weight-semibold);
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.quote-hot-page__title {
  margin: 0;
  font-size: clamp(2rem, 4vw, 3rem);
  line-height: 1.04;
  letter-spacing: -0.03em;
}

.quote-hot-page__description {
  margin: var(--ds-space-2) 0 0;
  max-width: 42rem;
  color: var(--ds-color-text-secondary);
  line-height: 1.8;
}

.quote-hot-page__hero-actions,
.quote-hot-page__tab-row,
.quote-hot-page__aside-actions,
.quote-hot-page__badge-row,
.quote-hot-page__meta-row {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-3);
}

.quote-hot-page__metric-grid {
  grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
}

.quote-hot-page__tab-row {
  overflow-x: auto;
  padding-bottom: 0.25rem;
}

.quote-hot-page__tab {
  min-height: 2.5rem;
  padding: 0 var(--ds-space-4);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-pill);
  background: rgba(255, 255, 255, 0.78);
  color: var(--ds-color-text-secondary);
  cursor: pointer;
  white-space: nowrap;
  transition:
    border-color var(--ds-motion-normal) var(--ds-ease-standard),
    background-color var(--ds-motion-normal) var(--ds-ease-standard),
    color var(--ds-motion-normal) var(--ds-ease-standard);
}

.quote-hot-page__tab--active {
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 25%, white);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 10%, white);
  color: var(--ds-color-brand-primary);
}

.quote-hot-page__info-grid {
  grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
}

.quote-hot-page__info-stack {
  display: grid;
  gap: var(--ds-space-3);
}

.quote-hot-page__info-item,
.quote-hot-page__stat-card {
  display: grid;
  gap: 0.35rem;
  padding: var(--ds-space-4);
  border: 1px solid color-mix(in srgb, var(--ds-color-border-default) 90%, white);
  border-radius: var(--ds-radius-xl);
  background: color-mix(in srgb, var(--ds-color-bg-muted) 74%, white);
}

.quote-hot-page__info-item span,
.quote-hot-page__stat-card span,
.quote-hot-page__rank-label {
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}

.quote-hot-page__info-item strong,
.quote-hot-page__stat-card strong {
  color: var(--ds-color-text-primary);
  font-size: 1.05rem;
}

.quote-hot-page__item-shell {
  display: grid;
  gap: var(--ds-space-4);
}

.quote-hot-page__rank-shell {
  display: grid;
  justify-items: start;
  gap: 0.5rem;
}

.quote-hot-page__rank {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  border-radius: 1rem;
  font-size: 1.125rem;
  font-weight: 700;
}

.quote-hot-page__rank--top {
  background: rgba(255, 213, 0, 0.2);
  color: #b26b00;
}

.quote-hot-page__rank--high {
  background: rgba(148, 163, 184, 0.22);
  color: #475569;
}

.quote-hot-page__rank--warm {
  background: rgba(251, 146, 60, 0.18);
  color: #c2410c;
}

.quote-hot-page__rank--base {
  background: rgba(37, 99, 235, 0.08);
  color: #2951c7;
}

.quote-hot-page__item-main {
  display: grid;
  gap: var(--ds-space-4);
  min-width: 0;
}

.quote-hot-page__badge {
  display: inline-flex;
  align-items: center;
  min-height: 1.9rem;
  padding: 0 var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  font-size: var(--ds-font-size-sm);
  font-weight: var(--ds-font-weight-semibold);
}

.quote-hot-page__badge--up {
  background: rgba(249, 115, 22, 0.12);
  color: #d9480f;
}

.quote-hot-page__badge--down {
  background: rgba(148, 163, 184, 0.18);
  color: #64748b;
}

.quote-hot-page__badge--new {
  background: rgba(245, 158, 11, 0.14);
  color: #b45309;
}

.quote-hot-page__badge--hot {
  background: rgba(225, 29, 72, 0.12);
  color: #be123c;
}

.quote-hot-page__badge--neutral {
  background: rgba(37, 99, 235, 0.08);
  color: #2951c7;
}

.quote-hot-page__item-title {
  color: var(--ds-color-text-primary);
  font-size: clamp(1.05rem, 2vw, 1.35rem);
  font-weight: 700;
  line-height: 1.8;
  text-decoration: none;
}

.quote-hot-page__item-title:hover {
  color: var(--ds-color-brand-primary);
}

.quote-hot-page__meta-row {
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}

.quote-hot-page__stat-grid {
  display: grid;
  gap: var(--ds-space-3);
}

.quote-hot-page__load-state {
  display: flex;
  justify-content: center;
  padding-bottom: calc(var(--ds-space-6) + env(safe-area-inset-bottom, 0px));
}

.quote-hot-page__load-state p {
  margin: 0;
  color: var(--ds-color-text-muted);
}

.quote-hot-page__bottom-nav {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
}

@media (min-width: 768px) {
  .quote-hot-page__hero {
    grid-template-columns: minmax(0, 1.4fr) minmax(18rem, 1fr);
    align-items: end;
  }

  .quote-hot-page__item-shell {
    grid-template-columns: auto minmax(0, 1fr);
    align-items: start;
  }

  .quote-hot-page__stat-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
