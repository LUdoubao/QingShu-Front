<template>
  <div class="auth-layout" data-ui-theme="content">
    <div class="auth-layout__bg auth-layout__bg--left"></div>
    <div class="auth-layout__bg auth-layout__bg--right"></div>

    <div class="auth-layout__container">
      <div class="auth-layout__brand">
        <button type="button" class="auth-layout__logo" @click="router.push('/')">
          <span>Q</span>
        </button>
        <div>
          <h1>QingShu</h1>
          <p>{{ subtitle }}</p>
        </div>
      </div>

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
  overflow: hidden;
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
  position: absolute;
  border-radius: 999px;
  filter: blur(80px);
  opacity: 0.5;
}

.auth-layout__bg--left {
  width: 18rem;
  height: 18rem;
  top: 4rem;
  left: -4rem;
  background: color-mix(in srgb, var(--ds-color-brand-primary) 18%, transparent);
}

.auth-layout__bg--right {
  width: 24rem;
  height: 24rem;
  right: -8rem;
  bottom: -4rem;
  background: color-mix(in srgb, var(--ds-color-brand-secondary) 18%, transparent);
}

.auth-layout__container {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 2rem;
  align-items: start;
  max-width: 1080px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.auth-layout__brand {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.auth-layout__logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  border: 1px solid color-mix(in srgb, var(--ds-color-border-default) 90%, white);
  border-radius: 1rem;
  background: color-mix(in srgb, var(--ds-color-bg-surface) 92%, white);
  color: var(--ds-color-brand-primary);
  font-size: 1.25rem;
  font-weight: 700;
  box-shadow: var(--ds-shadow-sm);
}

.auth-layout__brand h1,
.auth-layout__brand p,
.auth-layout__header h2,
.auth-layout__header p {
  margin: 0;
}

.auth-layout__brand h1 {
  font-size: 1.25rem;
  font-family: var(--ds-font-family-display);
}

.auth-layout__brand p {
  margin-top: 0.25rem;
  color: var(--ds-color-text-secondary);
  font-size: 0.875rem;
}

.auth-layout__panel {
  width: min(100%, 480px);
  padding: 1.5rem;
  border: 1px solid color-mix(in srgb, var(--ds-color-border-default) 90%, white);
  border-radius: 1.5rem;
  background: color-mix(in srgb, var(--ds-color-bg-surface) 94%, white);
  box-shadow: var(--ds-shadow-lg);
}

.auth-layout__header {
  margin-bottom: 1.5rem;
}

.auth-layout__header h2 {
  font-size: 1.75rem;
}

.auth-layout__header p {
  margin-top: 0.5rem;
  color: var(--ds-color-text-secondary);
  line-height: 1.6;
}

@media (min-width: 960px) {
  .auth-layout__container {
    grid-template-columns: 1fr auto;
    align-items: center;
    min-height: 100vh;
    padding: 3rem 1.5rem;
  }
}
</style>
