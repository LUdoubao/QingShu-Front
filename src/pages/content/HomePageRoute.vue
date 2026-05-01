<template>
  <div class="home-page-route" data-ui-theme="content">
    <header class="home-page-route__nav" :class="{ 'home-page-route__nav--scrolled': navScrolled }">
      <div class="home-page-route__nav-inner">
        <button class="home-page-route__brand" type="button" @click="scrollToTop" aria-label="青书首页">
          <span class="home-page-route__brand-mark">青</span>
          <span class="home-page-route__brand-copy">
            <strong>青书</strong>
            <small>QINGSHU READING</small>
          </span>
        </button>

        <nav class="home-page-route__menu" aria-label="主导航">
          <button class="home-page-route__menu-item" type="button" @click="scrollToSection('brand')">品牌</button>
          <button class="home-page-route__menu-item" type="button" @click="scrollToSection('featured')">精选</button>
          <button class="home-page-route__menu-item" type="button" @click="scrollToSection('topics')">专题</button>
          <button class="home-page-route__menu-item" type="button" @click="scrollToSection('creator')">创作</button>
        </nav>

        <div class="home-page-route__nav-actions">
          <template v-if="!authenticated">
            <DsButton label="登录" variant="secondary" size="sm" @click="router.push('/login')" />
            <DsButton label="注册" size="sm" @click="router.push('/register')" />
          </template>
          <template v-else>
            <DsButton label="进入内容广场" size="sm" @click="router.push('/quotes')" />
          </template>
        </div>
      </div>
    </header>

    <main class="home-page-route__main">
      <section id="brand" class="home-page-route__hero">
        <div class="home-page-route__hero-copy">
          <p class="home-page-route__eyebrow">品牌阅读首页</p>
          <h1>让阅读、摘录与创作，回到更沉稳也更高级的节奏里。</h1>
          <p class="home-page-route__hero-description">
            青书面向长期阅读者与内容创作者，重构句子、专题、热榜、收藏与创作管理的完整体验，让每一次停留都更有秩序。
          </p>

          <div class="home-page-route__hero-actions">
            <DsButton label="开始浏览内容" size="lg" @click="router.push('/quotes')" />
            <DsButton label="查看专题目录" size="lg" variant="secondary" @click="router.push('/topicList')" />
          </div>

          <div class="home-page-route__hero-pills">
            <span>品牌展示优先</span>
            <span>内容社区体验</span>
            <span>创作者工作台</span>
          </div>
        </div>

        <div class="home-page-route__hero-panel">
          <article class="home-page-route__quote-showcase">
            <p class="home-page-route__quote-kicker">今日推荐句子</p>
            <blockquote>
              阅读不是为了逃离现实，而是为了建立理解现实的能力。
            </blockquote>
            <footer>赫尔曼·黑塞 · 《德米安》</footer>
          </article>

          <div class="home-page-route__hero-metrics">
            <div v-for="item in heroMetrics" :key="item.label" class="home-page-route__hero-metric">
              <span>{{ item.label }}</span>
              <strong>{{ item.value }}</strong>
            </div>
          </div>
        </div>
      </section>

      <section id="featured" class="home-page-route__section">
        <div class="home-page-route__section-head">
          <div>
            <p class="home-page-route__eyebrow">精选内容</p>
            <h2>以编辑秩序组织阅读入口</h2>
            <p>首页不再只是内容堆叠，而是以品牌感和精选模块引导进入深阅读路径。</p>
          </div>
          <DsButton label="进入内容广场" variant="secondary" @click="router.push('/quotes')" />
        </div>

        <div class="home-page-route__feature-grid">
          <article v-for="item in featuredItems" :key="item.title" class="home-page-route__feature-card">
            <span class="home-page-route__feature-tag">{{ item.category }}</span>
            <h3>{{ item.title }}</h3>
            <p>{{ item.excerpt }}</p>
            <footer>
              <strong>{{ item.author }}</strong>
              <span>{{ item.reads }} 次阅读</span>
            </footer>
          </article>
        </div>
      </section>

      <section id="topics" class="home-page-route__section home-page-route__section--soft">
        <div class="home-page-route__section-head">
          <div>
            <p class="home-page-route__eyebrow">专题浏览</p>
            <h2>从主题而不是碎片进入阅读</h2>
            <p>将专题作为首页第二入口，帮助用户更快进入稳定的内容上下文。</p>
          </div>
          <DsButton label="浏览全部专题" variant="secondary" @click="router.push('/topicList')" />
        </div>

        <div class="home-page-route__topic-grid">
          <button
            v-for="topic in topics"
            :key="topic.name"
            class="home-page-route__topic-card"
            type="button"
            @click="navigateToCategory(topic.slug)"
          >
            <span class="home-page-route__topic-icon">{{ topic.icon }}</span>
            <strong>{{ topic.name }}</strong>
            <small>{{ topic.count }} 篇内容</small>
          </button>
        </div>
      </section>

      <section class="home-page-route__section">
        <div class="home-page-route__section-head">
          <div>
            <p class="home-page-route__eyebrow">站内路径</p>
            <h2>四条主路径，一套统一界面语言</h2>
            <p>内容消费、专题浏览、推荐阅读、创作者管理共享同一视觉秩序。</p>
          </div>
        </div>

        <div class="home-page-route__path-grid">
          <article v-for="path in pathCards" :key="path.title" class="home-page-route__path-card">
            <span>{{ path.eyebrow }}</span>
            <h3>{{ path.title }}</h3>
            <p>{{ path.description }}</p>
          </article>
        </div>
      </section>

      <section id="creator" class="home-page-route__section home-page-route__creator-band">
        <div class="home-page-route__creator-copy">
          <p class="home-page-route__eyebrow home-page-route__eyebrow--inverse">创作者入口</p>
          <h2>把发布、审核、数据与管理收进同一工作台。</h2>
          <p>创作中心、内容数据、审核链路和举报管理都采用统一工作台语言，移动端也能完成主要操作。</p>
        </div>
        <div class="home-page-route__creator-actions">
          <DsButton label="进入创作者中心" size="lg" @click="router.push('/creator/center')" />
          <DsButton label="发布新引文" size="lg" variant="secondary" @click="router.push('/quotes/create')" />
        </div>
      </section>
    </main>

    <footer class="home-page-route__footer">
      <div class="home-page-route__footer-inner">
        <div>
          <strong>青书</strong>
          <p>专注阅读、摘录与创作的内容社区。</p>
        </div>
        <div class="home-page-route__footer-links">
          <router-link to="/quotes">内容广场</router-link>
          <router-link to="/quoteRecommend">推荐</router-link>
          <router-link to="/topicList">专题</router-link>
          <router-link to="/creator/center">工作台</router-link>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";
