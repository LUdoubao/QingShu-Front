import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import store from "@/store";
import { fetchEditableProfile, updateEditableProfile } from "@/entities/user/api";
import { setAuthSession, useAuthSession } from "@/shared/auth/useAuthSession";
import { showToast } from "@/utils/toast";

type PageState = "loading" | "empty" | "error" | "forbidden" | "disabled" | "ready";
const NICKNAME_LIMIT = 16;

export const useNicknameEditState = () => {
  const route = useRoute();
  const router = useRouter();
  const { user } = useAuthSession();

  const loading = ref(false);
  const saving = ref(false);
  const error = ref("");
  const userId = ref<number | string | null>(null);
  const currentNickname = ref("");
  const signature = ref("");
  const nickname = ref("");

  const currentUserId = computed(() => String(user.value?.id || ""));
  const targetUserId = computed(() => String(route.params.userId || ""));

  const pageState = computed<PageState>(() => {
    if (loading.value) return "loading";
    if (error.value) return "error";
    if (!userId.value) return "empty";
    return "ready";
  });

  const nicknameError = computed(() => {
    const value = nickname.value.trim();
    if (!value) return "昵称不能为空";
    if (value.length > NICKNAME_LIMIT) return `昵称不能超过 ${NICKNAME_LIMIT} 个字符`;
    return "";
  });

  const canSave = computed(() => Boolean(userId.value) && !nicknameError.value && nickname.value.trim() !== currentNickname.value);

  const ensureEditable = () => {
    if (!currentUserId.value || !targetUserId.value) return false;
    if (currentUserId.value === targetUserId.value) return true;

    showToast("没有权限修改他人昵称");
    router.replace(`/user/profile/${targetUserId.value}`);
    return false;
  };

  const syncUser = (nextNickname: string) => {
    const nextUser = {
      ...(user.value || {}),
      nickname: nextNickname
    };

    setAuthSession({ user: nextUser });
    store.commit("updateUser", { nickname: nextNickname });
  };

  const loadProfile = async () => {
    if (!ensureEditable()) return;
    loading.value = true;
    error.value = "";

    try {
      const payload = await fetchEditableProfile();
      userId.value = payload.id;
      currentNickname.value = payload.nickname;
      signature.value = payload.signature;
      nickname.value = payload.nickname;
    } catch (requestError: any) {
      userId.value = null;
      error.value = requestError?.message || "昵称资料加载失败";
    } finally {
      loading.value = false;
    }
  };

  const saveNickname = async () => {
    if (!userId.value || !canSave.value || saving.value) return false;

    saving.value = true;
    try {
      await updateEditableProfile({
        userId: userId.value,
        nickname: nickname.value.trim(),
        signature: signature.value
      });

      currentNickname.value = nickname.value.trim();
      syncUser(currentNickname.value);
      showToast("昵称已更新");
      router.back();
      return true;
    } catch (requestError: any) {
      showToast(requestError?.message || "昵称更新失败");
      return false;
    } finally {
      saving.value = false;
    }
  };

  onMounted(() => {
    void loadProfile();
  });

  return {
    nickname,
    currentNickname,
    loading,
    saving,
    pageState,
    stateTitle: computed(() => (error.value ? error.value : "暂无昵称数据")),
    stateDescription: computed(() => (error.value ? "请稍后重试。" : "当前昵称不可编辑。")),
    nicknameError,
    canSave,
    loadProfile,
    saveNickname
  };
};
