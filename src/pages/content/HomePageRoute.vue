<template>
  <div class="home-page" data-ui-theme="content">
    <ContentLandingTemplate wide>
      <template #hero>
        <!-- 英雄区 - 强化品牌叙事 -->
        <section id="hero" class="home-page__hero">
          <!-- 固定导航栏 - 玻璃态效果 -->
          <header class="home-page__nav-shell" :class="{ 'home-page__nav-shell--scrolled': isScrolled }">
            <!-- 品牌Logo -->
            <button type="button" class="home-page__brand" @click="scrollTo('hero')" aria-label="返回首页">
              <span class="home-page__brand-mark" aria-hidden="true">
                <span class="home-page__brand-outline"></span>
                <span class="home-page__brand-core"></span>
              </span>
              <div class="home-page__brand-copy">
                <strong>青书</strong>
                <span>专注阅读、摘录与内容创作</span>
              </div>
            </button>

            <!-- 导航菜单 -->
            <nav class="home-page__nav" aria-label="主导航">
              <button type="button" @click="scrollTo('edition')">本期内容</button>
              <button type="button" @click="scrollTo('positioning')">品牌理念</button>
              <button type="button" @click="scrollTo('entry')">立即体验</button>
            </nav>

            <!-- 操作按钮 -->
            <div class="home-page__actions">
              <template v-if="authenticated">
                <DsButton label="进入内容流" variant="secondary" @click="router.push('/quotes')" />
                <DsButton label="退出登录" @click="logout" />
              </template>
              <template v-else>
                <DsButton label="登录" variant="secondary" @click="router.push('/login')" />
                <DsButton label="注册账号" @click="router.push('/register')" />
              </template>
            </div>
          </header>

          <!-- 英雄区内容布局 - 双列结构 -->
          <div class="home-page__hero-layout">
            <!-- 左侧文案区 -->
            <div class="home-page__hero-copy">
              <p class="home-page__eyebrow">青书 · 正式版</p>
              <h1>
                <span>为隽永文字，</span>
                <br />
                <span>构建秩序化阅读空间</span>
              </h1>
              <p class="home-page__hero-description">
                青书秉持极简克制的设计理念，以稳定的结构、静谧的交互体验，承载阅读、摘录、整理、发布与回顾等核心行为。
                我们致力于让每一段文字脱离快餐式消费，获得妥善保存、正式陈列与长久价值。
              </p>

              <!-- 行动按钮 - 主次分明 -->
              <div class="home-page__cta-row">
                <DsButton label="立即注册" size="lg" variant="primary" @click="router.push('/register')" />
                <DsButton label="账号登录" size="lg" variant="secondary" @click="router.push('/login')" />
              </div>

              <!-- 数据展示 - 增强可信度 -->
              <div class="home-page__metric-strip">
                <div v-for="metric in heroMetrics" :key="metric.label" class="home-page__metric-item">
                  <span>{{ metric.label }}</span>
                  <strong>{{ metric.value }}</strong>
                </div>
              </div>
            </div>

            <!-- 右侧内容卡片展示区 - 视觉焦点 -->
            <aside class="home-page__poster-stage" aria-label="本期策展预览">
              <div class="home-page__poster-shadow"></div>
              <div class="home-page__poster-sheet"></div>

              <article class="home-page__poster-card">
                <div class="home-page__poster-head">
                  <span class="home-page__poster-badge">本期策展</span>
                  <span class="home-page__poster-issue">ISSUE 07</span>
                </div>

                <blockquote class="home-page__poster-quote">
                  <p>真正值得留存的语句，从不喧哗夺目，却能在岁月沉寂后，精准触碰内心深处的共鸣。</p>
                </blockquote>

                <footer class="home-page__poster-footer">
                  <div class="home-page__poster-author">
                    <strong>青书编辑部</strong>
                    <span>《夜读札记》精选段落</span>
                  </div>
                  <em class="home-page__poster-stats">2.3k 人收藏</em>
                </footer>
              </article>

              <article class="home-page__curatorial-note">
                <span class="home-page__curatorial-label">策展理念</span>
                <strong>内容价值优先于功能展示，极简而不失温度</strong>
              </article>
            </aside>
          </div>
        </section>
      </template>

      <!-- 本期内容区 - 三大核心线索 -->
      <section id="edition" class="home-page__section home-page__section--edition">
        <header class="home-page__section-head">
          <p class="home-page__eyebrow">内容矩阵</p>
          <h2>三大核心内容线索<br />打造可持续阅读的首页生态</h2>
          <p>
            青书首页摒弃传统功能堆砌与营销橱窗模式，以内容刊物为设计蓝本，用极简入口传递平台核心气质，
            让用户第一眼感知内容的力量，而非繁杂的功能干扰。
          </p>
        </header>

        <div class="home-page__lane-grid">
          <article 
            v-for="(lane, index) in lanes" 
            :key="lane.title" 
            class="home-page__lane-card" 
            :class="`home-page__lane-card--${lane.tone}`"
            :style="{ animationDelay: `${200 + index * 100}ms` }"
          >
            <header class="home-page__lane-head">
              <span class="home-page__lane-eyebrow">{{ lane.eyebrow }}</span>
              <em class="home-page__lane-meta">{{ lane.meta }}</em>
            </header>
            <h3>{{ lane.title }}</h3>
            <p>{{ lane.description }}</p>
          </article>
        </div>
      </section>

      <!-- 品牌理念区 - 深色背景强调 -->
      <section id="positioning" class="home-page__section home-page__section--manifesto">
        <div class="home-page__manifesto-shell">
          <div class="home-page__manifesto-copy">
            <p class="home-page__eyebrow home-page__eyebrow--inverse">品牌理念</p>
            <h2>我们坚信，文本的核心价值不在于瞬时消费，而在于秩序中理解、保存与永续重温</h2>
          </div>

          <div class="home-page__manifesto-grid">
            <article 
              v-for="(principle, index) in principles" 
              :key="principle.index" 
              class="home-page__manifesto-card"
              :style="{ animationDelay: `${200 + index * 100}ms` }"
            >
              <span class="home-page__manifesto-index">{{ principle.index }}</span>
              <strong>{{ principle.title }}</strong>
              <p>{{ principle.description }}</p>
            </article>
          </div>
        </div>
      </section>

      <!-- 行动入口区 - 最终转化 -->
      <section id="entry" class="home-page__section home-page__section--cta">
        <div class="home-page__cta-panel">
          <div class="home-page__cta-copy">
            <p class="home-page__eyebrow home-page__eyebrow--inverse">即刻启程</p>
            <h2>若你珍视文字的力量<br />青书将为你提供专属的内容栖息地</h2>
            <p>在这里，摘录、创作与回顾拥有正式的结构、稳定的表达与长久的记忆，让每一段文字都被温柔以待。</p>
          </div>

          <div class="home-page__cta-actions">
            <DsButton label="注册新账号" size="lg" variant="primary" @click="router.push('/register')" />
            <DsButton label="登录已有账号" size="lg" variant="secondary" @click="router.push('/login')" />
          </div>
        </div>
      </section>
    </ContentLandingTemplate>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";
