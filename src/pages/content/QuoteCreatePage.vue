<template>
  <component :is="resolvedComponent" />
</template>

<script setup>
import { computed } from "vue";
import LegacyMobileQuoteCreate from "@/pages/QuoteCreate.vue";
import LegacyDesktopQuoteCreate from "@/pages/QuoteCreate_PC.vue";
import { useResponsiveDevice } from "@/shared/lib/device";

const { isMobile } = useResponsiveDevice();
const resolvedComponent = computed(() => (isMobile.value ? LegacyMobileQuoteCreate : LegacyDesktopQuoteCreate));
</script>
