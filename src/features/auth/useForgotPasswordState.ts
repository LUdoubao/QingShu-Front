import { computed, onBeforeUnmount, ref } from "vue";
import { useRouter } from "vue-router";
import {
  requestPasswordResetCode,
  resetPassword,
  verifyPasswordResetCode
} from "@/entities/auth/api";
import { showToast } from "@/shared/lib/toast";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const useForgotPasswordState = () => {
  const router = useRouter();

  const step = ref<1 | 2>(1);
  const email = ref("");
  const code = ref("");
  const newPassword = ref("");
  const confirmPassword = ref("");
  const loading = ref(false);
  const sendingCode = ref(false);
  const countdown = ref(0);
  const error = ref("");
  const showPassword = ref(false);
  const showConfirmPassword = ref(false);
  const countdownTimer = ref<ReturnType<typeof setInterval> | null>(null);

  const isEmailValid = computed(() => emailRegex.test(email.value));
  const passwordsMatch = computed(() => newPassword.value && newPassword.value === confirmPassword.value);
  const isPasswordValid = computed(() => newPassword.value.length >= 8 && newPassword.value.length <= 20);
  const canSendCode = computed(() => isEmailValid.value && !sendingCode.value && countdown.value === 0);

  const clearError = () => {
    error.value = "";
  };

  const startCountdown = () => {
    countdown.value = 60;
    if (countdownTimer.value) clearInterval(countdownTimer.value);
    countdownTimer.value = setInterval(() => {
      countdown.value -= 1;
      if (countdown.value <= 0 && countdownTimer.value) {
        clearInterval(countdownTimer.value);
        countdownTimer.value = null;
      }
    }, 1000);
  };

  const sendCode = async () => {
    if (!canSendCode.value) return false;
    sendingCode.value = true;
    error.value = "";
    try {
      await requestPasswordResetCode({ email: email.value.trim() });
      startCountdown();
      showToast("Verification code sent");
      return true;
    } catch (sendError: any) {
      console.error("requestPasswordResetCode failed", sendError);
      error.value = sendError?.message || "Send verification code failed";
      showToast(error.value);
      return false;
    } finally {
      sendingCode.value = false;
    }
  };

  const verify = async () => {
    if (!isEmailValid.value || !code.value.trim()) {
      error.value = "Enter email and verification code";
      return false;
    }
    loading.value = true;
    error.value = "";
    try {
      await verifyPasswordResetCode({
        email: email.value.trim(),
        code: code.value.trim()
      });
      step.value = 2;
      showToast("Verification successful");
      return true;
    } catch (verifyError: any) {
      console.error("verifyPasswordResetCode failed", verifyError);
      error.value = verifyError?.message || "Verification failed";
      showToast(error.value);
      return false;
    } finally {
      loading.value = false;
    }
  };

  const submit = async () => {
    if (!isPasswordValid.value || !passwordsMatch.value) {
      error.value = "Confirm the new password";
      return false;
    }
    loading.value = true;
    error.value = "";
    try {
      await resetPassword({
        email: email.value.trim(),
        code: code.value.trim(),
        newPassword: newPassword.value
      });
      showToast("Password reset successful. Please log in.");
      await router.push("/login");
      return true;
    } catch (submitError: any) {
      console.error("resetPassword failed", submitError);
      error.value = submitError?.message || "Reset password failed";
      showToast(error.value);
      return false;
    } finally {
      loading.value = false;
    }
  };

  onBeforeUnmount(() => {
    if (countdownTimer.value) clearInterval(countdownTimer.value);
  });

  return {
    step,
    email,
    code,
    newPassword,
    confirmPassword,
    loading,
    sendingCode,
    countdown,
    error,
    showPassword,
    showConfirmPassword,
    isEmailValid,
    isPasswordValid,
    passwordsMatch,
    canSendCode,
    clearError,
    sendCode,
    verify,
    submit
  };
};