import { useRouter } from "vue-router";
import { DsButton } from "@/design-system";
import ContentLandingTemplate from "@/widgets/layout/ContentLandingTemplate.vue";
import { useLogoutAction } from "@/features/auth/useLogoutAction";
import { useAuthSession } from "@/shared/auth/useAuthSession";

const router = useRouter();
const { authenticated } = useAuthSession();
const { logout } = useLogoutAction();
const isScrolled = ref(false);

// 监听滚动事件，实现导航栏样式变化
const handleScroll = () => {
  isScrolled.value = window.scrollY > 50;
};

onMounted(() => {
  window.addEventListener("scroll", handleScroll);
});

onUnmounted(() => {
  window.removeEventListener("scroll", handleScroll);
});

// 数据定义 - 增强语义化
const heroMetrics = [
  { label: "精选引文", value: "10k+" },
  { label: "活跃创作者", value: "5k+" },
  { label: "主题分类", value: "24" }
];

const lanes = [
  {
    eyebrow: "阅读札记",
    title: "让摘录与批注形成连贯的阅读轨迹",
    description: "围绕阅读札记、引文摘录与反复回看，构建适合长期沉淀的内容结构与使用路径，记录每一次深度思考。",
    meta: "长期更新",
    tone: "warm"
  },
  {
    eyebrow: "思想随笔",
    title: "将日常感悟沉淀为可反复品读的文字片段",
    description: "挣脱碎片化消费的束缚，让生活感悟与思想碎片成为可整理、保存与翻阅的个人专属内容库。",
    meta: "每日发布",
    tone: "light"
  },
  {
    eyebrow: "深度评论",
    title: "为长文、深思与观点表达保留专属空间",
    description: "赋予思考型文本更长的生命周期，搭配稳定的版式、舒缓的节奏与沉浸式表达氛围。",
    meta: "策展精选",
    tone: "deep"
  }
];

