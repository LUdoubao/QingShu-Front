import { onBeforeUnmount, onMounted, ref } from "vue";

export const MOBILE_BREAKPOINT = 768;

export const isMobileViewport = (width = window?.innerWidth ?? 0): boolean => width < MOBILE_BREAKPOINT;

export const isMobileUserAgent = (userAgent = typeof navigator !== "undefined" ? navigator.userAgent.toLowerCase() : ""): boolean =>
  /mobile|android|iphone|ipad|ipod|ios|blackberry|windows phone/.test(userAgent);

export const isMobile = (): boolean => {
  if (typeof window !== "undefined" && typeof window.innerWidth === "number") {
    return isMobileViewport(window.innerWidth);
  }

  return isMobileUserAgent();
};

export const useResponsiveDevice = () => {
  const mobile = ref(isMobile());

  const sync = () => {
    mobile.value = isMobile();
  };

  onMounted(() => {
    window.addEventListener("resize", sync);
  });

  onBeforeUnmount(() => {
    window.removeEventListener("resize", sync);
  });

  return {
    isMobile: mobile,
    sync
  };
};
