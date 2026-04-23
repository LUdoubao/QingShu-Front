import { computed, onBeforeUnmount, ref } from "vue";
import store from "@/store";
import { checkEmailAvailable, fetchEditableEmail, sendEmailVerificationCode, updateEmail } from "@/entities/auth/api";
import { setAuthSession, useAuthSession } from "@/shared/auth/useAuthSession";
import { showToast } from "@/utils/toast";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const useEmailUpdateState = () => {
  const { user } = useAuthSession();
  const currentEmail = ref("");
  const newEmail = ref("");
  const verificationCode = ref("");
  const emailError = ref("");
  const checkingEmail = ref(false);
  const loading = ref(false);
  const sendingCode = ref(false);
  const countdown = ref(0);
  const countdownTimer = ref<ReturnType<typeof setInterval> | null>(null);

  const isEmailValid = computed(
    () =>
      Boolean(newEmail.value.trim()) &&
      emailRegex.test(newEmail.value.trim()) &&
      newEmail.value.trim() !== currentEmail.value &&
      !emailError.value
  );
  const isFormValid = computed(() => isEmailValid.value && Boolean(verificationCode.value.trim()));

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

  const loadCurrentEmail = async () => {
    try {
      const payload = await fetchEditableEmail();
      currentEmail.value = payload.email;
      return payload.email;
    } catch (loadError) {
      console.error("loadCurrentEmail failed", loadError);
      currentEmail.value = user.value?.email || "";
      return currentEmail.value;
    }
  };

  const validateEmail = async () => {
    const value = newEmail.value.trim();
    if (!value) {
      emailError.value = "";
      return true;
    }
    if (!emailRegex.test(value)) {
      emailError.value = "Enter a valid email address";
      return false;
    }
    if (value === currentEmail.value) {
      emailError.value = "New email must be different from the current email";
      return false;
    }
    checkingEmail.value = true;
    try {
      const available = await checkEmailAvailable(value);
      emailError.value = available ? "" : "This email is already registered";
      return available;
    } catch (checkError) {
      console.error("validateEmail failed", checkError);
      emailError.value = "Email availability check failed";
      return false;
    } finally {
      checkingEmail.value = false;
    }
  };

  const sendCode = async () => {
    if (!(await validateEmail()) || sendingCode.value || countdown.value > 0) return false;
    sendingCode.value = true;
    try {
      await sendEmailVerificationCode(newEmail.value.trim());
      startCountdown();
      showToast("Verification code sent");
      return true;
    } catch (sendError: any) {
      console.error("sendEmailVerificationCode failed", sendError);
      showToast(sendError?.message || "Send verification code failed");
      return false;
    } finally {
      sendingCode.value = false;
    }
  };

  const submit = async () => {
    if (!isFormValid.value || !user.value?.id || loading.value) return false;
    loading.value = true;
    try {
      await updateEmail({
        userId: user.value.id,
        email: newEmail.value.trim(),
        code: verificationCode.value.trim()
      });
      const nextUser = {
        ...(user.value || {}),
        email: newEmail.value.trim()
      };
      setAuthSession({ user: nextUser });
      store.commit("updateUser", { email: newEmail.value.trim() });
      showToast("Email updated");
      currentEmail.value = newEmail.value.trim();
      newEmail.value = "";
      verificationCode.value = "";
      return true;
    } catch (submitError: any) {
      console.error("updateEmail failed", submitError);
      showToast(submitError?.message || "Update email failed");
      return false;
    } finally {
      loading.value = false;
    }
  };

  onBeforeUnmount(() => {
    if (countdownTimer.value) clearInterval(countdownTimer.value);
  });

  return {
    currentEmail,
    newEmail,
    verificationCode,
    emailError,
    checkingEmail,
    loading,
    sendingCode,
    countdown,
    isEmailValid,
    isFormValid,
    loadCurrentEmail,
    validateEmail,
    sendCode,
    submit
  };
};
