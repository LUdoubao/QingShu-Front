<template>
  <span class="view-count-badge">
    <i v-if="loading" class="iconfont icon-loading view-count-badge__spinner"></i>
    <template v-else>
      <i class="iconfont icon-icon1"></i>
      <span>{{ error ? "0" : formattedCount }}</span>
    </template>
  </span>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { getUser } from "@/shared/auth/session";
import { readStorage, writeStorage } from "@/shared/lib/storage";
import { getViewCount, recordView } from "@/entities/view-count/api";

const props = withDefaults(
  defineProps<{
    contentId: number | string;
    fromList?: boolean;
    author?: boolean;
  }>(),
  {
    fromList: false,
    author: false
  }
);

const count = ref(0);
const loading = ref(true);
const error = ref(false);
const recorded = ref(false);
const hasInteraction = ref(false);
const startedAt = ref(0);

const formattedCount = computed(() => count.value.toLocaleString("zh-CN"));

const getUserIdentity = () => {
  const user = getUser<any>();
  if (user?.id) {
    return `user_${user.id}`;
  }

  let deviceId = readStorage(localStorage, "deviceId");
  if (!deviceId) {
    deviceId = `device_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
    writeStorage(localStorage, "deviceId", deviceId);
  }
  return deviceId;
};

const fetchCount = async () => {
  loading.value = true;
  try {
    count.value = Number((await getViewCount(props.contentId)) || 0);
    error.value = false;
  } catch (requestError) {
    error.value = true;
  } finally {
    loading.value = false;
  }
};

const buildPayload = () => ({
  contentId: props.contentId,
  fromList: props.fromList,
  viewDuration: Math.max(0, Math.floor((Date.now() - startedAt.value) / 1000)),
  hasInteraction: hasInteraction.value,
  author: props.author,
  userAgent: navigator.userAgent,
  userIdentity: getUserIdentity()
});

const recordAsync = async () => {
  if (recorded.value || props.author) return;
  try {
    await recordView(buildPayload());
    recorded.value = true;
    await fetchCount();
  } catch (requestError) {
    console.debug("[ViewCountBadge] record failed", requestError);
  }
};

const recordSync = () => {
  if (recorded.value || props.author) return;
  try {
    const body = JSON.stringify(buildPayload());
    const blob = new Blob([body], { type: "application/json" });
    navigator.sendBeacon?.("/api/views/record", blob);
    recorded.value = true;
  } catch (requestError) {
    console.debug("[ViewCountBadge] sync record failed", requestError);
  }
};

const handleVisibilityChange = () => {
  if (document.visibilityState === "hidden") {
    recordAsync();
  }
};

const handleBeforeUnload = () => {
  recordSync();
};

const handleInteraction = () => {
  hasInteraction.value = true;
};

onMounted(async () => {
  startedAt.value = Date.now();
  await fetchCount();

  window.addEventListener("beforeunload", handleBeforeUnload);
  window.addEventListener("pagehide", handleBeforeUnload);
  document.addEventListener("visibilitychange", handleVisibilityChange);

  if (props.fromList) {
    document.addEventListener("click", handleInteraction, { once: true });
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("beforeunload", handleBeforeUnload);
  window.removeEventListener("pagehide", handleBeforeUnload);
  document.removeEventListener("visibilitychange", handleVisibilityChange);
  document.removeEventListener("click", handleInteraction);
  recordAsync();
});
</script>

<style scoped>
.view-count-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  color: var(--ds-color-text-muted);
  font-size: 0.75rem;
  line-height: 1;
  opacity: 0.88;
}

.view-count-badge__spinner {
  animation: view-count-spin 1s linear infinite;
}

@keyframes view-count-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>
