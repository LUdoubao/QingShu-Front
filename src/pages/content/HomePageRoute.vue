<template>
  <div class="homepage" data-ui-theme="content">
    <!-- 全局导航 -->
    <header class="homepage__nav">
      <div class="homepage__nav-inner">
        <button class="homepage__brand" @click="scrollToTop" aria-label="青书首页">
          <span class="homepage__brand-icon" aria-hidden="true">青</span>
          <span class="homepage__brand-text">青书</span>
        </button>

        <nav class="homepage__menu" aria-label="主导航">
          <button class="homepage__menu-item" @click="scrollToSection('featured')">精选</button>
          <button class="homepage__menu-item" @click="scrollToSection('categories')">分类</button>
          <button class="homepage__menu-item" @click="scrollToSection('community')">社区</button>
        </nav>

        <div class="homepage__actions">
          <template v-if="!authenticated">
            <DsButton label="登录" variant="ghost" size="sm" @click="router.push('/login')" />
            <DsButton label="注册" variant="primary" size="sm" @click="router.push('/register')" />
          </template>
          <template v-else>
            <DsButton label="进入书房" variant="primary" size="sm" @click="router.push('/quotes')" />
          </template>
        </div>
      </div>
    </header>

    <!-- Hero 区：全屏沉浸式引用 -->
    <section class="homepage__hero" id="hero">
      <div class="homepage__hero-content">
        <p class="homepage__eyebrow">每日精选</p>
        
        <blockquote class="homepage__quote">
          <p class="homepage__quote-text">
            阅读不是为了逃避生活，而是为了更深刻地理解它。
          </p>
          <footer class="homepage__quote-source">
            <cite>赫尔曼·黑塞</cite>
            <span class="homepage__quote-meta">《德米安》</span>
          </footer>
        </blockquote>

        <div class="homepage__hero-actions">
          <DsButton 
            label="开始阅读" 
            variant="primary" 
            size="lg"
            @click="router.push('/quotes')" 
          />
          <DsButton 
            label="浏览专题" 
            variant="secondary" 
            size="lg"
            @click="scrollToSection('categories')" 
          />
        </div>
      </div>

      <!-- 滚动提示 -->
      <button 
        class="homepage__scroll-hint" 
        @click="scrollToSection('featured')"
        aria-label="向下滚动查看精选内容"
      >
        <span>向下探索</span>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 5V19M12 19L5 12M12 19L19 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
    </section>

    <!-- 精选内容流 -->
    <section class="homepage__section" id="featured">
      <header class="homepage__section-header">
        <h2 class="homepage__section-title">本周精选</h2>
        <p class="homepage__section-desc">编辑团队精心挑选的深度阅读内容</p>
      </header>

      <div class="homepage__featured-grid">
        <article 
          v-for="(item, index) in featuredItems" 
          :key="index"
          class="homepage__featured-card"
          :class="`homepage__featured-card--${item.tone}`"
        >
          <div class="homepage__featured-tag">{{ item.category }}</div>
          <h3 class="homepage__featured-title">{{ item.title }}</h3>
          <p class="homepage__featured-excerpt">{{ item.excerpt }}</p>
          <footer class="homepage__featured-footer">
            <span class="homepage__featured-author">{{ item.author }}</span>
            <span class="homepage__featured-stats">{{ item.reads }} 次阅读</span>
          </footer>
        </article>
      </div>
    </section>

    <!-- 内容分类 -->
    <section class="homepage__section homepage__section--alt" id="categories">
      <header class="homepage__section-header">
        <h2 class="homepage__section-title">探索主题</h2>
        <p class="homepage__section-desc">按兴趣发现属于你的阅读空间</p>
      </header>

      <div class="homepage__categories-grid">
        <button 
          v-for="category in categories" 
          :key="category.name"
          class="homepage__category-card"
          @click="navigateToCategory(category.slug)"
        >
          <span class="homepage__category-icon" aria-hidden="true">{{ category.icon }}</span>
          <strong class="homepage__category-name">{{ category.name }}</strong>
          <span class="homepage__category-count">{{ category.count }} 篇内容</span>
        </button>
      </div>
    </section>

    <!-- 社区数据 -->
    <section class="homepage__section" id="community">
      <div class="homepage__stats-panel">
        <div class="homepage__stats-content">
          <h2 class="homepage__stats-title">加入阅读社区</h2>
          <p class="homepage__stats-desc">与数千名热爱文字的人一起，构建深度阅读的习惯</p>
          
          <div class="homepage__stats-grid">
            <div v-for="stat in communityStats" :key="stat.label" class="homepage__stat-item">
              <strong class="homepage__stat-value">{{ stat.value }}</strong>
              <span class="homepage__stat-label">{{ stat.label }}</span>
            </div>
          </div>

          <div class="homepage__stats-actions">
            <DsButton 
              label="立即加入" 
              variant="primary" 
              size="lg"
              @click="router.push('/register')" 
            />
          </div>
        </div>
      </div>
    </section>

    <!-- 页脚 -->
    <footer class="homepage__footer">
      <div class="homepage__footer-content">
        <p class="homepage__footer-brand">青书 · 专注阅读与创作</p>
        <nav class="homepage__footer-links" aria-label="页脚导航">
          <a href="/about">关于</a>
          <a href="/privacy">隐私</a>
          <a href="/terms">条款</a>
          <a href="/contact">联系</a>
        </nav>
        <p class="homepage__footer-copy">© 2026 青书. All rights reserved.</p>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import { DsButton } from "@/design-system";
