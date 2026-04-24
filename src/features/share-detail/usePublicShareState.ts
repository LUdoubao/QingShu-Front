import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { fetchPublicQuoteDetailModel } from "@/entities/quote/api";
import type { QuoteDetailModel } from "@/entities/quote/model";
import { fetchShareDetail, verifyShareLink } from "@/entities/share/api";
import { useAuthSession } from "@/shared/auth/useAuthSession";

type PublicShareViewMode = "loading" | "error" | "password" | "login" | "forbidden" | "ready";

const accessLabels: Record<number, string> = {
  1: "Public",
  2: "Password protected",
  3: "Specified users"
};

const hasUserPermission = (authorizedUsers: Array<number | string> | undefined, userId: number | string | undefined) => {
  if (!authorizedUsers?.length || userId == null) {
    return false;
  }

  return authorizedUsers.some((item) => String(item) === String(userId));
};

export const usePublicShareState = () => {
  const route = useRoute();
  const router = useRouter();
  const { authenticated, user } = useAuthSession();

  const loading = ref(true);
  const error = ref("");
  const viewMode = ref<PublicShareViewMode>("loading");
  const password = ref("");
  const passwordError = ref("");
  const submittingPassword = ref(false);
  const quote = ref<QuoteDetailModel | null>(null);
  const shareDetail = ref<any>(null);

  const shareUrl = computed(() => {
    const shareType = String(route.params.type || "");
    const resourceId = String(route.params.id || "");
    const shareHash = String(route.params.hash || "");
    return [shareType, resourceId, shareHash].filter(Boolean).join("/");
  });

  const pageState = computed(() => {
    if (loading.value) return "loading";
    if (error.value) return "error";
    return "ready";
  });

  const stateTitle = computed(() => (error.value ? "Unable to load this share" : ""));
  const stateDescription = computed(() =>
    error.value ? error.value : "Try again, or open the link later."
  );

  const accessLabel = computed(() => {
    const accessControl = Number(shareDetail.value?.accessControl || 1);
    return accessLabels[accessControl] || "Shared content";
  });

  const loadQuote = async (quoteId: number | string) => {
    quote.value = await fetchPublicQuoteDetailModel(quoteId);
  };

  const resetState = () => {
    error.value = "";
    viewMode.value = "loading";
    password.value = "";
    passwordError.value = "";
    submittingPassword.value = false;
    quote.value = null;
    shareDetail.value = null;
  };

  const applyShareDetail = async (detail: any) => {
    shareDetail.value = detail;
    const accessControl = Number(detail?.accessControl || 1);

    if (accessControl === 1) {
      await loadQuote(detail.quoteId);
      viewMode.value = "ready";
      return;
    }

    if (accessControl === 2) {
      viewMode.value = "password";
      return;
    }

    if (accessControl === 3) {
      if (!authenticated.value) {
        viewMode.value = "login";
        return;
      }

      if (!hasUserPermission(detail?.authorizedUsers, user.value?.id)) {
        viewMode.value = "forbidden";
        return;
      }

      await loadQuote(detail.quoteId);
      viewMode.value = "ready";
      return;
    }

    throw new Error("Unsupported share access control");
  };

  const reload = async () => {
    if (!shareUrl.value) {
      loading.value = false;
      error.value = "The share link is incomplete.";
      viewMode.value = "error";
      return;
    }

    resetState();
    loading.value = true;

    try {
      const detail = await fetchShareDetail({
        shareUrl: shareUrl.value
      });
      await applyShareDetail(detail);
    } catch (requestError: any) {
      console.error("load public share failed", requestError);
      error.value = requestError?.message || "The share detail request failed.";
      viewMode.value = "error";
    } finally {
      loading.value = false;
    }
  };

  const submitPassword = async () => {
    if (!password.value.trim()) {
      passwordError.value = "Enter the password first.";
      return false;
    }

    submittingPassword.value = true;
    passwordError.value = "";

    try {
      const result = await verifyShareLink({
        shareLink: shareUrl.value,
        password: password.value.trim(),
        userId: user.value?.id
      });

      if (result?.valid === false) {
        throw new Error(result?.message || "Password verification failed.");
      }

      const nextQuoteId = result?.quoteId ?? result?.id ?? null;
      if (nextQuoteId == null) {
        throw new Error(result?.message || "Share verification did not return a quote id.");
      }

      await loadQuote(nextQuoteId);
      viewMode.value = "ready";
      return true;
    } catch (requestError: any) {
      console.error("verify public share password failed", requestError);
      passwordError.value = requestError?.message || "Password verification failed.";
      return false;
    } finally {
      submittingPassword.value = false;
    }
  };

  const goToLogin = async () => {
    await router.push({
      path: "/login",
      query: {
        redirect: route.fullPath
      }
    });
  };

  watch(
    () => shareUrl.value,
    () => {
      void reload();
    },
    { immediate: true }
  );

  return {
    quote,
    shareDetail,
    loading,
    error,
    pageState,
    stateTitle,
    stateDescription,
    viewMode,
    password,
    passwordError,
    submittingPassword,
    accessLabel,
    goToLogin,
    submitPassword,
    reload
  };
};
