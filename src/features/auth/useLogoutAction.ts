import { useRouter } from "vue-router";
import { logoutUser } from "@/entities/auth/api";
import { resetClientSessionState } from "@/features/auth/clientSessionState";
import { showToast } from "@/shared/lib/toast";

export const useLogoutAction = () => {
  const router = useRouter();

  const logout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      console.error("logoutUser failed", error);
    }

    try {
      resetClientSessionState(undefined, { clearAuth: true });
      await router.push("/");
    } catch (error) {
      showToast("Logout cleanup failed. Local session was cleared.");
      await router.push("/");
    }
  };

  return {
    logout
  };
};