import { useAuthSession } from "@/shared/auth/useAuthSession";

const router = useRouter();
const { authenticated } = useAuthSession();

// 平滑滚动到顶部
const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
};

// 平滑滚动到指定区域
const scrollToSection = (id: string) => {
  document.getElementById(id)?.scrollIntoView({ 
    behavior: "smooth", 
    block: "start" 
  });
};

// 导航到分类
const navigateToCategory = (slug: string) => {
  router.push(`/quotes?category=${slug}`);
};

// 精选内容数据
const featuredItems = [
  {
    category: "文学",
    title: "在孤独中寻找自由",
    excerpt: "真正的自由不是逃离束缚，而是在内心建立秩序。当我们学会与自己相处，才能找到真正的平静。",
    author: "林清玄",
    reads: "3.2k",
    tone: "warm"
  },
  {
    category: "哲学",
    title: "存在的勇气",
    excerpt: "面对虚无的勇气，恰恰是生命最深刻的肯定。每一次选择，都是对存在意义的重新确认。",
    author: "保罗·蒂利希",
    reads: "2.8k",
    tone: "deep"
  },
  {
    category: "生活",
    title: "慢下来的艺术",
    excerpt: "在快节奏的时代，慢下来成为一种反抗。给自己留白，让思考有空间生长。",
    author: "卡尔·奥诺雷",
    reads: "4.1k",
    tone: "light"
  }
];

// 分类数据
const categories = [
  { name: "文学随笔", slug: "literature", icon: "📖", count: "1,234" },
  { name: "哲学思考", slug: "philosophy", icon: "💭", count: "856" },
  { name: "生活感悟", slug: "life", icon: "🌱", count: "2,103" },
  { name: "读书笔记", slug: "reading", icon: "📚", count: "1,567" },
  { name: "诗歌散文", slug: "poetry", icon: "✍️", count: "923" },
  { name: "历史人文", slug: "history", icon: "🏛️", count: "678" }
];

// 社区统计数据
const communityStats = [
  { label: "活跃读者", value: "12,000+" },
  { label: "精选内容", value: "8,500+" },
  { label: "创作者", value: "3,200+" },
  { label: "每日新增", value: "150+" }
];

// 监听滚动，添加导航栏样式
let lastScrollY = 0;
const handleScroll = () => {
  const nav = document.querySelector(".homepage__nav");
  if (!nav) return;

  const currentScrollY = window.scrollY;
  
  if (currentScrollY > 100) {
    nav.classList.add("homepage__nav--scrolled");
  } else {
    nav.classList.remove("homepage__nav--scrolled");
  }

  lastScrollY = currentScrollY;
};

