import { computed } from "vue";
import { useRoute } from "vue-router";
import { useAuthSession } from "@/shared/auth/useAuthSession";

const allowedPatterns = [/^\/quotes$/, /^\/quotes\/[^/]+$/, /^\/quoteRecommend$/, /^\/like\/hot$/];

export const useAssistantVisibility = () => {
  const route = useRoute();
  const { authenticated } = useAuthSession();

  const visible = computed(() => {
    if (!authenticated.value) return false;
    return allowedPatterns.some((pattern) => pattern.test(route.path));
  });

  return {
    visible
  };
};
