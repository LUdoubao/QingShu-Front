<template>
  <div class="bg-main min-h-screen overflow-hidden font-sans text-primary relative">
    <Login ref="loginModal" @showRegister="handleShowRegister" />
    <Register
      ref="registerModal"
      @registerSuccess="handleRegisterSuccess"
      @showLogin="handleShowLogin"
    />

    <div class="absolute top-0 inset-x-0 h-[500px] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-accent/10 via-transparent to-transparent pointer-events-none"></div>
    <div class="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-cyan-light/15 blur-3xl"></div>
    <div class="pointer-events-none absolute right-[-6rem] top-[22rem] h-80 w-80 rounded-full bg-primary/10 blur-3xl"></div>
    <div class="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-white/5 via-transparent to-transparent"></div>

    <nav
      class="fixed top-0 w-full z-50 bg-main/60 backdrop-blur-md border-b border-white/10 transition-all duration-300"
      :class="isNavSolid ? 'bg-main/80 shadow-[0_18px_50px_rgba(2,6,23,0.45)]' : ''"
    >
      <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <button type="button" class="flex items-center gap-3 text-left" @click="scrollToSection('hero')">
          <div class="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl">
            <span class="font-serif text-xl font-semibold text-accent">青</span>
          </div>
          <div>
            <p class="font-serif text-lg font-semibold tracking-[0.08em] text-primary">青书</p>
            <p class="text-xs uppercase tracking-[0.28em] text-secondary">QINGSHU</p>
          </div>
        </button>

        <div class="hidden items-center gap-8 md:flex">
          <button
            v-for="link in navLinks"
            :key="link.target"
            type="button"
            class="text-sm tracking-[0.22em] text-secondary transition-colors duration-200 hover:text-primary"
            @click="scrollToSection(link.target)"
          >
            {{ link.label }}
          </button>
        </div>

        <div class="hidden items-center gap-3 md:flex">
          <template v-if="!user">
            <button
              type="button"
              class="rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-primary transition-all duration-300 hover:-translate-y-1 hover:border-white/30 hover:bg-white/10"
              @click="openLoginModal"
            >
              登录
            </button>
            <button
              type="button"
              class="bg-accent text-slate-900 rounded-full px-8 py-3 font-semibold transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_15px_rgba(234,179,8,0.4)]"
              @click="openRegisterModal"
            >
              注册
            </button>
          </template>

          <div v-else class="group relative">
            <button
              type="button"
              class="flex items-center gap-3 rounded-full border border-white/10 bg-white/5 py-1.5 pl-1.5 pr-3 backdrop-blur-xl transition-colors duration-200 hover:border-white/20"
            >
              <img
                :src="user.avatarUrl || defaultAvatar"
                :alt="displayName"
                class="h-10 w-10 rounded-full border border-white/15 object-cover"
              >
              <div class="hidden text-left lg:block">
                <p class="text-sm font-medium text-primary">{{ displayName }}</p>
                <p class="text-xs text-secondary">今晚也适合收藏一句话</p>
              </div>
              <svg class="h-4 w-4 text-secondary transition-colors duration-200 group-hover:text-primary" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.51a.75.75 0 0 1-1.08 0l-4.25-4.51a.75.75 0 0 1 .02-1.06Z" clip-rule="evenodd" />
              </svg>
            </button>

            <div class="invisible absolute right-0 mt-3 w-60 translate-y-2 rounded-3xl border border-white/10 bg-slate-950/80 p-2 opacity-0 shadow-2xl shadow-black/40 backdrop-blur-2xl transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              <button
                type="button"
                class="flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm text-secondary transition-colors duration-200 hover:bg-white/5 hover:text-primary"
                @click="moreQuote"
              >
                <span>进入书库</span>
                <span class="text-xs text-white/40">/quotes</span>
              </button>
              <button
                type="button"
                class="mt-1 flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm text-secondary transition-colors duration-200 hover:bg-white/5 hover:text-primary"
                @click="logout"
              >
                <span>退出登录</span>
                <span class="text-xs text-white/40">安全退出</span>
              </button>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-3 md:hidden">
          <img
            v-if="user"
            :src="user.avatarUrl || defaultAvatar"
            :alt="displayName"
            class="h-10 w-10 rounded-full border border-white/15 object-cover"
          >
          <button
            type="button"
            class="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-primary backdrop-blur-xl transition-colors duration-200 hover:border-white/20 hover:bg-white/10"
            @click="toggleMobileMenu"
          >
            <svg v-if="!isMobileMenuOpen" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M3 5.75A.75.75 0 0 1 3.75 5h12.5a.75.75 0 0 1 0 1.5H3.75A.75.75 0 0 1 3 5.75Zm0 4.25a.75.75 0 0 1 .75-.75h12.5a.75.75 0 0 1 0 1.5H3.75A.75.75 0 0 1 3 10Zm.75 3.5a.75.75 0 0 0 0 1.5h12.5a.75.75 0 0 0 0-1.5H3.75Z" />
            </svg>
            <svg v-else class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M4.22 4.22a.75.75 0 0 1 1.06 0L10 8.94l4.72-4.72a.75.75 0 1 1 1.06 1.06L11.06 10l4.72 4.72a.75.75 0 1 1-1.06 1.06L10 11.06l-4.72 4.72a.75.75 0 0 1-1.06-1.06L8.94 10 4.22 5.28a.75.75 0 0 1 0-1.06Z" />
            </svg>
          </button>
        </div>
      </div>

      <transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="-translate-y-2 opacity-0"
        enter-to-class="translate-y-0 opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="translate-y-0 opacity-100"
        leave-to-class="-translate-y-2 opacity-0"
      >
        <div v-if="isMobileMenuOpen" class="border-t border-white/10 bg-main/85 backdrop-blur-2xl md:hidden">
          <div class="mx-auto max-w-7xl px-4 py-4 sm:px-6">
            <div class="flex flex-col gap-2">
              <button
                v-for="link in navLinks"
                :key="`mobile-${link.target}`"
                type="button"
                class="rounded-2xl border border-transparent px-4 py-3 text-left text-sm tracking-[0.18em] text-secondary transition-colors duration-200 hover:border-white/10 hover:bg-white/5 hover:text-primary"
                @click="scrollToSection(link.target)"
              >
                {{ link.label }}
              </button>
            </div>

            <div class="mt-4 rounded-[1.75rem] border border-white/10 bg-white/[0.05] p-4 backdrop-blur-xl">
              <template v-if="user">
                <div class="flex items-center gap-3">
                  <img
                    :src="user.avatarUrl || defaultAvatar"
                    :alt="displayName"
                    class="h-12 w-12 rounded-full border border-white/15 object-cover"
                  >
                  <div>
                    <p class="text-sm font-medium text-primary">{{ displayName }}</p>
                    <p class="text-xs text-secondary">把想说的话，放进今晚的玻璃光里</p>
                  </div>
                </div>
                <div class="mt-4 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    class="rounded-full border border-white/15 bg-white/5 px-4 py-3 text-sm text-primary transition-colors duration-200 hover:bg-white/10"
                    @click="moreQuote"
                  >
                    进入书库
                  </button>
                  <button
                    type="button"
                    class="rounded-full border border-white/15 bg-white/5 px-4 py-3 text-sm text-primary transition-colors duration-200 hover:bg-white/10"
                    @click="logout"
                  >
                    退出登录
                  </button>
                </div>
              </template>

              <template v-else>
                <p class="text-sm leading-7 text-secondary">
                  游客也可以先浏览首页氛围，想保存或继续探索时再登录。
                </p>
                <div class="mt-4 flex flex-col gap-3">
                  <button
                    type="button"
                    class="rounded-full border border-white/15 bg-white/5 px-4 py-3 text-sm font-medium text-primary transition-colors duration-200 hover:bg-white/10"
                    @click="openLoginModal"
                  >
                    登录
                  </button>
                  <button
                    type="button"
                    class="bg-accent text-slate-900 rounded-full px-8 py-3 font-semibold transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_15px_rgba(234,179,8,0.4)]"
                    @click="openRegisterModal"
                  >
                    注册并开始收藏
                  </button>
                </div>
              </template>
            </div>
          </div>
        </div>
      </transition>
    </nav>

    <main class="relative z-10">
      <section id="hero" class="scroll-mt-24 pt-28 pb-16 sm:pt-32 sm:pb-20">
        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div class="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)] lg:items-center">
            <div class="max-w-3xl">
              <div class="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs uppercase tracking-[0.28em] text-secondary backdrop-blur-xl">
                <span class="h-2 w-2 rounded-full bg-accent"></span>
                深空治愈感文案平台
              </div>
              <h1 class="mt-6 font-serif text-4xl font-bold leading-tight drop-shadow-[0_0_20px_rgba(255,255,255,0.2)] md:text-5xl lg:text-6xl">
                把情绪安放进文字，让每一次停顿都被温柔接住。
              </h1>
              <p class="mt-6 max-w-2xl text-base leading-8 text-secondary sm:text-lg">
                青书把文案、灵感与日常留白整理成一片缓慢发光的空间。你可以在这里发现句子、收藏心事，也把自己的片刻交给夜色和玻璃光泽保存。
              </p>
              <div class="mt-8 flex flex-col gap-4 sm:flex-row">
                <button
                  type="button"
                  class="bg-accent text-slate-900 rounded-full px-8 py-3 font-semibold transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_15px_rgba(234,179,8,0.4)]"
                  @click="moreQuote"
                >
                  开始探索
                </button>
                <button
                  type="button"
                  class="rounded-full border border-white/15 bg-white/5 px-8 py-3 font-semibold text-primary transition-all duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-white/10"
                  @click="gotoRegister"
                >
                  加入社区
                </button>
              </div>
              <div class="mt-10 flex flex-wrap items-center gap-4 text-sm text-secondary">
                <div class="flex -space-x-3">
                  <img
                    v-for="(avatar, index) in heroAvatars"
                    :key="`${avatar}-${index}`"
                    :src="avatar"
                    alt="社区成员头像"
                    class="h-10 w-10 rounded-full border-2 border-main object-cover"
                  >
                  <div class="flex h-10 w-10 items-center justify-center rounded-full border-2 border-main bg-accent text-xs font-semibold text-slate-900">
                    +2k
                  </div>
                </div>
                <span>正在和 2,000+ 个认真生活的人，一起把心事写成可以停靠的句子。</span>
              </div>
            </div>

            <div class="lg:justify-self-end">
              <div class="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.05] p-5 shadow-[0_30px_80px_rgba(2,6,23,0.45)] backdrop-blur-2xl">
                <div class="pointer-events-none absolute inset-0 bg-[linear-gradient(145deg,rgba(255,255,255,0.10),rgba(255,255,255,0.02)_35%,rgba(15,23,42,0.22)_100%)]"></div>
                <div class="relative space-y-4">
                  <div class="rounded-[1.75rem] border border-white/10 bg-slate-950/35 p-5">
                    <p class="text-xs uppercase tracking-[0.3em] text-secondary">今日低声部</p>
                    <p class="mt-4 font-serif text-2xl leading-relaxed text-primary">
                      {{ quoteCards[0].content }}
                    </p>
                    <div class="mt-6 flex items-center justify-between text-sm text-secondary">
                      <div>
                        <p class="text-primary">{{ quoteCards[0].author }}</p>
                        <p class="mt-1">{{ quoteCards[0].source }}</p>
                      </div>
                      <span class="rounded-full border border-white/10 px-3 py-1 text-xs text-secondary">
                        #{{ quoteCards[0].pill }}
                      </span>
                    </div>
                  </div>

                  <div class="grid gap-4 sm:grid-cols-2">
                    <div
                      v-for="panel in heroPanels"
                      :key="panel.label"
                      class="rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-4"
                    >
                      <p class="text-xs uppercase tracking-[0.24em] text-secondary">{{ panel.label }}</p>
                      <p class="mt-4 font-serif text-3xl text-primary">{{ panel.value }}</p>
                      <p class="mt-2 text-sm leading-6 text-secondary">{{ panel.description }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="discover" class="scroll-mt-24 py-16 sm:py-20">
        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div class="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div class="max-w-2xl">
              <p class="text-xs uppercase tracking-[0.32em] text-secondary">Discover</p>
              <h2 class="mt-4 font-serif text-3xl text-primary sm:text-4xl">
                像翻阅夜航日志一样，慢慢找到那句正合你心意的话。
              </h2>
              <p class="mt-4 text-base leading-8 text-secondary">
                这些内容先以静态灵感卡片陈列，但结构已经按真实信息流重构。后续接接口时，只需要替换数据来源。
              </p>
            </div>
            <div class="rounded-[1.5rem] border border-white/10 bg-white/[0.04] px-5 py-4 text-sm text-secondary backdrop-blur-xl">
              当前筛选
              <span class="ml-2 font-medium text-primary">{{ selectedCategoryMeta.label }}</span>
              <span class="ml-2 text-white/30">·</span>
              <span class="ml-2">{{ filteredQuoteCards.length }} 条内容正在发光</span>
            </div>
          </div>

          <div id="categories" class="scroll-mt-24 mt-8">
            <div class="flex flex-wrap gap-3">
              <button
                v-for="category in categories"
                :key="category.id"
                type="button"
                class="px-4 py-2 rounded-full border border-secondary text-secondary transition-colors duration-200 cursor-pointer flex items-center gap-2"
                :class="selectedCategory === category.id ? 'bg-primary text-main border-primary shadow-[0_12px_30px_rgba(248,250,252,0.08)]' : 'hover:bg-primary hover:text-main hover:border-primary'"
                @click="selectCategory(category.id)"
              >
                <span>{{ category.label }}</span>
                <span class="rounded-full bg-white/10 px-2 py-0.5 text-xs" :class="selectedCategory === category.id ? 'bg-main/10 text-main' : 'text-secondary'">
                  {{ category.count }}
                </span>
              </button>
            </div>

            <div class="mt-4 rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-4 text-sm leading-7 text-secondary backdrop-blur-xl">
              <span class="font-medium text-primary">{{ selectedCategoryMeta.label }}</span>
              {{ selectedCategoryMeta.description }}
            </div>
          </div>

          <div class="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6 [column-gap:1.5rem] mt-10">
            <article
              v-for="quote in filteredQuoteCards"
              :key="quote.id"
              class="group relative mb-6 break-inside-avoid overflow-hidden rounded-2xl border border-white/10 bg-card p-6 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-2xl hover:shadow-black/50"
            >
              <span class="pointer-events-none absolute -left-2 -top-2 text-6xl text-white/5">“</span>
              <div class="relative">
                <div class="flex items-center justify-between gap-3">
                  <span class="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-secondary">
                    #{{ quote.pill }}
                  </span>
                  <span class="text-xs tracking-[0.22em] text-white/30">{{ quote.time }}</span>
                </div>

                <p class="mt-6 font-serif text-lg leading-relaxed text-primary">
                  {{ quote.content }}
                </p>

                <p class="mt-5 text-sm leading-7 text-secondary">
                  {{ quote.note }}
                </p>

                <div class="mt-6 flex items-end justify-between gap-4 border-t border-white/10 pt-4">
                  <div>
                    <p class="text-sm font-semibold text-primary">{{ quote.author }}</p>
                    <p class="mt-1 text-xs text-secondary">{{ quote.source }}</p>
                  </div>
                  <div class="text-right text-xs text-secondary">
                    <p>{{ quote.metaPrimary }}</p>
                    <p class="mt-1 text-white/40">{{ quote.metaSecondary }}</p>
                  </div>
                </div>
              </div>

              <div class="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
            </article>
          </div>
        </div>
      </section>

      <section id="about" class="scroll-mt-24 py-16 sm:py-20">
        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div class="grid gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
            <div class="rounded-[2rem] border border-white/10 bg-white/[0.05] p-6 backdrop-blur-2xl sm:p-8">
              <p class="text-xs uppercase tracking-[0.32em] text-secondary">About QingShu</p>
              <h2 class="mt-4 font-serif text-3xl text-primary sm:text-4xl">
                不是追求更多句子，而是把真正能停留的句子留在身边。
              </h2>
              <p class="mt-5 text-base leading-8 text-secondary">
                青书希望把文案平台做成一个有呼吸感的入口。你可以浏览、记录、收藏，也可以在情绪拥挤时，找到一句替你把心声说清楚的话。
              </p>
              <div class="mt-8 space-y-4">
                <div
                  v-for="detail in aboutDetails"
                  :key="detail.title"
                  class="rounded-[1.5rem] border border-white/10 bg-slate-950/25 px-5 py-4"
                >
                  <p class="text-sm font-medium text-primary">{{ detail.title }}</p>
                  <p class="mt-2 text-sm leading-7 text-secondary">{{ detail.description }}</p>
                </div>
              </div>
              <button
                type="button"
                class="mt-8 bg-accent text-slate-900 rounded-full px-8 py-3 font-semibold transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_15px_rgba(234,179,8,0.4)]"
                @click="gotoRegister"
              >
                加入社区
              </button>
            </div>

            <div class="grid gap-4 sm:grid-cols-3">
              <article
                v-for="stat in stats"
                :key="stat.label"
                class="rounded-[1.75rem] border border-white/10 bg-white/[0.05] p-6 backdrop-blur-2xl"
              >
                <p class="text-xs uppercase tracking-[0.24em] text-secondary">{{ stat.label }}</p>
                <p class="mt-8 font-serif text-4xl text-primary">{{ stat.value }}</p>
                <p class="mt-3 text-sm leading-7 text-secondary">{{ stat.description }}</p>
              </article>
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer class="relative z-10 border-t border-white/10 py-8">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div class="max-w-xl">
            <div class="flex items-center gap-3">
              <div class="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl">
                <span class="font-serif text-xl font-semibold text-accent">青</span>
              </div>
              <div>
                <p class="font-serif text-lg font-semibold text-primary">青书</p>
                <p class="text-xs tracking-[0.28em] text-secondary">WRITE SOFTLY</p>
              </div>
            </div>
            <p class="mt-4 text-sm leading-7 text-secondary">
              用玻璃般轻盈的界面承接那些不急着说完的话，让每一句被收藏的文案，都像夜色里安静亮起的一盏灯。
            </p>
          </div>

          <div class="flex flex-wrap gap-3">
            <button
              v-for="link in navLinks"
              :key="`footer-${link.target}`"
              type="button"
              class="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-secondary transition-colors duration-200 hover:border-white/20 hover:text-primary"
              @click="scrollToSection(link.target)"
            >
              {{ link.label }}
            </button>
          </div>
        </div>

        <div class="mt-8 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm text-secondary sm:flex-row sm:items-center sm:justify-between">
          <p>© {{ currentYear }} 青书. 让一句话拥有停靠之处。</p>
          <div class="flex flex-wrap gap-4">
            <a
              href="https://beian.miit.gov.cn/"
              target="_blank"
              rel="noreferrer"
              class="transition-colors duration-200 hover:text-primary"
            >
              豫ICP备2025144958号-1
            </a>
            <span>隐私政策</span>
            <span>使用条款</span>
            <span>帮助中心</span>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { useStore } from "vuex";
import axios from "@/api";
import Login from "./Login.vue";
import Register from "./Register.vue";

const router = useRouter();
const store = useStore();

const loginModal = ref(null);
const registerModal = ref(null);
const isMobileMenuOpen = ref(false);
const isNavSolid = ref(false);
const selectedCategory = ref("all");

const defaultAvatar = "/images/default-avatar.jpg";

const navLinks = [
  { label: "首页", target: "hero" },
  { label: "发现", target: "discover" },
  { label: "分类", target: "categories" },
  { label: "关于", target: "about" },
];

const heroAvatars = Array.from({ length: 4 }, () => defaultAvatar);

const heroPanels = [
  {
    label: "收藏氛围",
    value: "24h",
    description: "随时回来都能继续上次停住的那句心事。",
  },
  {
    label: "写作温度",
    value: "柔和",
    description: "排版、留白与玻璃感一起把阅读节奏放慢。",
  },
];

const categoryDefinitions = [
  {
    id: "all",
    label: "全部",
    description: "让不同情绪在同一片夜空里被看见，适合慢慢翻阅。",
  },
  {
    id: "emotion",
    label: "情感",
    description: "关于想念、靠近、离开和仍旧想说的话。",
  },
  {
    id: "life",
    label: "生活",
    description: "把日常里的细小温度，整理成可收藏的片段。",
  },
  {
    id: "philosophy",
    label: "哲思",
    description: "适合在夜深时读，读完会安静一会儿。",
  },
  {
    id: "nature",
    label: "自然",
    description: "风、树影、雨声和光线，让情绪有了可投递的方向。",
  },
  {
    id: "poetry",
    label: "诗意",
    description: "偏向节奏、画面与比喻，适合被反复念出来。",
  },
  {
    id: "cinema",
    label: "影像",
    description: "像电影独白一样有镜头感，留出余味和停顿。",
  },
];

const quoteCards = [
  {
    id: 1,
    category: "emotion",
    pill: "深情",
    time: "今夜",
    content: "真正让人想留下来的，不是热烈的句子，而是终于有人替你说出了那句沉默。",
    note: "有些情绪并不急着被回答，它只是需要一个地方被妥善地放下，然后慢慢发光。",
    author: "青书编辑部",
    source: "夜航手记",
    metaPrimary: "适合收藏",
    metaSecondary: "阅读 2.3k",
  },
  {
    id: 2,
    category: "life",
    pill: "日常",
    time: "清晨",
    content: "把日子过得有一点呼吸感，才会发现平凡本身也会回光。",
    note: "不是每一天都需要答案，但每一天都值得被记录下一点细小温度。",
    author: "林岸",
    source: "缓慢生活札记",
    metaPrimary: "晨间摘录",
    metaSecondary: "收藏 1.6k",
  },
  {
    id: 3,
    category: "philosophy",
    pill: "哲思",
    time: "深夜",
    content: "成熟不是学会立刻释怀，而是知道情绪会来，也会走，自己不用跟着坠落。",
    note: "你不必急着和所有问题和解，能稳稳站在问题旁边，本身就是一种力量。",
    author: "南舟",
    source: "给失眠者的回答",
    metaPrimary: "夜读频率高",
    metaSecondary: "阅读 3.1k",
  },
  {
    id: 4,
    category: "nature",
    pill: "自然",
    time: "雨后",
    content: "风把树影吹散的时候，连迟疑都显得温柔了一点。",
    note: "当你暂时不知道该往哪里去，就先去看一场傍晚，很多答案会在光线里变得没那么尖锐。",
    author: "岚庭",
    source: "风从海边经过",
    metaPrimary: "适合配图",
    metaSecondary: "收藏 1.2k",
  },
  {
    id: 5,
    category: "poetry",
    pill: "诗意",
    time: "薄暮",
    content: "月色在玻璃边缘落下时，城市像一封被折得很轻的信。",
    note: "好看的句子不是为了展示技巧，而是为了让你突然想起自己也曾那样安静地喜欢过什么。",
    author: "青禾",
    source: "未寄出的信",
    metaPrimary: "朗读感强",
    metaSecondary: "阅读 2.8k",
  },
  {
    id: 6,
    category: "cinema",
    pill: "影像",
    time: "片尾",
    content: "有些告别像电影里轻轻关上的门，没有巨响，却会在很久以后继续回声。",
    note: "镜头结束之后，真正留下来的往往不是剧情，而是那个你还没来得及说出口的瞬间。",
    author: "陆桥",
    source: "片尾灯未亮",
    metaPrimary: "镜头感",
    metaSecondary: "收藏 2.0k",
  },
  {
    id: 7,
    category: "emotion",
    pill: "想念",
    time: "黄昏",
    content: "想念并不总是汹涌的，它更像傍晚窗边的一小块光，安静，却持续很久。",
    note: "有些人离开之后，你仍然会在某个普通时刻下意识想把看到的风景递给他看。",
    author: "知遥",
    source: "长街晚风",
    metaPrimary: "共鸣较高",
    metaSecondary: "阅读 1.9k",
  },
  {
    id: 8,
    category: "life",
    pill: "治愈",
    time: "午后",
    content: "先把今天过完整，再谈明天。很多焦虑都会在一顿热饭和一次安静散步之后松开一些。",
    note: "照顾好具体生活，本身就是对自己最实际的温柔，不必把每件事都处理成宏大命题。",
    author: "宋野",
    source: "生活缓冲区",
    metaPrimary: "可复制到日记",
    metaSecondary: "收藏 1.4k",
  },
  {
    id: 9,
    category: "poetry",
    pill: "留白",
    time: "凌晨",
    content: "文字真正动人，不是因为说得足够满，而是它替你保留了可以轻轻靠进去的空白。",
    note: "这也是青书想做的事情，让句子有呼吸，让阅读不是被信息推着走，而是主动停下来。",
    author: "青书编辑部",
    source: "产品札记",
    metaPrimary: "平台气质",
    metaSecondary: "阅读 2.6k",
  },
];

const aboutDetails = [
  {
    title: "慢一点的信息密度",
    description: "首页优先突出排版呼吸感与视觉层次，而不是一次塞进所有功能入口。",
  },
  {
    title: "玻璃态承接情绪",
    description: "用半透明卡片、柔和光晕和衬线标题，让内容像被夜色托住，而不是悬在页面上。",
  },
  {
    title: "先静态，后接数据",
    description: "瀑布流、分类和 CTA 已经按真实业务结构组织，后续替换接口时不需要推翻布局。",
  },
];

const stats = [
  {
    label: "精选文案",
    value: "10k+",
    description: "被认真挑选、收藏和反复回看的句子仍在增长。",
  },
  {
    label: "活跃创作者",
    value: "5k+",
    description: "有人写日常，有人写电影，有人只想写一句今晚的心情。",
  },
  {
    label: "情绪主题",
    value: "20+",
    description: "从情感到哲思，再到自然与影像，都能找到自己的入口。",
  },
];

const user = computed(() => store.state.user);
const displayName = computed(
  () => user.value?.nickname || user.value?.username || "青书书友"
);

const categories = computed(() =>
  categoryDefinitions.map((category) => ({
    ...category,
    count:
      category.id === "all"
        ? quoteCards.length
        : quoteCards.filter((quote) => quote.category === category.id).length,
  }))
);

const selectedCategoryMeta = computed(
  () => categories.value.find((category) => category.id === selectedCategory.value) || categories.value[0]
);

const filteredQuoteCards = computed(() => {
  if (selectedCategory.value === "all") {
    return quoteCards;
  }

  return quoteCards.filter((quote) => quote.category === selectedCategory.value);
});

const currentYear = new Date().getFullYear();

const handleScroll = () => {
  isNavSolid.value = window.scrollY > 24;
};

const closeMobileMenu = () => {
  isMobileMenuOpen.value = false;
};

const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value;
};