const principles = [
  { 
    index: "01", 
    title: "内容至上", 
    description: "用户核心感知应为内容价值，而非冗余功能干扰，回归文字本身的力量。"
  },
  { 
    index: "02", 
    title: "秩序恒久", 
    description: "高级感源于可复用的排版秩序与稳定结构，拒绝昙花一现的视觉堆砌。"
  },
  { 
    index: "03", 
    title: "气质独特", 
    description: "打造辨识度极高的品牌视觉，在同质化产品中形成独树一帜的风格印记。"
  }
];

// 平滑滚动
const scrollTo = (id: string) => {
  document.getElementById(id)?.scrollIntoView({ 
    behavior: "smooth", 
    block: "start" 
  });
};
</script>

<style scoped>
/* ============================================
   基础样式与背景 - 遵循 content 主题规范
   ============================================ */
.home-page {
  position: relative;
  min-height: 100vh;
  background:
    radial-gradient(circle at 12% 12%, color-mix(in srgb, var(--ds-color-brand-secondary) 16%, transparent), transparent 28%),
    radial-gradient(circle at 86% 12%, color-mix(in srgb, var(--ds-color-brand-primary) 12%, transparent), transparent 26%),
    linear-gradient(180deg,
      color-mix(in srgb, var(--ds-color-bg-app) 85%, white) 0%,
      var(--ds-color-bg-app) 100%
    );
  overflow-x: hidden;
}

/* 网格背景动画 - 增强书卷感 */
.home-page::before {
  content: "";
  position: fixed;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(to right, rgba(186, 169, 141, 0.05) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(186, 169, 141, 0.03) 1px, transparent 1px);
  background-size: 88px 88px;
  mask-image: radial-gradient(circle at center, black 28%, transparent 80%);
  opacity: 0.4;
  animation: home-grid-drift 20s ease-in-out infinite alternate;
  will-change: transform;
}

/* ============================================
   内容层级管理
   ============================================ */
.home-page__hero,
.home-page__section {
  position: relative;
  z-index: 1;
}

/* ============================================
   英雄区基础布局
   ============================================ */
.home-page__hero {
  display: grid;
  gap: clamp(var(--ds-space-6), 5vw, var(--ds-space-10));
}

/* ============================================
   导航栏 - 玻璃态悬浮效果（核心高级感组件）
   ============================================ */
.home-page__nav-shell {
  position: fixed;
  top: var(--ds-space-4);
  left: 50%;
  z-index: var(--ds-z-nav);
  width: min(calc(100vw - 2rem), var(--ds-layout-container-content-wide));
  transform: translateX(-50%);
  display: grid;
  gap: var(--ds-space-4);
  align-items: center;
  padding: var(--ds-space-4) var(--ds-space-5);
  border: 1px solid color-mix(in srgb, var(--ds-color-border-default) 88%, white);
  border-radius: var(--ds-radius-2xl);
  background: color-mix(in srgb, var(--ds-color-bg-surface) 90%, white);
  box-shadow: 0 12px 32px rgba(23, 32, 51, 0.06);
  backdrop-filter: blur(20px) saturate(180%);
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  animation: home-fade-up 800ms var(--ds-ease-standard) both;
}

/* 滚动后导航栏样式 - 更紧凑 */
.home-page__nav-shell--scrolled {
  top: var(--ds-space-2);
  padding: calc(var(--ds-space-3)) var(--ds-space-5);
  box-shadow: 0 20px 40px rgba(23, 32, 51, 0.1);
  border-color: color-mix(in srgb, var(--ds-color-border-default) 92%, white);
}

/* ============================================
   英雄区内容布局 - 双列结构
   ============================================ */
.home-page__hero-layout {
  display: grid;
  gap: clamp(var(--ds-space-6), 5vw, var(--ds-space-10));
  align-items: start;
  padding-top: clamp(8rem, 12vw, 9.5rem);
}

/* ============================================
   品牌Logo样式 - 强化识别度
   ============================================ */
.home-page__brand,
.home-page__nav button {
  border: none;
  background: transparent;
  cursor: pointer;
  transition: all 0.2s ease;
}