onMounted(() => {
  window.addEventListener("scroll", handleScroll, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener("scroll", handleScroll);
});
</script>

<style scoped>
/* ============================================
   基础布局
   ============================================ */
.homepage {
  min-height: 100vh;
  background: var(--ds-color-bg-app);
  color: var(--ds-color-text-primary);
}

/* ============================================
   导航栏 - 极简透明风格
   ============================================ */
.homepage__nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: var(--ds-z-nav);
  padding: var(--ds-space-4) var(--ds-space-6);
  transition: all var(--ds-motion-normal) var(--ds-ease-standard);
  background: transparent;
}

.homepage__nav--scrolled {
  background: color-mix(in srgb, var(--ds-color-bg-surface) 95%, transparent);
  backdrop-filter: blur(12px);
  box-shadow: 0 1px 0 var(--ds-color-border-default);
}

.homepage__nav-inner {
  max-width: var(--ds-layout-container-content-wide);
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-4);
}

/* 品牌标识 */
.homepage__brand {
  display: flex;
  align-items: center;
  gap: var(--ds-space-2);
  border: none;
  background: transparent;
  cursor: pointer;
  padding: 0;
}

.homepage__brand-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  background: var(--ds-color-brand-primary);
  color: white;
  border-radius: var(--ds-radius-sm);
  font-family: var(--ds-font-family-display);
  font-size: var(--ds-font-size-lg);
  font-weight: var(--ds-font-weight-bold);
}

.homepage__brand-text {
  font-family: var(--ds-font-family-display);
  font-size: var(--ds-font-size-xl);
  font-weight: var(--ds-font-weight-semibold);
  color: var(--ds-color-text-primary);
}

/* 导航菜单 */
.homepage__menu {
  display: flex;
  gap: var(--ds-space-6);
}

.homepage__menu-item {
  border: none;
  background: transparent;
  color: var(--ds-color-text-secondary);
  font-size: var(--ds-font-size-sm);
  font-weight: var(--ds-font-weight-medium);
  cursor: pointer;
  padding: var(--ds-space-2) 0;
  position: relative;
  transition: color var(--ds-motion-fast) var(--ds-ease-standard);
}

.homepage__menu-item::after {
  content: "";
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--ds-color-brand-primary);
  transform: scaleX(0);
  transition: transform var(--ds-motion-normal) var(--ds-ease-standard);
}

.homepage__menu-item:hover {
  color: var(--ds-color-text-primary);
}

.homepage__menu-item:hover::after {
  transform: scaleX(1);
}

.homepage__actions {
  display: flex;
  gap: var(--ds-space-3);
}

/* ============================================
   Hero 区 - 全屏沉浸式引用
   ============================================ */
.homepage__hero {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--ds-space-16) var(--ds-space-6);
  position: relative;
  background: 
    radial-gradient(circle at 20% 50%, color-mix(in srgb, var(--ds-color-brand-primary) 8%, transparent), transparent 50%),
    radial-gradient(circle at 80% 80%, color-mix(in srgb, var(--ds-color-brand-secondary) 6%, transparent), transparent 50%);
}

.homepage__hero-content {
  max-width: 800px;
  text-align: center;
  animation: fadeInUp 800ms var(--ds-ease-standard) both;
}

.homepage__eyebrow {
  font-size: var(--ds-font-size-xs);
  letter-spacing: var(--ds-letter-spacing-eyebrow);
  text-transform: uppercase;
  color: var(--ds-color-text-muted);
  margin-bottom: var(--ds-space-6);
}

/* 引用块 - 核心视觉焦点 */
.homepage__quote {
  margin: 0 0 var(--ds-space-8);
  padding: 0;
  border: none;
}

.homepage__quote-text {
  font-family: var(--ds-font-family-display);
  font-size: clamp(2rem, 5vw, 3.5rem);
  line-height: 1.4;
  color: var(--ds-color-text-primary);
  font-weight: var(--ds-font-weight-medium);
  margin: 0 0 var(--ds-space-4);
}

.homepage__quote-source {
  display: flex;
  flex-direction: column;
  gap: var(--ds-space-1);
  font-size: var(--ds-font-size-md);
  color: var(--ds-color-text-secondary);
}

.homepage__quote-source cite {
  font-style: normal;
  font-weight: var(--ds-font-weight-semibold);
}

