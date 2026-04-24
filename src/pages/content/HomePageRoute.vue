<template>
  <div class="home-page">
    <div class="home-page__glow home-page__glow--left"></div>
    <div class="home-page__glow home-page__glow--right"></div>

    <header class="home-page__header">
      <button type="button" class="home-page__brand" @click="scrollTo('hero')">
        <span class="home-page__brand-mark">轻</span>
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
          <button type="button" class="home-page__ghost" @click="router.push('/quotes')">进入内容流</button>
          <button type="button" class="home-page__primary" @click="logout">退出登录</button>
        </template>
        <template v-else>
          <button type="button" class="home-page__ghost" @click="router.push('/login')">登录</button>
          <button type="button" class="home-page__primary" @click="router.push('/register')">创建账号</button>
        </template>
      </div>
    </header>

    <main class="home-page__main">
      <section id="hero" class="home-page__hero">
        <div class="home-page__hero-copy">
          <span class="home-page__eyebrow">安静的阅读与记录空间</span>
          <h1>把想留住的句子，安静地收进你的日常。</h1>
          <p>
            轻书把阅读、收藏、发布和回看放回同一个节奏里。没有喧闹的信息流，只保留那些值得你停一下的文字。
          </p>
          <div class="home-page__cta-row">
            <button type="button" class="home-page__primary" @click="router.push('/register')">
              开始记录
            </button>
            <button type="button" class="home-page__ghost" @click="router.push('/login')">
              我已有账号
            </button>
          </div>
        </div>

        <div class="home-page__hero-card">
          <div class="home-page__quote-card">
            <span class="home-page__quote-tag">今夜推荐</span>
            <p>
              真正的安慰不是更响亮的句子，而是终于有人替你把那些没有说出口的沉默，说成一句能留下来的话。
            </p>
            <div class="home-page__quote-meta">
              <div>
                <strong>轻书编辑部</strong>
                <span>夜读札记</span>
              </div>
              <span class="home-page__pill">2.3k 人收藏</span>
            </div>
          </div>
          <div class="home-page__stats">
            <article v-for="stat in stats" :key="stat.label">
              <span>{{ stat.label }}</span>
              <strong>{{ stat.value }}</strong>
              <p>{{ stat.description }}</p>
            </article>
          </div>
        </div>
      </section>

      <section id="discover" class="home-page__section">
        <div class="home-page__section-head">
          <span class="home-page__eyebrow">发现内容</span>
          <h2>按情绪、题材和节奏浏览今天值得停留的句子。</h2>
          <p>首页保持轻、慢、留白，目的是让阅读更像翻开一本夜晚才会拿出来的笔记本。</p>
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
          <article v-for="quote in filteredQuotes" :key="quote.id" class="home-page__grid-card">
            <span class="home-page__pill">#{{ quote.tag }}</span>
            <p>{{ quote.content }}</p>
            <footer>
              <div>
                <strong>{{ quote.author }}</strong>
                <span>{{ quote.source }}</span>
              </div>
              <span>{{ quote.meta }}</span>
            </footer>
          </article>
        </div>
      </section>

      <section id="story" class="home-page__section home-page__section--story">
        <div class="home-page__story-card">
          <span class="home-page__eyebrow">为什么是轻书</span>
          <h2>不是再制造更多噪音，而是给文字一个更适合停留的表面。</h2>
          <p>
            这次重构保留了产品原本的方向：更少的干扰、更稳定的阅读组件，以及从落地页到内容页一致的叙事节奏。
          </p>
        </div>
        <div class="home-page__story-list">
          <article v-for="item in storyItems" :key="item.title">
            <strong>{{ item.title }}</strong>
            <p>{{ item.description }}</p>
          </article>
        </div>
      </section>

      <section id="cta" class="home-page__section home-page__section--cta">
        <div>
          <span class="home-page__eyebrow">准备好了</span>
          <h2>进入轻书，继续阅读、记录和整理你想留下来的内容。</h2>
        </div>
        <div class="home-page__cta-row">
          <button type="button" class="home-page__primary" @click="router.push('/register')">创建账号</button>
          <button type="button" class="home-page__ghost" @click="router.push('/login')">立即登录</button>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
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
  { id: 3, category: "philosophy", tag: "思考", content: "成熟不是马上解决所有情绪，而是学会不再跟着每一次波动一起坠落。", author: "南屿", source: "失眠者手册", meta: "3.1k 次阅读" },
  { id: 4, category: "nature", tag: "风景", content: "风把树影吹散的时候，犹豫也会显得没那么锋利。", author: "江亭", source: "雨后", meta: "1.2k 人收藏" },
  { id: 5, category: "poetry", tag: "诗意", content: "月光落在玻璃上的时候，整座城市都像一封轻轻折起的信。", author: "清絮", source: "未寄出", meta: "2.8k 次阅读" },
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
  { label: "活跃写作者", value: "5k+", description: "每天都有人在这里发布新的内容和摘录。" },
  { label: "内容主题", value: "20+", description: "从情绪、哲思到电影、自然，覆盖多种阅读氛围。" }
];

