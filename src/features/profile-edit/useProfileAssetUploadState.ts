import { computed, onBeforeUnmount, ref, watch, type Ref } from "vue";
import store from "@/store";
import { uploadUserAvatar, uploadUserBackground } from "@/entities/user/api";
import { setAuthSession, useAuthSession } from "@/shared/auth/useAuthSession";
import { showToast } from "@/utils/toast";

type AssetKind = "avatar" | "background";

export const useProfileAssetUploadState = (options: {
  userId: Ref<number | string | null | undefined>;
  currentUrl: Ref<string>;
  kind: AssetKind;
  onUploaded: (url: string) => void;
}) => {
  const { user } = useAuthSession();

  const selectedFile = ref<File | null>(null);
  const previewUrl = ref("");
  const uploading = ref(false);
  const error = ref("");

  const displayUrl = computed(() => previewUrl.value || options.currentUrl.value || "/images/default-avatar.jpg");
  const accept = options.kind === "avatar" ? "image/jpeg,image/png" : "image/*";
  const sizeLimitMb = options.kind === "avatar" ? 2 : 10;

  const revokePreview = () => {
    if (previewUrl.value && previewUrl.value.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl.value);
    }
  };

  const selectFile = (file: File | null) => {
    error.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      error.value = "仅支持图片文件";
      return;
    }

    const maxSize = sizeLimitMb * 1024 * 1024;
    if (file.size > maxSize) {
      error.value = `文件大小不能超过 ${sizeLimitMb}MB`;
      return;
    }

    revokePreview();
    selectedFile.value = file;
    previewUrl.value = URL.createObjectURL(file);
  };

  const clearSelection = () => {
    selectedFile.value = null;
    revokePreview();
    previewUrl.value = "";
    error.value = "";
  };

  const syncUserAsset = (patch: Record<string, unknown>) => {
    const nextUser = {
      ...(user.value || {}),
      ...patch
    };

    setAuthSession({ user: nextUser });
    store.commit("updateUser", patch);
  };

  const uploadSelected = async () => {
    if (!selectedFile.value || !options.userId.value || uploading.value) return false;

    uploading.value = true;
    error.value = "";

    try {
      const payload =
        options.kind === "avatar"
          ? await uploadUserAvatar({
              userId: options.userId.value,
              file: selectedFile.value
            })
          : await uploadUserBackground({
              userId: options.userId.value,
              file: selectedFile.value
            });

      const key = options.kind === "avatar" ? "avatarUrl" : "bgUrl";
      options.onUploaded(payload.url);
      syncUserAsset({ [key]: payload.url });
      showToast(options.kind === "avatar" ? "头像已更新" : "背景图已更新");
      clearSelection();
      return true;
    } catch (requestError: any) {
      error.value = requestError?.message || "上传失败，请稍后重试";
      showToast(error.value);
      return false;
    } finally {
      uploading.value = false;
    }
  };

  watch(
    () => options.currentUrl.value,
    () => {
      if (!selectedFile.value) {
        revokePreview();
        previewUrl.value = "";
      }
    }
  );

  onBeforeUnmount(() => {
    revokePreview();
  });

  return {
    accept,
    selectedFile,
    displayUrl,
    uploading,
    error,
    selectFile,
    clearSelection,
    uploadSelected
  };
};