.home-page__brand {
  display: inline-flex;
  align-items: center;
  gap: var(--ds-space-3);
  color: var(--ds-color-text-primary);
  text-align: left;
}

.home-page__brand:hover {
  opacity: 0.9;
}

.home-page__brand-mark {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  border: 1px solid color-mix(in srgb, var(--ds-color-border-default) 85%, white);
  border-radius: 1.1rem;
  background:
    linear-gradient(145deg,
      color-mix(in srgb, var(--ds-color-bg-surface) 75%, white) 0%,
      color-mix(in srgb, var(--ds-color-brand-primary) 8%, white) 100%
    );
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8);
  transition: transform 0.3s ease;
}

.home-page__brand:hover .home-page__brand-mark {
  transform: scale(1.03);
}

.home-page__brand-outline,
.home-page__brand-core {
  position: absolute;
  border-radius: 999px;
  transition: all 0.3s ease;
}

.home-page__brand-outline {
  inset: 0.42rem;
  border: 1px solid color-mix(in srgb, var(--ds-color-brand-primary) 22%, transparent);
}

.home-page__brand-core {
  inset: 1.02rem;
  background: var(--ds-color-brand-primary);
}

/* ============================================
   品牌文字与标题排版
   ============================================ */
.home-page__brand-copy strong,
.home-page__brand-copy span,
.home-page__hero-copy h1,
.home-page__hero-description,
.home-page__poster-quote p,
.home-page__section-head h2 {
  margin: 0;
  line-height: 1.3;
}

.home-page__brand-copy span {
  display: block;
  margin-top: 0.15rem;
  color: var(--ds-color-text-secondary);
  font-size: var(--ds-font-size-sm);
}

/* ============================================
   导航菜单样式 - 下划线动效
   ============================================ */
.home-page__nav,
.home-page__actions,
.home-page__cta-row,
.home-page__cta-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-3);
}

.home-page__nav {
  justify-content: center;
}

.home-page__nav button {
  position: relative;
  padding: 0.4rem 0;
  color: var(--ds-color-text-secondary);
  font-size: var(--ds-font-size-sm);
  font-weight: 500;
}

/* 导航下划线动效 - 优雅展开 */
.home-page__nav button::after {
  content: "";
  position: absolute;
  left: 0;
  bottom: 0;
  width: 100%;
  height: 1.5px;
  background: var(--ds-color-brand-primary);
  transform: scaleX(0);
  transform-origin: center;
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.home-page__nav button:hover::after {
  transform: scaleX(1);
}

.home-page__nav button:hover {
  color: var(--ds-color-text-primary);
}

/* ============================================
   英雄区文案 - 层次分明
   ============================================ */
.home-page__hero-copy {
  display: grid;
  gap: var(--ds-space-5);
  animation: home-fade-up 900ms 100ms var(--ds-ease-standard) both;
}

/* 小标题样式 - Eyebrow */
.home-page__eyebrow {
  margin: 0;
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-xs);
  letter-spacing: var(--ds-letter-spacing-eyebrow);
  text-transform: uppercase;
  font-weight: 500;
}

.home-page__eyebrow--inverse {
  color: rgba(248, 250, 252, 0.75);
}

/* 主标题样式 - 使用 Display Font */
.home-page__hero-copy h1,
.home-page__section-head h2,
.home-page__manifesto-copy h2,
.home-page__cta-copy h2 {
  font-family: var(--ds-font-family-display);
  color: var(--ds-color-text-primary);
  letter-spacing: var(--ds-letter-spacing-tight);
  font-weight: 600;
}

.home-page__hero-copy h1 {
  max-width: 11ch;
  font-size: clamp(3.2rem, 5.8vw, 5.6rem);
  line-height: 0.95;
}

/* 描述文本 - 良好可读性 */
.home-page__hero-description,
.home-page__section-head p,
.home-page__lane-card p {
  color: var(--ds-color-text-secondary);
  font-size: 1rem;
  line-height: 1.8;
  max-width: 60ch;
}

/* ============================================
   数据展示区 - 增强可信度
   ============================================ */
.home-page__metric-strip {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-5);
  padding-top: var(--ds-space-2);
  border-top: 1px solid color-mix(in srgb, var(--ds-color-border-default) 85%, white);
}

.home-page__metric-item {
  display: grid;
  gap: 0.2rem;
}