import { useRouter } from "vue-router";
import { DsButton } from "@/design-system";
import { useAuthSession } from "@/shared/auth/useAuthSession";

const router = useRouter();
const { authenticated } = useAuthSession();
const navScrolled = ref(false);

const heroMetrics = [
  { label: "精选内容", value: "8,500+" },
  { label: "专题目录", value: "320+" },
  { label: "活跃创作者", value: "3,200+" }
];

const featuredItems = [
  {
    category: "文学",
    title: "在孤独中建立秩序",
    excerpt: "真正值得反复阅读的句子，不是情绪的闪光，而是认知结构的生成。",
    author: "编辑精选",
    reads: "3.2k"
  },
  {
    category: "哲思",
    title: "把存在感拉回日常经验",
    excerpt: "当内容产品具备秩序感，阅读本身就会重新变得高级。",
    author: "专题策划",
    reads: "2.7k"
  },
  {
    category: "生活",
    title: "慢下来之后才能真正读进去",
    excerpt: "不是把信息读完，而是让句子在你心里停留并继续生长。",
    author: "阅读笔记",
    reads: "4.1k"
  }
];

const topics = [
  { name: "文学随笔", slug: "literature", icon: "文", count: "1,234" },
  { name: "哲学思辨", slug: "philosophy", icon: "思", count: "856" },
  { name: "生活感悟", slug: "life", icon: "生", count: "2,103" },
  { name: "诗歌散文", slug: "poetry", icon: "诗", count: "923" }
];

const pathCards = [
  { eyebrow: "01", title: "内容广场", description: "适合高频浏览、点赞、收藏与评论的统一内容流。" },
  { eyebrow: "02", title: "专题目录", description: "以专题分组替代零散入口，让阅读上下文更稳定。" },
  { eyebrow: "03", title: "个性推荐", description: "将推荐内容组织为更安静、持续刷新的沉浸式流。" },
  { eyebrow: "04", title: "创作者工作台", description: "把数据、管理和审核入口收敛到统一后台结构。" }
];

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
};

const scrollToSection = (id: string) => {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
};

const navigateToCategory = (slug: string) => {
  router.push(`/quotes?category=${slug}`);
};

const handleScroll = () => {
  navScrolled.value = window.scrollY > 20;
};

