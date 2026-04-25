<template>
  <div class="home-page">
    <ContentLandingTemplate wide>
      <template #hero>
        <section id="hero" class="home-page__hero">
          <header class="home-page__header">
            <button type="button" class="home-page__brand" @click="scrollTo('hero')">
              <span class="home-page__brand-mark">青</span>
              <div>
                <strong>轻书 QingShu</strong>
                <span>把值得停留的句子，轻轻收好。</span>
              </div>
            </button>

            <nav class="home-page__nav">
              <button type="button" @click="scrollTo('discover')">发现内容</button>
              <button type="button" @click="scrollTo('story')">产品气质</button>
              <button type="button" @click="scrollTo('cta')">开始使用</button>
            </nav>

            <div class="home-page__actions">
              <template v-if="authenticated">
                <DsButton label="进入内容流" variant="secondary" @click="router.push('/quotes')" />
                <DsButton label="退出登录" @click="logout" />
              </template>
              <template v-else>
                <DsButton label="登录" variant="secondary" @click="router.push('/login')" />
                <DsButton label="创建账号" @click="router.push('/register')" />
              </template>
            </div>
          </header>

          <div class="home-page__hero-grid">
            <div class="home-page__hero-copy">
              <p class="home-page__eyebrow">安静的阅读与记录空间</p>
              <h1>把想留下的句子，安静地收进你的日常。</h1>
              <p class="home-page__hero-description">
                轻书把阅读、收藏、发布和回看放回同一个节奏里。没有喧闹的信息流，只保留那些值得你停一下的文字。
              </p>
              <div class="home-page__cta-row">
                <DsButton label="开始记录" @click="router.push('/register')" />
                <DsButton label="我已有账号" variant="secondary" @click="router.push('/login')" />
              </div>
            </div>

            <div class="home-page__hero-side">
              <DsCard class="home-page__quote-card" variant="content">
                <DsTag tone="brand" size="sm">今夜推荐</DsTag>
                <p class="home-page__quote-copy">
                  真正的安慰不是更响亮的句子，而是终于有人替你把那些没有说出口的沉默，说成一句能留下来的话。
                </p>
                <div class="home-page__quote-meta">
                  <div>
                    <strong>轻书编辑部</strong>
                    <span>夜读札记</span>
                  </div>
                  <DsTag tone="neutral" size="sm">2.3k 人收藏</DsTag>
                </div>
              </DsCard>

              <div class="home-page__stats">
                <DsCard v-for="stat in stats" :key="stat.label" variant="content" density="compact">
                  <p class="home-page__stat-label">{{ stat.label }}</p>
                  <strong class="home-page__stat-value">{{ stat.value }}</strong>
                  <p class="home-page__stat-copy">{{ stat.description }}</p>
                </DsCard>
              </div>
            </div>
          </div>
        </section>
      </template>

      <section id="discover" class="home-page__section">
        <div class="home-page__section-head">
          <p class="home-page__eyebrow">发现内容</p>
          <h2>按情绪、题材和节奏浏览今天值得停留的句子。</h2>
          <p>首页保持轻、慢、留白，让阅读更像翻开一本晚上才会拿出来的笔记本。</p>
        </div>

        <div class="home-page__categories">
          <button
            v-for="category in categories"
            :key="category.id"
            type="button"
            class="home-page__category"
            :class="{ 'home-page__category--active': selectedCategory === category.id }"
            @click="selectedCategory = category.id"
          >
            <span>{{ category.label }}</span>
            <em>{{ category.count }}</em>
          </button>
        </div>

        <div class="home-page__grid">
          <DsCard v-for="quote in filteredQuotes" :key="quote.id" class="home-page__grid-card" variant="content">
            <DsTag tone="brand" size="sm">#{{ quote.tag }}</DsTag>
            <p class="home-page__grid-copy">{{ quote.content }}</p>
            <footer class="home-page__grid-footer">
              <div>
                <strong>{{ quote.author }}</strong>
                <span>{{ quote.source }}</span>
              </div>
              <span>{{ quote.meta }}</span>
            </footer>
          </DsCard>
        </div>
      </section>

      <section id="story" class="home-page__section home-page__section--story">
        <DsCard class="home-page__story-card" variant="content">
          <p class="home-page__eyebrow">为什么是轻书</p>
          <h2>不是再制造更多噪音，而是给文字一个更适合停留的表面。</h2>
          <p>
            这次结构整改保留了产品原本的方向：更少的干扰、更稳定的阅读组件，以及从落地页到内容页一致的叙事节奏。
          </p>
        </DsCard>

        <div class="home-page__story-list">
          <DsCard v-for="item in storyItems" :key="item.title" variant="content" density="compact">
            <strong>{{ item.title }}</strong>
            <p>{{ item.description }}</p>
          </DsCard>
        </div>
      </section>

      <section id="cta" class="home-page__section home-page__section--cta">
        <DsCard class="home-page__cta-card" variant="content">
          <div>
            <p class="home-page__eyebrow">准备好了</p>
            <h2>进入轻书，继续阅读、记录和整理你想留下来的内容。</h2>
          </div>
          <div class="home-page__cta-row">
            <DsButton label="创建账号" @click="router.push('/register')" />
            <DsButton label="立即登录" variant="secondary" @click="router.push('/login')" />
          </div>
        </DsCard>
      </section>
    </ContentLandingTemplate>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { DsButton, DsCard, DsTag } from "@/design-system";
