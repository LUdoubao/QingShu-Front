<template>
  <div class="home-page">
    <div class="home-page__glow home-page__glow--left"></div>
    <div class="home-page__glow home-page__glow--right"></div>

    <header class="home-page__header">
      <button type="button" class="home-page__brand" @click="scrollTo('hero')">
        <span class="home-page__brand-mark">Q</span>
        <div>
          <strong>QingShu</strong>
          <span>Write softly, stay present.</span>
        </div>
      </button>

      <nav class="home-page__nav">
        <button type="button" @click="scrollTo('discover')">Discover</button>
        <button type="button" @click="scrollTo('story')">Story</button>
        <button type="button" @click="scrollTo('cta')">Join</button>
      </nav>

      <div class="home-page__actions">
        <template v-if="authenticated.value">
          <button type="button" class="home-page__ghost" @click="router.push('/quotes')">Go To Library</button>
          <button type="button" class="home-page__primary" @click="logout">Logout</button>
        </template>
        <template v-else>
          <button type="button" class="home-page__ghost" @click="router.push('/login')">Sign In</button>
          <button type="button" class="home-page__primary" @click="router.push('/register')">Create Account</button>
        </template>
      </div>
    </header>

    <main class="home-page__main">
      <section id="hero" class="home-page__hero">
        <div class="home-page__hero-copy">
          <span class="home-page__eyebrow">A calm place for words</span>
          <h1>Keep the sentences that deserve to stay.</h1>
          <p>
            QingShu is a quiet reading and writing space for collecting quotes, recording moods, and returning to the
            lines that steady you.
          </p>
          <div class="home-page__cta-row">
            <button type="button" class="home-page__primary" @click="router.push('/register')">
              Start Writing
            </button>
            <button type="button" class="home-page__ghost" @click="router.push('/login')">
              I Already Have An Account
            </button>
          </div>
        </div>

        <div class="home-page__hero-card">
          <div class="home-page__quote-card">
            <span class="home-page__quote-tag">Tonight's Quiet Line</span>
            <p>
              Real comfort is not the loudest sentence. It is the one that finally says the silence out loud for you.
            </p>
            <div class="home-page__quote-meta">
              <div>
                <strong>QingShu Editorial</strong>
                <span>Night Notes</span>
              </div>
              <span class="home-page__pill">Saved 2.3k</span>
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
          <span class="home-page__eyebrow">Discover</span>
          <h2>Browse words by mood, subject and pace.</h2>
          <p>These cards stay intentionally calm so the reading flow feels like opening a night journal.</p>
        </div>

        <div class="home-page__categories">
          <button
            v-for="category in categories"
            :key="category.id"
            type="button"
            class="home-page__category"
            :class="{ 'home-page__category--active': selectedCategory.value === category.id }"
            @click="selectedCategory.value = category.id"
          >
            <span>{{ category.label }}</span>
            <em>{{ category.count }}</em>
          </button>
        </div>

        <div class="home-page__grid">
          <article v-for="quote in filteredQuotes.value" :key="quote.id" class="home-page__grid-card">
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
          <span class="home-page__eyebrow">Why QingShu</span>
          <h2>Not more noise. Just better places to pause.</h2>
          <p>
            The product direction stays the same: a slow, polished surface for reading, saving and writing content
            without the usual feed pressure.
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
          <span class="home-page__eyebrow">Ready</span>
          <h2>Join the library and continue reading inside the app.</h2>
        </div>
        <div class="home-page__cta-row">
          <button type="button" class="home-page__primary" @click="router.push('/register')">Create Account</button>
          <button type="button" class="home-page__ghost" @click="router.push('/login')">Sign In</button>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { useLogoutAction } from "@/features/auth/useLogoutAction";

const router = useRouter();
const { authenticated } = useAuthSession();
const { logout } = useLogoutAction();

const selectedCategory = ref("all");

const categories = [
  { id: "all", label: "All", count: 9 },
  { id: "emotion", label: "Emotion", count: 2 },
  { id: "life", label: "Life", count: 2 },
  { id: "philosophy", label: "Philosophy", count: 1 },
  { id: "nature", label: "Nature", count: 1 },
  { id: "poetry", label: "Poetry", count: 2 },
  { id: "cinema", label: "Cinema", count: 1 }
];

const quotes = [
  { id: 1, category: "emotion", tag: "emotion", content: "The sentence worth keeping is often the one that says your silence out loud.", author: "QingShu Editorial", source: "Night Notes", meta: "Read 2.3k" },
  { id: 2, category: "life", tag: "life", content: "A day becomes softer once you stop forcing every moment into an answer.", author: "Lin An", source: "Slow Living", meta: "Saved 1.6k" },
  { id: 3, category: "philosophy", tag: "philosophy", content: "Maturity is not solving every emotion immediately, but learning not to fall with each one.", author: "Nan Yu", source: "For Insomniacs", meta: "Read 3.1k" },
  { id: 4, category: "nature", tag: "nature", content: "When the wind breaks the tree shadow apart, hesitation looks gentler too.", author: "Gang Ting", source: "After Rain", meta: "Saved 1.2k" },
  { id: 5, category: "poetry", tag: "poetry", content: "Moonlight on glass makes the city feel like a letter folded very lightly.", author: "Qing Xu", source: "Unsent", meta: "Read 2.8k" },
  { id: 6, category: "cinema", tag: "cinema", content: "Some goodbyes sound like a door closing in a film: quiet, but echoing much later.", author: "Lu Qiao", source: "After Credits", meta: "Saved 2.0k" },
  { id: 7, category: "emotion", tag: "missing", content: "Missing someone can be as small as a square of window light at dusk, but it lasts.", author: "Zhi Yao", source: "Street Wind", meta: "Read 1.9k" },
  { id: 8, category: "life", tag: "healing", content: "Finish today first. Many anxieties soften after one warm meal and one quiet walk.", author: "Song Ye", source: "Daily Buffer", meta: "Saved 1.4k" },
  { id: 9, category: "poetry", tag: "silence", content: "Words move people not by being full, but by leaving a space you can lean into.", author: "QingShu Editorial", source: "Product Note", meta: "Read 2.6k" }
];

const filteredQuotes = computed(() => {
  if (selectedCategory.value === "all") return quotes;
  return quotes.filter((quote) => quote.category === selectedCategory.value);
});

const stats = [
  { label: "Curated Quotes", value: "10k+", description: "Selected, saved and revisited by the community." },
  { label: "Active Writers", value: "5k+", description: "People writing notes, lines and short fragments every day." },
  { label: "Mood Themes", value: "20+", description: "From emotion and philosophy to cinema and nature." }
];

const storyItems = [
  { title: "Lower information density", description: "The landing page stays breathable instead of front-loading every product function." },
  { title: "Glass-like presentation", description: "Soft contrast and restrained cards keep attention on the words." },
  { title: "App-first continuity", description: "Once authenticated, the product hands off directly to the reading flow." }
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
