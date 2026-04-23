import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import store from "@/store";
import { fetchEditableProfile, updateEditableProfile } from "@/entities/user/api";
import { setAuthSession, useAuthSession } from "@/shared/auth/useAuthSession";
import { showToast } from "@/utils/toast";

type PageState = "loading" | "empty" | "error" | "forbidden" | "disabled" | "ready";
const SIGNATURE_LIMIT = 100;

export const useSignatureEditState = () => {
  const route = useRoute();
  const router = useRouter();
  const { user } = useAuthSession();

  const loading = ref(false);
  const saving = ref(false);
  const error = ref("");
  const userId = ref<number | string | null>(null);
  const nickname = ref("");
  const currentSignature = ref("");
  const signature = ref("");

  const currentUserId = computed(() => String(user.value?.id || ""));
  const targetUserId = computed(() => String(route.params.userId || ""));

  const pageState = computed<PageState>(() => {
    if (loading.value) return "loading";
    if (error.value) return "error";
    if (!userId.value) return "empty";
    return "ready";
  });

  const signatureError = computed(() => {
    const value = signature.value.trim();
    if (value.length > SIGNATURE_LIMIT) return `个性签名不能超过 ${SIGNATURE_LIMIT} 个字符`;
    return "";
  });

  const canSave = computed(() => Boolean(userId.value) && !signatureError.value && signature.value.trim() !== currentSignature.value);

  const ensureEditable = () => {
    if (!currentUserId.value || !targetUserId.value) return false;
    if (currentUserId.value === targetUserId.value) return true;

    showToast("没有权限修改他人签名");
    router.replace(`/user/profile/${targetUserId.value}`);
    return false;
  };

  const syncUser = (nextSignature: string) => {
    const nextUser = {
      ...(user.value || {}),
      signature: nextSignature
    };

    setAuthSession({ user: nextUser });
    store.commit("updateUser", { signature: nextSignature });
  };

  const loadProfile = async () => {
    if (!ensureEditable()) return;
    loading.value = true;
    error.value = "";

    try {
      const payload = await fetchEditableProfile();
      userId.value = payload.id;
      nickname.value = payload.nickname;
      currentSignature.value = payload.signature;
      signature.value = payload.signature;
    } catch (requestError: any) {
      userId.value = null;
      error.value = requestError?.message || "签名资料加载失败";
    } finally {
      loading.value = false;
    }
  };

  const saveSignature = async () => {
    if (!userId.value || !canSave.value || saving.value) return false;

    saving.value = true;
    try {
      await updateEditableProfile({
        userId: userId.value,
        nickname: nickname.value,
        signature: signature.value.trim()
      });

      currentSignature.value = signature.value.trim();
      syncUser(currentSignature.value);
      showToast("个性签名已更新");
      router.back();
      return true;
    } catch (requestError: any) {
      showToast(requestError?.message || "个性签名更新失败");
      return false;
    } finally {
      saving.value = false;
    }
  };

  onMounted(() => {
    void loadProfile();
  });

  return {
    signature,
    currentSignature,
    loading,
    saving,
    pageState,
    stateTitle: computed(() => (error.value ? error.value : "暂无签名数据")),
    stateDescription: computed(() => (error.value ? "请稍后重试。" : "当前签名不可编辑。")),
    signatureError,
    canSave,
    loadProfile,
    saveSignature
  };
};
