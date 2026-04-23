<template>
  <component :is="resolvedComponent" />
</template>

<script setup>
import { computed } from "vue";
import LegacyMobileQuoteUpdate from "@/pages/QuoteUpdate.vue";
import LegacyDesktopQuoteUpdate from "@/pages/QuoteUpdate_PC.vue";
import { useResponsiveDevice } from "@/shared/lib/device";

const { isMobile } = useResponsiveDevice();
const resolvedComponent = computed(() => (isMobile.value ? LegacyMobileQuoteUpdate : LegacyDesktopQuoteUpdate));
</script>