.home-page__metric-item span {
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-xs);
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.home-page__metric-item strong {
  color: var(--ds-color-text-primary);
  font-size: clamp(1.3rem, 2vw, 1.8rem);
  line-height: 1;
  font-weight: 600;
}

/* ============================================
   内容卡片展示区 - 视觉焦点（核心创新点）
   ============================================ */
.home-page__poster-stage {
  position: relative;
  min-height: 36rem;
  margin-top: var(--ds-space-4);
  animation: home-fade-up 900ms 200ms var(--ds-ease-standard) both;
}

.home-page__poster-shadow,
.home-page__poster-sheet,
.home-page__poster-card,
.home-page__curatorial-note {
  position: absolute;
  border-radius: 2rem;
}

.home-page__poster-shadow,
.home-page__poster-sheet {
  inset: 0;
  border: 1px solid color-mix(in srgb, var(--ds-color-border-default) 88%, white);
  background: color-mix(in srgb, var(--ds-color-bg-surface) 78%, white);
  box-shadow: var(--ds-shadow-sm);
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.home-page__poster-shadow {
  transform: rotate(-6deg) translate(-1.8rem, 1rem);
}

.home-page__poster-sheet {
  transform: rotate(4deg) translate(1.2rem, -0.6rem);
}

/* 核心卡片 - 深墨蓝背景，强化品牌感 */
.home-page__poster-card {
  inset: 0;
  display: grid;
  gap: var(--ds-space-5);
  padding: clamp(var(--ds-space-5), 4vw, var(--ds-space-8));
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--ds-color-brand-primary) 22%, white);
  background:
    radial-gradient(circle at top right, rgba(176, 123, 45, 0.12), transparent 25%),
    linear-gradient(155deg, #192743 0%, #22324f 54%, #2a3a58 100%);
  box-shadow: 0 28px 70px rgba(18, 28, 46, 0.22);
  transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), 
              box-shadow 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform;
}

/* 卡片悬浮高级动效 - 微上浮效果 */
.home-page__poster-stage:hover .home-page__poster-card {
  transform: translateY(-0.4rem) rotate(-0.3deg) scale(1.01);
  box-shadow: 0 38px 90px rgba(18, 28, 46, 0.28);
}

.home-page__poster-stage:hover .home-page__poster-shadow {
  transform: rotate(-6.5deg) translate(-2rem, 1.2rem);
}

.home-page__poster-stage:hover .home-page__poster-sheet {
  transform: rotate(4.5deg) translate(1.4rem, -0.8rem);
}

.home-page__poster-card::before {
  content: "";
  position: absolute;
  inset: 1.1rem;
  border: 1px solid rgba(248, 250, 252, 0.08);
  border-radius: 1.6rem;
}

.home-page__poster-card::after {
  content: "07";
  position: absolute;
  right: 1.8rem;
  top: 1.2rem;
  color: rgba(248, 250, 252, 0.06);
  font-family: var(--ds-font-family-mono);
  font-size: clamp(5.2rem, 10vw, 8.2rem);
  font-weight: var(--ds-font-weight-bold);
  line-height: 1;
}

/* ============================================
   卡片头部与底部 - 清晰信息层级
   ============================================ */
.home-page__poster-head,
.home-page__poster-footer {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
}

.home-page__poster-badge {
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  padding: 0 var(--ds-space-3);
  border: 1px solid rgba(248, 250, 252, 0.14);
  border-radius: var(--ds-radius-pill);
  background: rgba(248, 250, 252, 0.08);
  color: rgba(248, 250, 252, 0.9);
  font-size: var(--ds-font-size-sm);
  font-weight: 500;
}

.home-page__poster-issue,
.home-page__poster-footer span,
.home-page__poster-stats {
  color: rgba(248, 250, 252, 0.75);
}

/* 引用文本 - 使用 blockquote 语义化 */
.home-page__poster-quote p {
  position: relative;
  color: rgba(248, 250, 252, 0.98);
  font-family: var(--ds-font-family-display);
  font-size: clamp(2rem, 2.8vw, 3.2rem);
  line-height: 1.5;
  font-weight: 500;
  margin: 0;
}

.home-page__poster-author strong {
  display: block;
  color: #f8fafc;
  font-size: 1.05rem;
  font-weight: 600;
}

.home-page__poster-author span {
  display: block;
  margin-top: 0.25rem;
}

.home-page__poster-stats {
  font-style: normal;
  white-space: nowrap;
}