const scrollToSection = (sectionId) => {
  closeMobileMenu();
  document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
};

const selectCategory = (categoryId) => {
  selectedCategory.value = categoryId;
};

const openLoginModal = () => {
  closeMobileMenu();
  loginModal.value?.openModal();
};

const openRegisterModal = () => {
  closeMobileMenu();
  loginModal.value?.closeModal();
  registerModal.value?.openModal();
};

const handleRegisterSuccess = () => {
  openLoginModal();
  window.alert("注册成功，请登录");
};

const handleShowLogin = () => {
  openLoginModal();
};

const handleShowRegister = () => {
  loginModal.value?.closeModal();
  registerModal.value?.openModal();
};

const clearSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("refreshToken");

  delete axios.defaults.headers.common.Authorization;
  delete axios.defaults.headers.common["X-User-Id"];
  delete axios.defaults.headers.common["X-User-Role"];

  store.dispatch("logout");
};

const logout = async () => {
  try {
    await axios.post("/user/logout");
  } catch (error) {
    console.error("退出登录失败:", error);
  } finally {
    clearSession();
    closeMobileMenu();
    router.push("/").catch(() => {});
  }
};

const gotoRegister = () => {
  if (user.value) {
    router.push("/quotes").catch(() => {});
    return;
  }

  openRegisterModal();
};

const moreQuote = () => {
  closeMobileMenu();

  if (user.value) {
    router.push("/quotes").catch(() => {});
    return;
  }

  openLoginModal();
};

onMounted(() => {
  handleScroll();
  window.addEventListener("scroll", handleScroll, { passive: true });
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", handleScroll);
});
</script>
