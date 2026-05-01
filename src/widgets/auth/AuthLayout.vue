<template>
  <div class="auth-layout" data-ui-theme="content">
    <div class="auth-layout__container">
      <div class="auth-layout__brand">
        <button type="button" class="auth-layout__logo" @click="router.push('/')" aria-label="青书首页">
          <span>青</span>
        </button>
        <div class="auth-layout__brand-text">
          <h1>青书</h1>
          <p>{{ subtitle }}</p>
        </div>
      </div>

      <section class="auth-layout__story">
        <p class="auth-layout__eyebrow">ACCOUNT CENTER</p>
        <h2>把登录、注册、找回密码，统一成正式产品体验。</h2>
        <p class="auth-layout__story-copy">
          账号中心不再只是临时表单，而是品牌首页之外最重要的入口层。清晰的字段说明、稳定的反馈和统一视觉会贯穿整个认证流程。
        </p>
        <div class="auth-layout__story-grid">
          <article v-for="item in storyCards" :key="item.label" class="auth-layout__story-card">
            <span>{{ item.label }}</span>
            <strong>{{ item.value }}</strong>
          </article>
        </div>
      </section>

      <section class="auth-layout__panel">
        <header class="auth-layout__header">
          <h2>{{ title }}</h2>
          <p v-if="description">{{ description }}</p>
        </header>
        <slot />
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";

defineProps<{
  title: string;
  subtitle: string;
  description?: string;
}>();

const router = useRouter();
const storyCards = [
  { label: "内容广场", value: "统一入口" },
  { label: "消息与推荐", value: "完整链路" },
  { label: "创作工作台", value: "移动可用" }
];
</script>

<style scoped>
.auth-layout {
  min-height: 100vh;
  background:
    radial-gradient(circle at top left, rgba(47, 103, 246, 0.16), transparent 32rem),
    radial-gradient(circle at bottom right, rgba(18, 62, 154, 0.12), transparent 34rem),
    linear-gradient(160deg, #f8fbff 0%, #f4f7fb 100%);
  color: var(--ds-color-text-primary);
}

.auth-layout__container {
  display: grid;
  gap: var(--ds-space-8);
  align-items: center;
  max-width: 82rem;
  margin: 0 auto;
  padding: var(--ds-space-10) var(--ds-space-5);
}

.auth-layout__brand {
  display: flex;
  align-items: center;
  gap: var(--ds-space-4);
}

.auth-layout__logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 3.5rem;
  height: 3.5rem;
  border: none;
  border-radius: var(--ds-radius-xl);
  background: linear-gradient(135deg, var(--ds-color-brand-primary), var(--ds-color-brand-secondary));
  color: white;
  font-family: var(--ds-font-family-display);
  font-size: var(--ds-font-size-2xl);
  font-weight: var(--ds-font-weight-bold);
  box-shadow: var(--ds-shadow-md);
  cursor: pointer;
  transition: all var(--ds-motion-normal) var(--ds-ease-standard);
}

.auth-layout__logo:hover {
  transform: translateY(-2px);
  box-shadow: var(--ds-shadow-lg);
  background: var(--ds-color-brand-primary-hover);
}

.auth-layout__logo:focus-visible {
  outline: none;
  box-shadow: 0 0 0 4px var(--ds-color-focus-ring);
}

.auth-layout__brand-text h1,
.auth-layout__brand-text p,
.auth-layout__header h2,
.auth-layout__header p {
  margin: 0;
}

.auth-layout__brand-text h1 {
  font-size: 1.35rem;
  font-family: var(--ds-font-family-display);
  font-weight: var(--ds-font-weight-semibold);
  color: var(--ds-color-text-primary);
  letter-spacing: var(--ds-letter-spacing-tight);
}

.auth-layout__brand-text p,
.auth-layout__story-copy,
.auth-layout__header p {
  margin-top: var(--ds-space-1);
  color: var(--ds-color-text-secondary);
  line-height: 1.8;
}

.auth-layout__story {
  display: grid;
  gap: var(--ds-space-4);
  max-width: 32rem;
}

.auth-layout__eyebrow {
  margin: 0;
  color: var(--ds-color-brand-primary);
  font-size: var(--ds-font-size-xs);
  font-weight: var(--ds-font-weight-semibold);
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.auth-layout__story h2 {
  margin: 0;
  font-family: var(--ds-font-family-display);
  font-size: clamp(2.1rem, 5vw, 3.6rem);
  line-height: 1.08;
  letter-spacing: -0.04em;
}

.auth-layout__story-grid {
  display: grid;
  gap: var(--ds-space-3);
  grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
}

.auth-layout__story-card {
  padding: var(--ds-space-4);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: rgba(255, 255, 255, 0.76);
  box-shadow: var(--ds-shadow-sm);
}

.auth-layout__story-card span {
  color: var(--ds-color-text-muted);
  font-size: var(--ds-font-size-sm);
}

.auth-layout__story-card strong {
  display: block;
  margin-top: var(--ds-space-2);
  font-family: var(--ds-font-family-data);
  font-size: 1.4rem;
}

.auth-layout__panel {
  width: min(100%, 480px);
  justify-self: end;
  padding: clamp(1.5rem, 2.2vw, 2rem);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-3xl);
  background: rgba(255, 255, 255, 0.82);
  box-shadow: var(--ds-shadow-lg);
  backdrop-filter: blur(18px);
}

.auth-layout__header {
  margin-bottom: var(--ds-space-6);
}

.auth-layout__header h2 {
  font-size: clamp(1.8rem, 2vw, 2.3rem);
  font-family: var(--ds-font-family-display);
  font-weight: var(--ds-font-weight-semibold);
  color: var(--ds-color-text-primary);
  letter-spacing: var(--ds-letter-spacing-tight);
}

@media (min-width: 960px) {
  .auth-layout__container {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    min-height: 100vh;
    padding: var(--ds-space-12) var(--ds-space-6);
  }
}

@media (max-width: 959px) {
  .auth-layout__brand {
    justify-content: flex-start;
  }

  .auth-layout__panel {
    margin: 0 auto;
    justify-self: auto;
  }

  .auth-layout__container {
    padding-top: var(--ds-space-6);
    padding-bottom: var(--ds-space-6);
  }
}

@media (max-width: 640px) {
  .auth-layout__container {
    padding: var(--ds-space-6) var(--ds-space-4);
  }

  .auth-layout__panel {
    padding: var(--ds-space-5);
  }

  .auth-layout__header h2 {
    font-size: var(--ds-font-size-xl);
  }
}
</style>
