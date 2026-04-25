import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { registerUser, requestRegistrationCode } from "@/entities/auth/api";
import { showToast } from "@/shared/lib/toast";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernameRegex = /^[a-zA-Z0-9_]+$/;

export const useRegisterState = () => {
  const router = useRouter();

  const username = ref("");
  const email = ref("");
  const password = ref("");
  const confirmPassword = ref("");
  const verificationCode = ref("");
  const loading = ref(false);
  const sendingCode = ref(false);
  const countdown = ref(0);
  const showPassword = ref(false);
  const showConfirmPassword = ref(false);
  const error = ref("");
  const countdownTimer = ref<ReturnType<typeof setInterval> | null>(null);

  const isEmailValid = computed(() => emailRegex.test(email.value));
  const isUsernameValid = computed(() => usernameRegex.test(username.value));
  const isPasswordValid = computed(() => password.value.length >= 8 && password.value.length <= 20);
  const passwordsMatch = computed(() => password.value && password.value === confirmPassword.value);
  const canSendCode = computed(
    () => isEmailValid.value && isUsernameValid.value && isPasswordValid.value && !sendingCode.value && countdown.value === 0
  );
  const isFormValid = computed(
    () =>
      isEmailValid.value &&
      isUsernameValid.value &&
      isPasswordValid.value &&
      passwordsMatch.value &&
      Boolean(verificationCode.value.trim())
  );

  const clearError = () => {
    error.value = "";
  };

  const startCountdown = () => {
    countdown.value = 60;
    if (countdownTimer.value) {
      clearInterval(countdownTimer.value);
    }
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
      await requestRegistrationCode({
        username: username.value.trim(),
        email: email.value.trim(),
        password: password.value
      });
      startCountdown();
      showToast("Verification code sent");
      return true;
    } catch (sendError: any) {
      console.error("requestRegistrationCode failed", sendError);
      error.value = sendError?.message || "Send verification code failed";
      showToast(error.value);
      return false;
    } finally {
      sendingCode.value = false;
    }
  };

  const submit = async () => {
    if (!isFormValid.value || loading.value) return false;

    loading.value = true;
    error.value = "";
    try {
      await registerUser({
        username: username.value.trim(),
        email: email.value.trim(),
        password: password.value,
        code: verificationCode.value.trim()
      });
      showToast("Registration successful. Please log in.");
      await router.push("/login");
      return true;
    } catch (submitError: any) {
      console.error("registerUser failed", submitError);
      error.value = submitError?.message || "Register failed";
      showToast(error.value);
      return false;
    } finally {
      loading.value = false;
    }
  };

  return {
    username,
    email,
    password,
    confirmPassword,
    verificationCode,
    loading,
    sendingCode,
    countdown,
    showPassword,
    showConfirmPassword,
    error,
    isEmailValid,
    isUsernameValid,
    isPasswordValid,
    passwordsMatch,
    canSendCode,
    isFormValid,
    clearError,
    sendCode,
    submit
  };
};