onMounted(() => {
  window.addEventListener("scroll", handleScroll, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener("scroll", handleScroll);
});
</script>

<style scoped>
.home-page-route {
  min-height: 100vh;
  background:
    radial-gradient(circle at top left, rgba(47, 103, 246, 0.12), transparent 30rem),
    radial-gradient(circle at top right, rgba(18, 62, 154, 0.08), transparent 28rem),
    linear-gradient(180deg, #f8fbff 0%, #f4f7fb 48%, #f8fafe 100%);
  color: var(--ds-color-text-primary);
}

.home-page-route__nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: var(--ds-z-nav);
  padding: var(--ds-space-4) var(--ds-space-5);
  transition:
    background-color var(--ds-motion-normal) var(--ds-ease-standard),
    box-shadow var(--ds-motion-normal) var(--ds-ease-standard),
    backdrop-filter var(--ds-motion-normal) var(--ds-ease-standard);
}

.home-page-route__nav--scrolled {
  background: rgba(248, 251, 255, 0.86);
  backdrop-filter: blur(18px);
  box-shadow: 0 1px 0 rgba(21, 32, 51, 0.08);
}

.home-page-route__nav-inner,
.home-page-route__section,
.home-page-route__footer-inner {
  width: min(100%, 88rem);
  margin: 0 auto;
}

.home-page-route__nav-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-4);
}

.home-page-route__brand {
  display: inline-flex;
  align-items: center;
  gap: var(--ds-space-3);
  border: none;
  background: transparent;
  cursor: pointer;
  padding: 0;
}

.home-page-route__brand-mark {
  display: grid;
  place-items: center;
  width: 2.8rem;
  height: 2.8rem;
  border-radius: 1rem;
  background: linear-gradient(135deg, var(--ds-color-brand-primary), var(--ds-color-brand-secondary));
  color: var(--ds-color-text-inverse);
  font-family: var(--ds-font-family-display);
  font-size: 1.15rem;
  font-weight: 700;
}

.home-page-route__brand-copy {
  display: grid;
}

.home-page-route__brand-copy strong {
  font-size: 1.1rem;
  letter-spacing: -0.02em;
}

.home-page-route__brand-copy small {
  color: var(--ds-color-text-muted);
  font-size: 0.68rem;
  letter-spacing: 0.16em;
}

.home-page-route__menu,
.home-page-route__nav-actions,
.home-page-route__hero-actions,
.home-page-route__hero-pills,
.home-page-route__creator-actions,
.home-page-route__footer-links {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-3);
}

.home-page-route__menu-item {
  min-height: 2.5rem;
  padding: 0 var(--ds-space-3);
  border: none;
  border-radius: var(--ds-radius-pill);
  background: transparent;
  color: var(--ds-color-text-secondary);
  cursor: pointer;
  transition:
    background-color var(--ds-motion-fast) var(--ds-ease-standard),
    color var(--ds-motion-fast) var(--ds-ease-standard);
}

.home-page-route__menu-item:hover {
  background: rgba(47, 103, 246, 0.08);
  color: var(--ds-color-brand-primary);
}

.home-page-route__main {
  padding-top: calc(var(--ds-top-nav-height) + 1rem);
}

.home-page-route__hero,
.home-page-route__creator-band {
  width: min(100%, 88rem);
  margin: 0 auto;
}

.home-page-route__hero {
  display: grid;
  gap: var(--ds-space-6);
  padding: clamp(3rem, 8vw, 7rem) var(--ds-space-5) var(--ds-space-12);
}

