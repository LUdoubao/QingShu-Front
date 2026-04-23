<template>
  <section class="auth-panel">
    <header class="auth-panel__header">
      <div class="auth-panel__profile">
        <img :src="state.avatarUrl.value" :alt="state.displayName.value" />
        <div>
          <h2>{{ state.displayName.value }}</h2>
          <p>@{{ state.username.value || "anonymous" }}</p>
        </div>
      </div>
    </header>

    <div v-if="state.loading.value" class="auth-panel__state">Loading account details...</div>

    <div v-else class="auth-panel__grid">
      <button type="button" class="auth-panel__item" @click="$emit('open-email')">
        <div>
          <strong>Email Address</strong>
          <p>{{ state.email.value || "No email linked" }}</p>
        </div>
        <span>></span>
      </button>

      <button type="button" class="auth-panel__item" @click="$emit('open-password')">
        <div>
          <strong>Password</strong>
          <p>Update the password used for sign in.</p>
        </div>
        <span>></span>
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import { useAccountSecurityState } from "@/features/auth/useAccountSecurityState";

defineEmits(["open-email", "open-password"]);

const state = useAccountSecurityState();

onMounted(() => {
  state.loadEmail();
});
</script>

<style scoped>
.auth-panel {
  display: grid;
  gap: 1.5rem;
}

.auth-panel__profile,
.auth-panel__item {
  display: flex;
  align-items: center;
}

.auth-panel__profile {
  gap: 1rem;
}

.auth-panel__profile img {
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 999px;
  object-fit: cover;
}

.auth-panel__header h2,
.auth-panel__header p,
.auth-panel__item strong,
.auth-panel__item p {
  margin: 0;
}

.auth-panel__header p {
  margin-top: 0.25rem;
  color: var(--ds-color-text-muted);
}

.auth-panel__state {
  padding: 1rem 0;
  color: var(--ds-color-text-muted);
}

.auth-panel__grid {
  display: grid;
  gap: 0.75rem;
}

.auth-panel__item {
  width: 100%;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: var(--ds-color-bg-surface);
  text-align: left;
}

.auth-panel__item p {
  margin-top: 0.25rem;
  color: var(--ds-color-text-muted);
  font-size: 0.875rem;
}
</style>