/* ============================================
   策展说明标签 - 浮动便签效果
   ============================================ */
.home-page__curatorial-note {
  top: -0.85rem;
  right: -1.2rem;
  width: 15rem;
  display: grid;
  gap: 0.35rem;
  padding: var(--ds-space-4);
  border: 1px solid color-mix(in srgb, var(--ds-color-border-default) 88%, white);
  background: color-mix(in srgb, var(--ds-color-bg-surface) 96%, white);
  box-shadow: var(--ds-shadow-md);
  transform: rotate(5deg);
  transition: transform 0.3s ease;
}

.home-page__curatorial-note:hover {
  transform: rotate(3deg) scale(1.02);
}

.home-page__curatorial-label {
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-xs);
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.home-page__curatorial-note strong {
  color: var(--ds-color-text-primary);
  font-size: 1rem;
  line-height: 1.5;
  font-weight: 500;
}

/* ============================================
   通用区块样式
   ============================================ */
.home-page__section {
  display: grid;
  gap: var(--ds-space-8);
  padding: var(--ds-space-12) 0;
}

.home-page__section-head {
  display: grid;
  gap: var(--ds-space-4);
  max-width: 800px;
}

.home-page__section-head h2 {
  max-width: 16ch;
  font-size: clamp(2.4rem, 4.2vw, 4rem);
  line-height: 1.05;
}

/* ============================================
   内容卡片网格 - 三种风格变体
   ============================================ */
.home-page__lane-grid {
  display: grid;
  gap: var(--ds-space-5);
}

.home-page__lane-card {
  display: grid;
  gap: var(--ds-space-4);
  min-height: 18rem;
  padding: clamp(var(--ds-space-5), 3vw, var(--ds-space-6));
  border: 1px solid color-mix(in srgb, var(--ds-color-border-default) 88%, white);
  border-radius: var(--ds-radius-2xl);
  background: color-mix(in srgb, var(--ds-color-bg-surface) 92%, white);
  box-shadow: var(--ds-shadow-sm);
  transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
  animation: home-fade-up 800ms var(--ds-ease-standard) both;
  will-change: transform;
}

/* 卡片悬浮效果 - 微上浮 */
.home-page__lane-card:hover {
  transform: translateY(-6px);
  box-shadow: var(--ds-shadow-md);
  border-color: color-mix(in srgb, var(--ds-color-border-default) 95%, white);
}

/* 三种风格卡片 - warm/light/deep */
.home-page__lane-card--warm {
  background:
    radial-gradient(circle at top right, rgba(176, 123, 45, 0.12), transparent 28%),
    color-mix(in srgb, var(--ds-color-bg-surface) 90%, white);
}

.home-page__lane-card--light {
  background:
    radial-gradient(circle at bottom left, rgba(35, 79, 125, 0.08), transparent 28%),
    color-mix(in srgb, var(--ds-color-bg-surface) 94%, white);
}

.home-page__lane-card--deep {
  background: linear-gradient(150deg, #162338 0%, #22324d 100%);
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 24%, white);
}

.home-page__lane-card--deep h3,
.home-page__lane-card--deep p,
.home-page__lane-card--deep .home-page__lane-eyebrow {
  color: rgba(248, 250, 252, 0.95);
}

.home-page__lane-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
}

.home-page__lane-eyebrow,
.home-page__lane-meta {
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-xs);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  font-style: normal;
  font-weight: 500;
}

.home-page__lane-card h3 {
  color: var(--ds-color-text-primary);
  font-size: clamp(1.8rem, 2.2vw, 2.3rem);
  line-height: 1.2;
  font-weight: 600;
}

/* ============================================
   品牌理念区块 - 深色背景强调
   ============================================ */
.home-page__section--manifesto {
  padding-top: var(--ds-space-4);
}

.home-page__manifesto-shell {
  display: grid;
  gap: var(--ds-space-6);
  padding: clamp(var(--ds-space-6), 4vw, var(--ds-space-9));
  border-radius: 2rem;
  background:
    radial-gradient(circle at top right, rgba(176, 123, 45, 0.14), transparent 28%),
    linear-gradient(150deg, #131f36 0%, #1d2942 54%, #243149 100%);
  box-shadow: var(--ds-shadow-lg);
}

.home-page__manifesto-copy h2,
.home-page__manifesto-card strong,
.home-page__manifesto-card p {
  color: #f8fafc;
}

.home-page__manifesto-grid {
  display: grid;
  gap: var(--ds-space-4);
}

.home-page__manifesto-card {
  display: grid;
  gap: var(--ds-space-2);
  padding: var(--ds-space-5);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: var(--ds-radius-xl);
  background: rgba(255, 255, 255, 0.05);
  transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
  animation: home-fade-up 800ms var(--ds-ease-standard) both;
}

.home-page__manifesto-card:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: translateY(-4px);
}