const storyItems = [
  { title: "更低的信息密度", description: "落地页不再堆叠功能入口，而是先把阅读氛围立住。" },
  { title: "一致的内容气质", description: "从首页到内容流保持同一套留白、卡片和阅读节奏。" },
  { title: "进入产品更自然", description: "登录后可以直接继续浏览、收藏和发布，不需要重新适应。 " }
];

const scrollTo = (id: string) => {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
};
</script>

<style scoped>
.home-page {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  background:
    radial-gradient(circle at top left, rgba(34, 211, 238, 0.14), transparent 28%),
    radial-gradient(circle at bottom right, rgba(245, 158, 11, 0.16), transparent 30%),
    linear-gradient(160deg, #020617 0%, #0f172a 42%, #111827 100%);
  color: #f8fafc;
}

.home-page__glow {
  position: absolute;
  border-radius: 999px;
  filter: blur(90px);
}

.home-page__glow--left {
  width: 20rem;
  height: 20rem;
  left: -5rem;
  top: 4rem;
  background: rgba(34, 211, 238, 0.18);
}

.home-page__glow--right {
  width: 24rem;
  height: 24rem;
  right: -7rem;
  bottom: -4rem;
  background: rgba(234, 179, 8, 0.18);
}

.home-page__header,
.home-page__brand,
.home-page__nav,
.home-page__actions,
.home-page__hero,
.home-page__cta-row,
.home-page__quote-meta,
.home-page__categories,
.home-page__story-card,
.home-page__story-list {
  display: flex;
}

.home-page__header {
  position: sticky;
  top: 0;
  z-index: 10;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(2, 6, 23, 0.56);
  backdrop-filter: blur(16px);
}

.home-page__brand {
  align-items: center;
  gap: 0.875rem;
  border: none;
  background: transparent;
  color: inherit;
}

.home-page__brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 0.875rem;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.06);
  font-weight: 700;
}

.home-page__brand strong,
.home-page__brand span,
.home-page__quote-card p,
.home-page__quote-meta strong,
.home-page__quote-meta span,
.home-page__section-head h2,
.home-page__section-head p,
.home-page__story-card h2,
.home-page__story-card p,
.home-page__story-list strong,
.home-page__story-list p,
.home-page__cta-row button,
.home-page__hero-copy h1,
.home-page__hero-copy p {
  margin: 0;
}

.home-page__brand span {
  display: block;
  margin-top: 0.25rem;
  color: rgba(226, 232, 240, 0.8);
  font-size: 0.8125rem;
}

.home-page__nav {
  gap: 1rem;
}

.home-page__nav button,
.home-page__ghost,
.home-page__primary,
.home-page__category {
  border: none;
  cursor: pointer;
}

.home-page__nav button {
  background: transparent;
  color: rgba(226, 232, 240, 0.86);
}

.home-page__actions {
  gap: 0.75rem;
}

.home-page__ghost,
.home-page__primary {
  min-height: 2.75rem;
  padding: 0 1.125rem;
  border-radius: 999px;
  font-weight: 600;
}

.home-page__ghost {
  background: rgba(255, 255, 255, 0.06);
  color: #f8fafc;
  border: 1px solid rgba(255, 255, 255, 0.14);
}

.home-page__primary {
  background: #f59e0b;
  color: #111827;
}

.home-page__main {
  position: relative;
  z-index: 1;
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem 4rem;
}

.home-page__hero {
  flex-direction: column;
  gap: 2rem;
  padding: 2rem 0 4rem;
}

.home-page__hero-copy {
  max-width: 40rem;
}