.homepage__quote-meta {
  font-size: var(--ds-font-size-sm);
  color: var(--ds-color-text-muted);
}

/* Hero 操作按钮 */
.homepage__hero-actions {
  display: flex;
  gap: var(--ds-space-4);
  justify-content: center;
  margin-top: var(--ds-space-8);
}

/* 滚动提示 */
.homepage__scroll-hint {
  position: absolute;
  bottom: var(--ds-space-8);
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ds-space-2);
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-xs);
  background: transparent;
  border: none;
  cursor: pointer;
  padding: var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  transition: all var(--ds-motion-normal) var(--ds-ease-standard);
  animation: bounce 2s infinite;
}

.homepage__scroll-hint:hover {
  color: var(--ds-color-brand-primary);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 8%, transparent);
  animation-play-state: paused;
}

@keyframes bounce {
  0%, 100% { transform: translateX(-50%) translateY(0); }
  50% { transform: translateX(-50%) translateY(-8px); }
}

/* ============================================
   通用区块样式
   ============================================ */
.homepage__section {
  padding: var(--ds-space-16) var(--ds-space-6);
  max-width: var(--ds-layout-container-content-wide);
  margin: 0 auto;
}

.homepage__section--alt {
  background: color-mix(in srgb, var(--ds-color-bg-muted) 50%, transparent);
  max-width: 100%;
  padding-left: 0;
  padding-right: 0;
}

.homepage__section--alt > * {
  max-width: var(--ds-layout-container-content-wide);
  margin-left: auto;
  margin-right: auto;
  padding-left: var(--ds-space-6);
  padding-right: var(--ds-space-6);
}

.homepage__section-header {
  text-align: center;
  margin-bottom: var(--ds-space-10);
}

.homepage__section-title {
  font-family: var(--ds-font-family-display);
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: var(--ds-font-weight-semibold);
  color: var(--ds-color-text-primary);
  margin: 0 0 var(--ds-space-3);
  letter-spacing: var(--ds-letter-spacing-tight);
}

.homepage__section-desc {
  font-size: var(--ds-font-size-md);
  color: var(--ds-color-text-secondary);
  line-height: 1.6;
  max-width: 600px;
  margin: 0 auto;
}

/* ============================================
   精选内容网格
   ============================================ */
.homepage__featured-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: var(--ds-space-6);
}

.homepage__featured-card {
  padding: var(--ds-space-6);
  border-radius: var(--ds-radius-xl);
  border: 1px solid var(--ds-color-border-default);
  background: var(--ds-color-bg-surface);
  transition: all var(--ds-motion-normal) var(--ds-ease-standard);
  cursor: pointer;
}

.homepage__featured-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--ds-shadow-md);
  border-color: var(--ds-color-border-strong);
}

.homepage__featured-tag {
  display: inline-block;
  padding: var(--ds-space-1) var(--ds-space-3);
  background: var(--ds-color-bg-muted);
  color: var(--ds-color-text-secondary);
  font-size: var(--ds-font-size-xs);
  border-radius: var(--ds-radius-pill);
  margin-bottom: var(--ds-space-4);
}

.homepage__featured-title {
  font-size: var(--ds-font-size-lg);
  font-weight: var(--ds-font-weight-semibold);
  color: var(--ds-color-text-primary);
  margin: 0 0 var(--ds-space-3);
  line-height: 1.4;
}

.homepage__featured-excerpt {
  font-size: var(--ds-font-size-sm);
  color: var(--ds-color-text-secondary);
  line-height: 1.7;
  margin: 0 0 var(--ds-space-4);
}

.homepage__featured-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: var(--ds-font-size-xs);
  color: var(--ds-color-text-muted);
}

.homepage__featured-author {
  font-weight: var(--ds-font-weight-medium);
}

/* ============================================
   分类网格
   ============================================ */
.homepage__categories-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--ds-space-4);
}

.homepage__category-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ds-space-3);
  padding: var(--ds-space-6);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: var(--ds-color-bg-surface);
  cursor: pointer;
  transition: all var(--ds-motion-normal) var(--ds-ease-standard);
}

.homepage__category-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--ds-shadow-md);
  border-color: var(--ds-color-brand-primary);
}

.homepage__category-icon {
  font-size: 2.5rem;
  line-height: 1;
}