import ContentLandingTemplate from "@/widgets/layout/ContentLandingTemplate.vue";
import { useLogoutAction } from "@/features/auth/useLogoutAction";
import { useAuthSession } from "@/shared/auth/useAuthSession";

const router = useRouter();
const { authenticated } = useAuthSession();
const { logout } = useLogoutAction();
const selectedCategory = ref("all");

const categories = [
  { id: "all", label: "全部", count: 9 },
  { id: "emotion", label: "情绪", count: 2 },
  { id: "life", label: "生活", count: 2 },
  { id: "philosophy", label: "思考", count: 1 },
  { id: "nature", label: "自然", count: 1 },
  { id: "poetry", label: "诗意", count: 2 },
  { id: "cinema", label: "电影", count: 1 }
];

const quotes = [
  { id: 1, category: "emotion", tag: "情绪", content: "真正值得留下来的句子，常常就是替你把沉默说出口的那一句。", author: "轻书编辑部", source: "夜读札记", meta: "2.3k 次阅读" },
  { id: 2, category: "life", tag: "生活", content: "先把今天过完，很多焦虑都会在一顿热饭和一次散步之后变得柔软。", author: "林安", source: "慢生活", meta: "1.6k 人收藏" },
  { id: 3, category: "philosophy", tag: "思考", content: "成熟不是马上解决所有情绪，而是学会不再跟着每一次波动一起坠落。", author: "南岛", source: "失眠者手册", meta: "3.1k 次阅读" },
  { id: 4, category: "nature", tag: "风景", content: "风把树影吹散的时候，犹豫也会显得没那么锋利。", author: "江亭", source: "雨后", meta: "1.2k 人收藏" },
  { id: 5, category: "poetry", tag: "诗意", content: "月光落在玻璃上的时候，整座城市都像一封轻轻折起的信。", author: "清浮", source: "未寄出", meta: "2.8k 次阅读" },
  { id: 6, category: "cinema", tag: "电影", content: "有些告别像电影里的关门声，很轻，却会在很久之后继续回响。", author: "路桥", source: "片尾之后", meta: "2.0k 人收藏" },
  { id: 7, category: "emotion", tag: "想念", content: "想念一个人有时只是黄昏窗边的一格光，却能持续很久。", author: "知遥", source: "街风", meta: "1.9k 次阅读" },
  { id: 8, category: "life", tag: "治愈", content: "今天先到这里也没关系，允许自己慢一点，并不代表你在后退。", author: "宋野", source: "日常缓冲", meta: "1.4k 人收藏" },
  { id: 9, category: "poetry", tag: "留白", content: "文字之所以动人，不是因为它说满了，而是留出了一块你可以靠近的空白。", author: "轻书编辑部", source: "产品手记", meta: "2.6k 次阅读" }
];

const filteredQuotes = computed(() => {
  if (selectedCategory.value === "all") return quotes;
  return quotes.filter((quote) => quote.category === selectedCategory.value);
});

const stats = [
  { label: "精选引文", value: "10k+", description: "社区持续整理和回看的高质量句子。" },
  { label: "活跃创作者", value: "5k+", description: "每天都有人在这里发布新的内容和摘录。" },
  { label: "内容主题", value: "20+", description: "从情绪、哲思到电影、自然，覆盖多种阅读氛围。" }
];

const storyItems = [
  { title: "更低的信息密度", description: "落地页不再堆叠功能入口，而是先把阅读氛围立住。" },
  { title: "一致的内容气质", description: "从首页到内容流保持同一套留白、卡片和阅读节奏。" },
  { title: "进入产品更自然", description: "登录后可以直接继续浏览、收藏和发布，不需要重新适应。" }
];

const scrollTo = (id: string) => {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
};
</script>

<style scoped>
.home-page {
  min-height: 100vh;
  background: var(--ds-color-bg-app);
}

.home-page__hero {
  display: grid;
  gap: var(--ds-space-8);
}

.home-page__header {
  position: sticky;
  top: 0;
  z-index: var(--ds-z-nav);
  display: grid;
  gap: var(--ds-space-4);
  align-items: center;
  padding: var(--ds-space-4);
  border: 1px solid color-mix(in srgb, var(--ds-color-border-default) 88%, white);
  border-radius: var(--ds-radius-2xl);
  background: color-mix(in srgb, var(--ds-color-bg-surface) 92%, white);
  box-shadow: var(--ds-shadow-sm);
  backdrop-filter: blur(12px);
}

.home-page__brand,
.home-page__nav button {
  border: none;
  background: transparent;
}

