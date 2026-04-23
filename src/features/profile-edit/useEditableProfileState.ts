import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import store from "@/store";
import { fetchEditableProfile, updateEditableProfile } from "@/entities/user/api";
import type { EditableProfileModel } from "@/entities/user/model";
import { setAuthSession, useAuthSession } from "@/shared/auth/useAuthSession";
import { showToast } from "@/utils/toast";

type PageState = "loading" | "empty" | "error" | "forbidden" | "disabled" | "ready";

const NICKNAME_LIMIT = 16;
const SIGNATURE_LIMIT = 100;

export const useEditableProfileState = () => {
  const route = useRoute();
  const router = useRouter();
  const { user } = useAuthSession();

  const loading = ref(false);
  const saving = ref(false);
  const error = ref("");
  const profile = ref<EditableProfileModel | null>(null);
  const nickname = ref("");
  const signature = ref("");

  const currentUserId = computed(() => String(user.value?.id || ""));
  const targetUserId = computed(() => String(route.params.userId || ""));

  const pageState = computed<PageState>(() => {
    if (loading.value) return "loading";
    if (error.value) return "error";
    if (!profile.value) return "empty";
    return "ready";
  });

  const nicknameError = computed(() => {
    const value = nickname.value.trim();
    if (!value) return "昵称不能为空";
    if (value.length > NICKNAME_LIMIT) return `昵称不能超过 ${NICKNAME_LIMIT} 个字符`;
    return "";
  });

  const signatureError = computed(() => {
    const value = signature.value.trim();
    if (value.length > SIGNATURE_LIMIT) return `个性签名不能超过 ${SIGNATURE_LIMIT} 个字符`;
    return "";
  });

  const canSave = computed(() => {
    if (!profile.value) return false;
    if (nicknameError.value || signatureError.value) return false;

    const nicknameChanged = nickname.value.trim() !== profile.value.nickname;
    const signatureChanged = signature.value.trim() !== profile.value.signature;
    return nicknameChanged || signatureChanged;
  });

  const ensureEditable = () => {
    if (!currentUserId.value || !targetUserId.value) return false;
    if (currentUserId.value === targetUserId.value) return true;

    showToast("没有权限编辑他人资料");
    router.replace(`/user/profile/${targetUserId.value}`);
    return false;
  };

  const syncSessionUser = (patch: Partial<EditableProfileModel>) => {
    const nextUser = {
      ...(user.value || {}),
      ...patch
    };

    setAuthSession({ user: nextUser });
    store.commit("updateUser", patch);
  };

  const loadProfile = async () => {
    if (!ensureEditable()) return;

    loading.value = true;
    error.value = "";

    try {
      const payload = await fetchEditableProfile();
      profile.value = payload;
      nickname.value = payload.nickname;
      signature.value = payload.signature;
    } catch (requestError: any) {
      profile.value = null;
      error.value = requestError?.message || "资料加载失败";
    } finally {
      loading.value = false;
    }
  };

  const updateAvatarUrl = (url: string) => {
    if (!profile.value || !url) return;
    profile.value = {
      ...profile.value,
      avatarUrl: url
    };
    syncSessionUser({ avatarUrl: url });
  };

  const updateBackgroundUrl = (url: string) => {
    if (!profile.value || !url) return;
    profile.value = {
      ...profile.value,
      bgUrl: url
    };
    syncSessionUser({ bgUrl: url });
  };

  const saveProfile = async () => {
    if (!profile.value || !canSave.value || saving.value) return false;

    saving.value = true;

    try {
      await updateEditableProfile({
        userId: profile.value.id,
        nickname: nickname.value.trim(),
        signature: signature.value.trim()
      });

      profile.value = {
        ...profile.value,
        nickname: nickname.value.trim(),
        signature: signature.value.trim()
      };

      syncSessionUser({
        nickname: profile.value.nickname,
        signature: profile.value.signature
      });

      showToast("资料已更新");
      router.back();
      return true;
    } catch (requestError: any) {
      showToast(requestError?.message || "资料更新失败");
      return false;
    } finally {
      saving.value = false;
    }
  };

  onMounted(() => {
    void loadProfile();
  });

  return {
    profile,
    nickname,
    signature,
    loading,
    saving,
    pageState,
    stateTitle: computed(() => (error.value ? error.value : "暂无资料数据")),
    stateDescription: computed(() => (error.value ? "请稍后重试。" : "当前资料不可编辑或已失效。")),
    nicknameError,
    signatureError,
    canSave,
    loadProfile,
    saveProfile,
    updateAvatarUrl,
    updateBackgroundUrl
  };
};