.home-page__manifesto-index {
  color: rgba(248, 250, 252, 0.7);
  font-size: var(--ds-font-size-xs);
  font-weight: var(--ds-font-weight-bold);
  letter-spacing: var(--ds-letter-spacing-eyebrow);
  text-transform: uppercase;
}

/* ============================================
   行动入口区块 - 最终转化区
   ============================================ */
.home-page__section--cta {
  padding-bottom: var(--ds-space-8);
}

.home-page__cta-panel {
  display: grid;
  gap: var(--ds-space-6);
  padding: clamp(var(--ds-space-6), 4vw, var(--ds-space-9));
  border: 1px solid color-mix(in srgb, var(--ds-color-border-default) 80%, white);
  border-radius: 2rem;
  background:
    radial-gradient(circle at left center, color-mix(in srgb, var(--ds-color-brand-secondary) 12%, transparent), transparent 28%),
    linear-gradient(145deg, #162338 0%, #1f2d47 52%, #283651 100%);
  box-shadow: var(--ds-shadow-lg);
  animation: home-fade-up 800ms 200ms var(--ds-ease-standard) both;
}

.home-page__cta-copy {
  display: grid;
  gap: var(--ds-space-4);
}

.home-page__cta-copy h2 {
  max-width: 18ch;
  font-size: clamp(2.2rem, 4vw, 3.8rem);
  line-height: 1.05;
}

.home-page__cta-copy p {
  color: rgba(248, 250, 252, 0.85);
  font-size: 1rem;
  line-height: 1.8;
  max-width: 55ch;
}

/* ============================================
   核心动画 - fade-up 入场效果
   ============================================ */
@keyframes home-fade-up {
  from {
    opacity: 0;
    transform: translateY(1.5rem);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 网格背景漂移动画 */
@keyframes home-grid-drift {
  from {
    transform: translate3d(0, 0, 0);
  }
  to {
    transform: translate3d(0, -1.2rem, 0);
  }
}

/* ============================================
   响应式适配 - 移动端 (< 960px)
   ============================================ */
@media (max-width: 959px) {
  .home-page__nav-shell {
    position: fixed;
    width: calc(100vw - 1rem);
    top: 0.5rem;
    padding: var(--ds-space-3);
  }

  .home-page__hero-layout {
    padding-top: 9rem;
  }

  .home-page__hero-copy h1 {
    max-width: none;
    font-size: clamp(2.6rem, 10vw, 4rem);
    line-height: 1.05;
  }

  .home-page__poster-stage {
    min-height: 26rem;
    margin-top: 0;
  }

  /* 移动端隐藏策展说明标签，减少复杂度 */
  .home-page__curatorial-note {
    display: none;
  }

  .home-page__section {
    padding: var(--ds-space-10) 0;
  }
}

/* ============================================
   响应式适配 - 桌面端 (≥ 960px)
   ============================================ */
@media (min-width: 960px) {
  .home-page__nav-shell {
    grid-template-columns: auto 1fr auto;
  }

  .home-page__hero-layout {
    grid-template-columns: minmax(0, 0.95fr) minmax(28rem, 1.05fr);
  }

  .home-page__lane-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .home-page__manifesto-shell {
    grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
    align-items: start;
  }

  .home-page__manifesto-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .home-page__cta-panel {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: end;
  }
}

/* ============================================
   减少动画模式适配 - 无障碍支持
   ============================================ */
@media (prefers-reduced-motion: reduce) {
  .home-page::before,
  .home-page__nav-shell,
  .home-page__hero-copy,
  .home-page__poster-stage,
  .home-page__lane-card,
  .home-page__manifesto-card,
  .home-page__cta-panel {
    animation: none;
    transition: none;
  }

  .home-page__poster-stage:hover .home-page__poster-card,
  .home-page__lane-card:hover,
  .home-page__manifesto-card:hover {
    transform: none;
  }
}
</style>