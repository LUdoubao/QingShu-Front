import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { loginUser } from "@/entities/auth/api";
import { useDialogChatStore } from "@/features/chat-session/useDialogChatStore";
import { setAuthSession, useAuthSession } from "@/shared/auth/useAuthSession";
import { showToast } from "@/shared/lib/toast";

export const useLoginState = () => {
  const router = useRouter();
  const route = useRoute();
  const { authenticated } = useAuthSession();
  const dialogChatStore = useDialogChatStore();

  const username = ref("");
  const password = ref("");
  const loading = ref(false);
  const error = ref("");
  const showPassword = ref(false);

  const isFormValid = computed(() => Boolean(username.value.trim() && password.value.trim()));

  const clearError = () => {
    error.value = "";
  };

  const submit = async () => {
    if (!isFormValid.value || loading.value) return false;

    loading.value = true;
    error.value = "";
    try {
      const session = await loginUser({
        username: username.value.trim(),
        password: password.value
      });
      setAuthSession({
        token: session.token,
        user: session
      });
      await dialogChatStore.handleLogin();
      const redirectTarget =
        typeof route.query.redirect === "string" && route.query.redirect ? route.query.redirect : "/quotes";
      await router.push(redirectTarget);
      return true;
    } catch (submitError: any) {
      console.error("login failed", submitError);
      error.value = submitError?.message || "Login failed";
      showToast(error.value);
      return false;
    } finally {
      loading.value = false;
    }
  };

  return {
    username,
    password,
    loading,
    error,
    showPassword,
    isFormValid,
    authenticated,
    clearError,
    submit
  };
};
