import { computed, reactive, ref } from "vue";
import { updatePassword } from "@/entities/auth/api";
import { useLogoutAction } from "@/features/auth/useLogoutAction";
import { showToast } from "@/shared/lib/toast";

export const usePasswordChangeState = () => {
  const { logout } = useLogoutAction();
  const form = reactive({
    oldPassword: "",
    newPassword: "",
    confirmNewPassword: ""
  });
  const errors = reactive({
    oldPassword: "",
    newPassword: "",
    confirmNewPassword: ""
  });
  const loading = ref(false);

  const validateOldPassword = () => {
    errors.oldPassword = form.oldPassword.trim() ? "" : "请输入当前密码";
  };

  const validateNewPassword = () => {
    const value = form.newPassword.trim();
    if (!value) {
      errors.newPassword = "请输入新密码";
      return;
    }
    if (value.length < 8 || value.length > 20) {
      errors.newPassword = "密码长度需在 8 到 20 位之间";
      return;
    }
    if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) {
      errors.newPassword = "密码需同时包含字母和数字";
      return;
    }
    if (value === form.oldPassword.trim()) {
      errors.newPassword = "新密码不能与旧密码相同";
      return;
    }
    errors.newPassword = "";
  };

  const validateConfirmPassword = () => {
    const value = form.confirmNewPassword.trim();
    if (!value) {
      errors.confirmNewPassword = "请再次输入新密码";
      return;
    }
    errors.confirmNewPassword = value === form.newPassword.trim() ? "" : "两次输入的密码不一致";
  };

  const passwordStrength = computed(() => {
    const value = form.newPassword.trim();
    if (!value) return { text: "", level: "empty" };
    if (value.length >= 12 && /[A-Z]/.test(value) && /[a-z]/.test(value) && /\d/.test(value)) {
      return { text: "强", level: "strong" };
    }
    if (value.length >= 10 && /[A-Za-z]/.test(value) && /\d/.test(value)) {
      return { text: "中", level: "medium" };
    }
    return { text: "弱", level: "weak" };
  });

  const isFormValid = computed(() => {
    const oldPassword = form.oldPassword.trim();
    const newPassword = form.newPassword.trim();
    const confirmPassword = form.confirmNewPassword.trim();

    return Boolean(
      oldPassword &&
        newPassword &&
        confirmPassword &&
        newPassword.length >= 8 &&
        newPassword.length <= 20 &&
        /[A-Za-z]/.test(newPassword) &&
        /\d/.test(newPassword) &&
        newPassword !== oldPassword &&
        confirmPassword === newPassword
    );
  });

  const submit = async () => {
    if (!isFormValid.value || loading.value) return false;
    validateOldPassword();
    validateNewPassword();
    validateConfirmPassword();
    loading.value = true;
    try {
      await updatePassword({
        oldPassword: form.oldPassword.trim(),
        newPassword: form.newPassword.trim()
      });
      showToast("密码更新成功，请重新登录");
      await logout();
      return true;
    } catch (submitError: any) {
      console.error("updatePassword failed", submitError);
      showToast(submitError?.message || "密码更新失败");
      return false;
    } finally {
      loading.value = false;
    }
  };

  return {
    form,
    errors,
    loading,
    passwordStrength,
    isFormValid,
    validateOldPassword,
    validateNewPassword,
    validateConfirmPassword,
    submit
  };
};