.homepage__category-name {
  font-size: var(--ds-font-size-md);
  font-weight: var(--ds-font-weight-semibold);
  color: var(--ds-color-text-primary);
}

.homepage__category-count {
  font-size: var(--ds-font-size-xs);
  color: var(--ds-color-text-muted);
}

/* ============================================
   社区统计面板
   ============================================ */
.homepage__stats-panel {
  background: linear-gradient(135deg, var(--ds-color-brand-primary) 0%, #1a3a5c 100%);
  border-radius: var(--ds-radius-2xl);
  padding: var(--ds-space-12) var(--ds-space-6);
  color: white;
}

.homepage__stats-content {
  max-width: 800px;
  margin: 0 auto;
  text-align: center;
}

.homepage__stats-title {
  font-family: var(--ds-font-family-display);
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: var(--ds-font-weight-semibold);
  margin: 0 0 var(--ds-space-3);
}

.homepage__stats-desc {
  font-size: var(--ds-font-size-md);
  opacity: 0.9;
  line-height: 1.6;
  margin: 0 0 var(--ds-space-8);
}

.homepage__stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: var(--ds-space-6);
  margin-bottom: var(--ds-space-8);
}

.homepage__stat-item {
  display: flex;
  flex-direction: column;
  gap: var(--ds-space-2);
}

.homepage__stat-value {
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: var(--ds-font-weight-bold);
  line-height: 1;
}

.homepage__stat-label {
  font-size: var(--ds-font-size-sm);
  opacity: 0.8;
}

.homepage__stats-actions {
  display: flex;
  justify-content: center;
}

/* ============================================
   页脚
   ============================================ */
.homepage__footer {
  padding: var(--ds-space-10) var(--ds-space-6);
  border-top: 1px solid var(--ds-color-border-default);
  background: var(--ds-color-bg-surface);
}

.homepage__footer-content {
  max-width: var(--ds-layout-container-content-wide);
  margin: 0 auto;
  text-align: center;
}

.homepage__footer-brand {
  font-family: var(--ds-font-family-display);
  font-size: var(--ds-font-size-lg);
  font-weight: var(--ds-font-weight-semibold);
  color: var(--ds-color-text-primary);
  margin: 0 0 var(--ds-space-4);
}

.homepage__footer-links {
  display: flex;
  justify-content: center;
  gap: var(--ds-space-6);
  margin-bottom: var(--ds-space-4);
}

.homepage__footer-links a {
  color: var(--ds-color-text-secondary);
  text-decoration: none;
  font-size: var(--ds-font-size-sm);
  transition: color var(--ds-motion-fast) var(--ds-ease-standard);
}

.homepage__footer-links a:hover {
  color: var(--ds-color-text-primary);
}

.homepage__footer-copy {
  font-size: var(--ds-font-size-xs);
  color: var(--ds-color-text-muted);
  margin: 0;
}

/* ============================================
   动画
   ============================================ */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* ============================================
   响应式设计
   ============================================ */
@media (max-width: 768px) {
  .homepage__nav {
    padding: var(--ds-space-3) var(--ds-space-4);
  }

  .homepage__menu {
    display: none; /* 移动端可改为汉堡菜单 */
  }

  .homepage__hero {
    padding: var(--ds-space-12) var(--ds-space-4);
    min-height: 90vh;
  }

  .homepage__hero-actions {
    flex-direction: column;
    width: 100%;
    max-width: 300px;
    margin-left: auto;
    margin-right: auto;
  }

  .homepage__section {
    padding: var(--ds-space-10) var(--ds-space-4);
  }

  .homepage__featured-grid,
  .homepage__categories-grid {
    grid-template-columns: 1fr;
  }

  .homepage__stats-panel {
    padding: var(--ds-space-8) var(--ds-space-4);
  }

  .homepage__stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .homepage__footer-links {
    flex-wrap: wrap;
    gap: var(--ds-space-3);
  }
}

/* 减少动画模式 */
@media (prefers-reduced-motion: reduce) {
  .homepage__scroll-hint,
  .homepage__featured-card,
  .homepage__category-card {
    animation: none;
    transition: none;
  }
}
</style>