.home-page__eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.875rem;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.04);
  color: rgba(226, 232, 240, 0.84);
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.14em;
}

.home-page__hero-copy h1 {
  margin-top: 1rem;
  font-size: clamp(2.6rem, 5vw, 4.5rem);
  line-height: 1.05;
}

.home-page__hero-copy p {
  margin-top: 1rem;
  color: rgba(226, 232, 240, 0.84);
  line-height: 1.8;
  font-size: 1.05rem;
}

.home-page__cta-row {
  gap: 0.875rem;
  flex-wrap: wrap;
  margin-top: 1.5rem;
}

.home-page__hero-card {
  padding: 1.25rem;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 1.75rem;
  background: rgba(255, 255, 255, 0.05);
  box-shadow: 0 30px 80px rgba(2, 6, 23, 0.42);
  backdrop-filter: blur(20px);
}

.home-page__quote-card {
  padding: 1.25rem;
  border-radius: 1.5rem;
  background: rgba(2, 6, 23, 0.34);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.home-page__quote-tag,
.home-page__pill {
  display: inline-flex;
  align-items: center;
  padding: 0.4rem 0.75rem;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: rgba(226, 232, 240, 0.84);
  font-size: 0.75rem;
}

.home-page__quote-card p {
  margin-top: 1rem;
  font-size: 1.25rem;
  line-height: 1.7;
}

.home-page__quote-meta {
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 1.25rem;
}

.home-page__quote-meta span {
  display: block;
  margin-top: 0.25rem;
  color: rgba(226, 232, 240, 0.74);
  font-size: 0.875rem;
}

.home-page__stats {
  display: grid;
  gap: 0.75rem;
  margin-top: 1rem;
}

.home-page__stats article,
.home-page__grid-card,
.home-page__story-card,
.home-page__story-list article,
.home-page__section--cta {
  padding: 1.25rem;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 1.5rem;
  background: rgba(255, 255, 255, 0.05);
}

.home-page__stats span,
.home-page__stats p,
.home-page__grid-card footer span,
.home-page__story-list p,
.home-page__section-head p,
.home-page__story-card p {
  color: rgba(226, 232, 240, 0.8);
}

.home-page__stats strong {
  display: block;
  margin-top: 0.75rem;
  font-size: 2rem;
}

.home-page__stats p {
  margin-top: 0.5rem;
  line-height: 1.6;
}

.home-page__section {
  padding: 2rem 0 3rem;
}

.home-page__section-head {
  max-width: 42rem;
}

.home-page__section-head h2 {
  margin-top: 1rem;
  font-size: clamp(2rem, 4vw, 3rem);
}

.home-page__section-head p {
  margin-top: 1rem;
  line-height: 1.8;
}

.home-page__categories {
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

.home-page__category {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 0.875rem;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.04);
  color: rgba(226, 232, 240, 0.88);
}

.home-page__category em {
  font-style: normal;
  color: rgba(255, 255, 255, 0.64);
}

.home-page__category--active {
  background: #f8fafc;
  color: #0f172a;
}

.home-page__category--active em {
  color: #334155;
}

.home-page__grid {
  display: grid;
  gap: 1rem;
  margin-top: 1.5rem;
}

.home-page__grid-card p {
  margin-top: 1rem;
  line-height: 1.8;
}

.home-page__grid-card footer {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.home-page__grid-card footer strong {
  display: block;
}

.home-page__grid-card footer span {
  font-size: 0.875rem;
}

.home-page__section--story {
  display: grid;
  gap: 1rem;
}

.home-page__story-list {
  display: grid;
  gap: 1rem;
}

.home-page__story-list article strong {
  display: block;
}

.home-page__story-list article p {
  margin-top: 0.75rem;
  line-height: 1.8;
}

.home-page__section--cta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.home-page__section--cta h2 {
  margin: 0.75rem 0 0;
  font-size: clamp(1.8rem, 3vw, 2.75rem);
}

@media (max-width: 900px) {
  .home-page__nav {
    display: none;
  }

  .home-page__header {
    flex-wrap: wrap;
  }
}

@media (min-width: 960px) {
  .home-page__hero {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }

  .home-page__hero-card {
    width: min(100%, 460px);
  }

  .home-page__stats {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .home-page__grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .home-page__section--story {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    align-items: start;
  }
}
</style>
