<template>
  <div
    v-if="modal ? modelValue : true"
    class="blacklist-scene"
    :class="{ 'blacklist-scene--modal': modal, 'blacklist-scene--embedded': embedded }"
    @click.self="modal && closeScene()"
  >
    <div class="blacklist-scene__container" @click.stop>
      <header v-if="!embedded" class="blacklist-scene__header">
        <button type="button" @click="handleBack">
          <i class="iconfont icon-fanhui1"></i>
          <span>{{ modal ? "Close" : "Back" }}</span>
        </button>
        <h1>Blacklist</h1>
        <span></span>
      </header>

      <div v-if="state.loading.value" class="blacklist-scene__state">Loading...</div>
      <DsEmptyState
        v-else-if="!state.users.value.length"
        title="Blacklist Is Empty"
        description="Blocked users will appear here."
      />

      <div v-else class="blacklist-scene__list">
        <article v-for="user in state.users.value" :key="user.id" class="blacklist-scene__item">
          <div class="blacklist-scene__main">
            <img :src="user.avatarUrl" :alt="user.nickname" />
            <div>
              <strong>{{ user.nickname }}</strong>
              <p>{{ formatTime(user.blockTime) }}</p>
            </div>
          </div>
          <DsButton
            label="Unblock"
            variant="secondary"
            size="sm"
            :busy="state.operationLoading.value[String(user.id)]"
            @click="handleUnblock(user.id)"
          />
        </article>
      </div>

      <div v-if="state.hasMore.value" class="blacklist-scene__more">
        <DsButton
          label="Load More"
          variant="secondary"
          :busy="state.loadingMore.value"
          @click="state.loadMore"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { watch } from "vue";
import { useRouter } from "vue-router";
import { DsButton, DsEmptyState } from "@/design-system";
import { useBlocklistState } from "@/features/blocklist/useBlocklistState";

const props = withDefaults(
  defineProps<{
    modal?: boolean;
    modelValue?: boolean;
    embedded?: boolean;
  }>(),
  {
    modal: false,
    modelValue: true,
    embedded: false
  }
);

const emit = defineEmits(["update:modelValue", "close", "updated"]);

const router = useRouter();
const state = useBlocklistState();

const closeScene = () => {
  emit("update:modelValue", false);
  emit("close");
};

const handleBack = () => {
  if (props.modal) {
    closeScene();
    return;
  }
  router.back();
};

const handleUnblock = async (userId: number | string) => {
  const success = await state.removeBlockedUser(userId);
  if (success) {
    emit("updated");
  }
};

const formatTime = (value?: string) => {
  if (!value) return "Unknown time";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown time";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

watch(
  () => (props.modal ? props.modelValue : true),
  async (value) => {
    if (value) {
      await state.loadBlockedUsers(true);
    }
  },
  { immediate: true }
);
</script>

<style scoped>
.blacklist-scene {
  min-height: 100vh;
  background: var(--ds-color-bg-app);
}

.blacklist-scene--modal {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: rgba(15, 23, 42, 0.48);
}

.blacklist-scene__container {
  width: min(100%, 720px);
  min-height: 100%;
  padding: 1rem;
  background: white;
}

.blacklist-scene--modal .blacklist-scene__container {
  min-height: auto;
  max-height: 88vh;
  overflow-y: auto;
  border-radius: var(--ds-radius-2xl);
  box-shadow: var(--ds-shadow-lg);
}

.blacklist-scene--embedded {
  min-height: auto;
  background: transparent;
}

.blacklist-scene--embedded .blacklist-scene__container {
  width: 100%;
  min-height: auto;
  padding: 0;
  background: transparent;
}

.blacklist-scene__header,
.blacklist-scene__main {
  display: flex;
  align-items: center;
}

.blacklist-scene__header {
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.blacklist-scene__header h1 {
  margin: 0;
}

.blacklist-scene__header button {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  border: none;
  background: transparent;
  color: var(--ds-color-text-secondary);
}

.blacklist-scene__state,
.blacklist-scene__more {
  padding: 1rem 0;
  text-align: center;
  color: var(--ds-color-text-muted);
}

.blacklist-scene__list {
  display: grid;
  gap: 0.75rem;
}

.blacklist-scene__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-xl);
  background: var(--ds-color-bg-surface);
}

.blacklist-scene__main {
  gap: 0.75rem;
  min-width: 0;
}

.blacklist-scene__main img {
  width: 3rem;
  height: 3rem;
  border-radius: 999px;
  object-fit: cover;
}

.blacklist-scene__main strong,
.blacklist-scene__main p {
  margin: 0;
}

.blacklist-scene__main p {
  margin-top: 0.25rem;
  color: var(--ds-color-text-muted);
  font-size: 0.875rem;
}
</style>