.home-page__brand {
  display: inline-flex;
  align-items: center;
  gap: var(--ds-space-3);
  color: var(--ds-color-text-primary);
  text-align: left;
}

.home-page__brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: var(--ds-radius-lg);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 10%, white);
  color: var(--ds-color-brand-primary);
  font-weight: var(--ds-font-weight-bold);
}

.home-page__brand strong,
.home-page__brand span,
.home-page__hero-copy h1,
.home-page__hero-description,
.home-page__quote-copy,
.home-page__section-head h2,
.home-page__section-head p,
.home-page__story-card h2,
.home-page__story-card p,
.home-page__grid-copy,
.home-page__grid-footer strong,
.home-page__grid-footer span,
.home-page__stat-label,
.home-page__stat-copy {
  margin: 0;
}

.home-page__brand span {
  display: block;
  margin-top: var(--ds-space-1);
  color: var(--ds-color-text-secondary);
  font-size: var(--ds-font-size-sm);
}

.home-page__nav,
.home-page__actions,
.home-page__cta-row,
.home-page__categories,
.home-page__quote-meta,
.home-page__grid-footer {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-3);
}

.home-page__nav button {
  color: var(--ds-color-text-secondary);
  cursor: pointer;
}

.home-page__hero-grid {
  display: grid;
  gap: var(--ds-space-6);
}

.home-page__hero-copy {
  display: grid;
  gap: var(--ds-space-4);
}

.home-page__eyebrow {
  margin: 0;
  font-size: var(--ds-font-size-xs);
  letter-spacing: var(--ds-letter-spacing-eyebrow);
  text-transform: uppercase;
  color: var(--ds-color-text-muted);
}

.home-page__hero-copy h1,
.home-page__section-head h2,
.home-page__story-card h2,
.home-page__cta-card h2 {
  font-family: var(--ds-font-family-display);
  color: var(--ds-color-text-primary);
  letter-spacing: var(--ds-letter-spacing-tight);
}

.home-page__hero-copy h1 {
  font-size: clamp(2.5rem, 4vw, 4.2rem);
  line-height: 1.08;
}

.home-page__hero-description,
.home-page__section-head p,
.home-page__story-card p,
.home-page__cta-card p,
.home-page__grid-footer span {
  color: var(--ds-color-text-secondary);
  line-height: var(--ds-line-height-lg);
}

.home-page__hero-side,
.home-page__stats,
.home-page__section,
.home-page__story-list {
  display: grid;
  gap: var(--ds-space-4);
}

.home-page__quote-card {
  background:
    radial-gradient(circle at top left, color-mix(in srgb, var(--ds-color-brand-secondary) 16%, transparent), transparent 32%),
    linear-gradient(
      135deg,
      color-mix(in srgb, var(--ds-color-bg-surface) 94%, white) 0%,
      color-mix(in srgb, var(--ds-color-brand-primary) 10%, white) 100%
    );
}

.home-page__quote-copy {
  color: var(--ds-color-text-primary);
  font-family: var(--ds-font-family-display);
  font-size: clamp(1.2rem, 2vw, 1.6rem);
  line-height: 1.8;
}

.home-page__quote-meta {
  align-items: end;
  justify-content: space-between;
}

.home-page__grid {
  display: grid;
  gap: var(--ds-space-4);
}

.home-page__category {
  display: inline-flex;
  align-items: center;
  gap: var(--ds-space-2);
  min-height: 2.25rem;
  padding: 0 var(--ds-space-3);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-pill);
  background: var(--ds-color-bg-surface);
  color: var(--ds-color-text-secondary);
  cursor: pointer;
}

.home-page__category--active {
  border-color: color-mix(in srgb, var(--ds-color-brand-primary) 28%, white);
  background: color-mix(in srgb, var(--ds-color-brand-primary) 8%, white);
  color: var(--ds-color-brand-primary);
}

.home-page__grid-copy {
  color: var(--ds-color-text-primary);
  line-height: 1.8;
}

.home-page__grid-footer {
  align-items: end;
  justify-content: space-between;
}

.home-page__grid-footer strong,
.home-page__stat-value {
  color: var(--ds-color-text-primary);
}

.home-page__stat-label {
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}

.home-page__stat-value {
  font-size: var(--ds-font-size-3xl);
  line-height: 1.1;
}

.home-page__stat-copy {
  color: var(--ds-color-text-secondary);
  line-height: var(--ds-line-height-md);
}

.home-page__cta-card {
  display: grid;
  gap: var(--ds-space-5);
  align-items: center;
}

@media (min-width: 960px) {
  .home-page__header {
    grid-template-columns: auto 1fr auto;
  }

  .home-page__nav {
    justify-content: center;
  }

  .home-page__hero-grid {
    grid-template-columns: minmax(0, 1.2fr) minmax(20rem, 0.9fr);
    align-items: start;
  }

  .home-page__stats {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .home-page__grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .home-page__story-list {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .home-page__cta-card {
    grid-template-columns: minmax(0, 1fr) auto;
  }
}
</style>
