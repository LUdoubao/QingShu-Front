<template>
  <div class="auth-layout" data-ui-theme="content">
    <!-- 背景装饰 -->
    <div class="auth-layout__bg auth-layout__bg--left"></div>
    <div class="auth-layout__bg auth-layout__bg--right"></div>

    <div class="auth-layout__container">
      <!-- 品牌区域 -->
      <div class="auth-layout__brand">
        <button 
          type="button" 
          class="auth-layout__logo" 
          @click="router.push('/')"
          aria-label="青书首页"
        >
          <span>青</span>
        </button>
        <div class="auth-layout__brand-text">
          <h1>青书</h1>
          <p>{{ subtitle }}</p>
        </div>
      </div>

      <!-- 表单面板 -->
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
</script>

<style scoped>
.auth-layout {
  position: relative;
  min-height: 100vh;
  background:
    radial-gradient(circle at top left, color-mix(in srgb, var(--ds-color-brand-primary) 14%, transparent), transparent 30%),
    radial-gradient(circle at bottom right, color-mix(in srgb, var(--ds-color-brand-secondary) 16%, transparent), transparent 32%),
    linear-gradient(
      160deg,
      color-mix(in srgb, var(--ds-color-bg-app) 88%, white) 0%,
      var(--ds-color-bg-app) 100%
    );
  color: var(--ds-color-text-primary);
}

.auth-layout__bg {
  position: fixed; /* 改为 fixed，相对于视口定位 */
  border-radius: 999px;
  filter: blur(80px);
  opacity: 0.5;
  pointer-events: none;
  z-index: 0; /* 确保在最底层 */
}

.auth-layout__bg--left {
  width: 18rem;
  height: 18rem;
  top: 10%;
  left: -4rem;
  background: color-mix(in srgb, var(--ds-color-brand-primary) 18%, transparent);
}

.auth-layout__bg--right {
  width: 24rem;
  height: 24rem;
  right: -8rem;
  bottom: 10%; /* 改为百分比，始终在视口内 */
  background: color-mix(in srgb, var(--ds-color-brand-secondary) 18%, transparent);
}

.auth-layout__container {
  position: relative;
  z-index: 1;
  display: grid;
  gap: var(--ds-space-8);
  align-items: start;
  max-width: var(--ds-layout-container-content);
  margin: 0 auto;
  padding: var(--ds-space-8) var(--ds-space-4);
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
  background: var(--ds-color-brand-primary);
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
  font-size: var(--ds-font-size-xl);
  font-family: var(--ds-font-family-display);
  font-weight: var(--ds-font-weight-semibold);
  color: var(--ds-color-text-primary);
  letter-spacing: var(--ds-letter-spacing-tight);
}

.auth-layout__brand-text p {
  margin-top: var(--ds-space-1);
  color: var(--ds-color-text-secondary);
  font-size: var(--ds-font-size-sm);
}

.auth-layout__panel {
  width: min(100%, 480px);
  padding: var(--ds-space-6);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-2xl);
  background: var(--ds-color-bg-surface);
  box-shadow: var(--ds-shadow-lg);
}

.auth-layout__header {
  margin-bottom: var(--ds-space-6);
}

.auth-layout__header h2 {
  font-size: var(--ds-font-size-2xl);
  font-family: var(--ds-font-family-display);
  font-weight: var(--ds-font-weight-semibold);
  color: var(--ds-color-text-primary);
  letter-spacing: var(--ds-letter-spacing-tight);
}

.auth-layout__header p {
  margin-top: var(--ds-space-2);
  color: var(--ds-color-text-secondary);
  line-height: var(--ds-line-height-md);
  font-size: var(--ds-font-size-sm);
}

@media (min-width: 960px) {
  .auth-layout__container {
    grid-template-columns: 1fr auto;
    align-items: center;
    min-height: 100vh;
    padding: var(--ds-space-12) var(--ds-space-6);
  }
}

/* 移动端优化 */
@media (max-width: 959px) {
  .auth-layout__brand {
    justify-content: center;
  }

  .auth-layout__panel {
    margin: 0 auto;
  }

  .auth-layout__container {
    padding-top: var(--ds-space-6);
    padding-bottom: var(--ds-space-6);
  }
}

/* 小屏幕适配 */
@media (max-width: 640px) {
  .auth-layout__container {
    padding: var(--ds-space-6) var(--ds-space-4);
  }

  .auth-layout__panel {
    padding: var(--ds-space-5);
    border-radius: var(--ds-radius-xl);
  }

  .auth-layout__header h2 {
    font-size: var(--ds-font-size-xl);
  }
}
</style>
