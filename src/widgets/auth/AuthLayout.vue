<template>
  <div class="auth-layout">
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
    radial-gradient(circle at top left, rgba(56, 189, 248, 0.14), transparent 30%),
    radial-gradient(circle at bottom right, rgba(234, 179, 8, 0.18), transparent 32%),
    linear-gradient(160deg, #020617 0%, #0f172a 48%, #111827 100%);
  color: white;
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
  background: rgba(56, 189, 248, 0.2);
}

.auth-layout__bg--right {
  width: 24rem;
  height: 24rem;
  right: -8rem;
  bottom: -4rem;
  background: rgba(234, 179, 8, 0.16);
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
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 1rem;
  background: rgba(255, 255, 255, 0.06);
  color: #f8fafc;
  font-size: 1.25rem;
  font-weight: 700;
  backdrop-filter: blur(16px);
}

.auth-layout__brand h1,
.auth-layout__brand p,
.auth-layout__header h2,
.auth-layout__header p {
  margin: 0;
}

.auth-layout__brand h1 {
  font-size: 1.25rem;
}

.auth-layout__brand p {
  margin-top: 0.25rem;
  color: rgba(226, 232, 240, 0.8);
  font-size: 0.875rem;
}

.auth-layout__panel {
  width: min(100%, 480px);
  padding: 1.5rem;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 1.5rem;
  background: rgba(15, 23, 42, 0.72);
  box-shadow: 0 30px 80px rgba(2, 6, 23, 0.45);
  backdrop-filter: blur(20px);
}

.auth-layout__header {
  margin-bottom: 1.5rem;
}

.auth-layout__header h2 {
  font-size: 1.75rem;
}

.auth-layout__header p {
  margin-top: 0.5rem;
  color: rgba(226, 232, 240, 0.8);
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
