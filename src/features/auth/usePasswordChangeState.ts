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
    errors.oldPassword = form.oldPassword.trim() ? "" : "Enter your current password";
  };

  const validateNewPassword = () => {
    const value = form.newPassword.trim();
    if (!value) {
      errors.newPassword = "Enter a new password";
      return;
    }
    if (value.length < 8 || value.length > 20) {
      errors.newPassword = "Password must be between 8 and 20 characters";
      return;
    }
    if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) {
      errors.newPassword = "Password must contain letters and numbers";
      return;
    }
    if (value === form.oldPassword.trim()) {
      errors.newPassword = "New password must be different from the old password";
      return;
    }
    errors.newPassword = "";
  };

  const validateConfirmPassword = () => {
    const value = form.confirmNewPassword.trim();
    if (!value) {
      errors.confirmNewPassword = "Confirm your new password";
      return;
    }
    errors.confirmNewPassword = value === form.newPassword.trim() ? "" : "Passwords do not match";
  };

  const passwordStrength = computed(() => {
    const value = form.newPassword.trim();
    if (!value) return { text: "", level: "empty" };
    if (value.length >= 12 && /[A-Z]/.test(value) && /[a-z]/.test(value) && /\d/.test(value)) {
      return { text: "Strong", level: "strong" };
    }
    if (value.length >= 10 && /[A-Za-z]/.test(value) && /\d/.test(value)) {
      return { text: "Medium", level: "medium" };
    }
    return { text: "Weak", level: "weak" };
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
      showToast("Password updated. Please sign in again.");
      await logout();
      return true;
    } catch (submitError: any) {
      console.error("updatePassword failed", submitError);
      showToast(submitError?.message || "Update password failed");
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
