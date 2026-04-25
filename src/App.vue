<template>
  <router-view v-slot="{ Component, route }">
    <keep-alive :include="cachedViews">
      <component :is="Component" :key="route.fullPath" />
    </keep-alive>
  </router-view>
  <AssistantHost />
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";
import { useRouter } from "vue-router";
import { isMobile } from "@/shared/lib/device";
import AssistantHost from "@/widgets/assistant/AssistantHost.vue";

const router = useRouter();
const cachedViews = ref(["QuoteList", "QuoteRecommend"]);
let lastIsMobile = isMobile();

const handleResize = () => {
  const currentIsMobile = isMobile();
  if (currentIsMobile !== lastIsMobile && router.currentRoute.value.name === "PersonalCenter") {
    lastIsMobile = currentIsMobile;
    router.replace(router.currentRoute.value.fullPath);
  }
};

onMounted(() => {
  window.addEventListener("resize", handleResize);
});

onUnmounted(() => {
  window.removeEventListener("resize", handleResize);
});
</script>