.home-page-route__eyebrow {
  margin: 0 0 var(--ds-space-3);
  color: var(--ds-color-brand-primary);
  font-size: var(--ds-font-size-xs);
  font-weight: var(--ds-font-weight-semibold);
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.home-page-route__eyebrow--inverse {
  color: rgba(255, 255, 255, 0.8);
}

.home-page-route__hero h1,
.home-page-route__section-head h2,
.home-page-route__creator-copy h2 {
  margin: 0;
  font-family: var(--ds-font-family-display);
  letter-spacing: -0.04em;
}

.home-page-route__hero h1 {
  font-size: clamp(2.8rem, 8vw, 5.4rem);
  line-height: 1.03;
  max-width: 12ch;
}

.home-page-route__hero-description,
.home-page-route__section-head p,
.home-page-route__creator-copy p,
.home-page-route__feature-card p,
.home-page-route__path-card p,
.home-page-route__footer-inner p {
  margin: 0;
  color: var(--ds-color-text-secondary);
  line-height: 1.8;
}

.home-page-route__hero-description {
  max-width: 42rem;
  margin-top: var(--ds-space-4);
}

.home-page-route__hero-pills span {
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  padding: 0 var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  background: rgba(255, 255, 255, 0.72);
  color: var(--ds-color-text-secondary);
  font-size: var(--ds-font-size-sm);
}

.home-page-route__hero-panel,
.home-page-route__creator-band {
  padding: clamp(1.5rem, 2vw, 2rem);
  border: 1px solid rgba(21, 32, 51, 0.08);
  border-radius: var(--ds-radius-3xl);
  background: rgba(255, 255, 255, 0.72);
  box-shadow: var(--ds-shadow-md);
  backdrop-filter: blur(18px);
}

.home-page-route__quote-showcase {
  padding-bottom: var(--ds-space-5);
  border-bottom: 1px solid rgba(21, 32, 51, 0.08);
}

.home-page-route__quote-kicker {
  margin: 0 0 var(--ds-space-3);
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}

.home-page-route__quote-showcase blockquote {
  margin: 0;
  font-family: var(--ds-font-family-display);
  font-size: clamp(1.35rem, 2vw, 1.8rem);
  line-height: 1.7;
}

.home-page-route__quote-showcase footer {
  margin-top: var(--ds-space-4);
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}

.home-page-route__hero-metrics,
.home-page-route__feature-grid,
.home-page-route__topic-grid,
.home-page-route__path-grid {
  display: grid;
  gap: var(--ds-space-4);
}

.home-page-route__hero-metric,
.home-page-route__feature-card,
.home-page-route__topic-card,
.home-page-route__path-card {
  padding: var(--ds-space-5);
  border: 1px solid rgba(21, 32, 51, 0.08);
  border-radius: var(--ds-radius-2xl);
  background: rgba(255, 255, 255, 0.82);
}

.home-page-route__hero-metric span,
.home-page-route__path-card span {
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}

.home-page-route__hero-metric strong {
  display: block;
  margin-top: var(--ds-space-2);
  font-family: var(--ds-font-family-data);
  font-size: clamp(1.8rem, 2vw, 2.5rem);
}

.home-page-route__section {
  padding: 0 var(--ds-space-5) var(--ds-space-12);
}

.home-page-route__section--soft {
  padding-top: var(--ds-space-8);
  padding-bottom: var(--ds-space-12);
}

.home-page-route__section-head {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: var(--ds-space-5);
  margin-bottom: var(--ds-space-6);
}

.home-page-route__section-head h2,
.home-page-route__creator-copy h2 {
  font-size: clamp(2rem, 4vw, 3.2rem);
  line-height: 1.08;
}

.home-page-route__feature-grid,
.home-page-route__path-grid {
  grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
}

.home-page-route__topic-grid {
  grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
}

.home-page-route__feature-tag {
  display: inline-flex;
  align-items: center;
  min-height: 1.9rem;
  padding: 0 var(--ds-space-3);
  border-radius: var(--ds-radius-pill);
  background: rgba(47, 103, 246, 0.08);
  color: var(--ds-color-brand-primary);
  font-size: var(--ds-font-size-sm);
  font-weight: var(--ds-font-weight-semibold);
}

.home-page-route__feature-card h3,
.home-page-route__path-card h3,
.home-page-route__topic-card strong {
  margin: var(--ds-space-4) 0 var(--ds-space-3);
  font-size: 1.15rem;
  line-height: 1.5;
}

.home-page-route__feature-card footer {
  display: flex;
  justify-content: space-between;
  gap: var(--ds-space-3);
  margin-top: var(--ds-space-4);
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}

.home-page-route__topic-card {
  display: grid;
  justify-items: start;
  gap: var(--ds-space-2);
  text-align: left;
  cursor: pointer;
}

.home-page-route__topic-icon {
  display: inline-grid;
  place-items: center;
  width: 2.6rem;
  height: 2.6rem;
  border-radius: 0.95rem;
  background: rgba(18, 62, 154, 0.08);
  color: var(--ds-color-brand-secondary);
  font-weight: 700;
}

.home-page-route__topic-card small {
  color: var(--ds-color-text-muted);
}

.home-page-route__creator-band {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: var(--ds-space-6);
  margin-bottom: var(--ds-space-12);
  background: linear-gradient(135deg, #123e9a 0%, #2f67f6 100%);
}

.home-page-route__creator-copy h2,
.home-page-route__creator-copy p {
  color: var(--ds-color-text-inverse);
}

.home-page-route__footer {
  border-top: 1px solid rgba(21, 32, 51, 0.08);
  background: rgba(255, 255, 255, 0.72);
}

.home-page-route__footer-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-4);
  padding: var(--ds-space-8) var(--ds-space-5);
}

.home-page-route__footer-inner strong {
  font-family: var(--ds-font-family-display);
  font-size: 1.2rem;
}

@media (min-width: 1024px) {
  .home-page-route__hero {
    grid-template-columns: minmax(0, 1.2fr) minmax(22rem, 0.8fr);
    align-items: center;
  }

  .home-page-route__hero-metrics {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 767px) {
  .home-page-route__menu {
    display: none;
  }

  .home-page-route__section-head,
  .home-page-route__footer-inner {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
