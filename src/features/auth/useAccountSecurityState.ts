import { computed, ref } from "vue";
import { useAuthSession } from "@/shared/auth/useAuthSession";
import { fetchEditableEmail } from "@/entities/auth/api";

export const useAccountSecurityState = () => {
  const { user } = useAuthSession();
  const loading = ref(false);
  const email = ref("");

  const displayName = computed(() => user.value?.nickname || user.value?.username || "User");
  const avatarUrl = computed(() => user.value?.avatarUrl || "/images/default-avatar.jpg");
  const username = computed(() => user.value?.username || "");
  const userId = computed(() => user.value?.id || "");

  const loadEmail = async () => {
    loading.value = true;
    try {
      const payload = await fetchEditableEmail();
      email.value = payload.email;
      return email.value;
    } catch (error) {
      console.error("loadEmail failed", error);
      email.value = user.value?.email || "";
      return email.value;
    } finally {
      loading.value = false;
    }
  };

  return {
    loading,
    email,
    displayName,
    avatarUrl,
    username,
    userId,
    loadEmail
  };
};
