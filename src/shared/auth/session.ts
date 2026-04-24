import { computed, ref } from "vue";
import { readJSON, readStorage, removeStorage, writeJSON, writeStorage } from "@/shared/lib/storage";

export const AUTH_EXPIRED_EVENT = "qingshu:auth-expired";
export const TOKEN_KEY = "token";
export const USER_KEY = "user";
export const REFRESH_TOKEN_KEY = "refreshToken";

const tokenState = ref(readStorage(localStorage, TOKEN_KEY));
const refreshTokenState = ref(readStorage(localStorage, REFRESH_TOKEN_KEY));
const userState = ref(readJSON(localStorage, USER_KEY, null));

export const syncAuthSessionFromStorage = () => {
  tokenState.value = readStorage(localStorage, TOKEN_KEY);
  refreshTokenState.value = readStorage(localStorage, REFRESH_TOKEN_KEY);
  userState.value = readJSON(localStorage, USER_KEY, null);
};

export const getToken = (): string => tokenState.value || readStorage(localStorage, TOKEN_KEY);
export const getRefreshToken = (): string => refreshTokenState.value || readStorage(localStorage, REFRESH_TOKEN_KEY);
export const getUser = <T = any>(): T | null => (userState.value as T | null) ?? readJSON<T | null>(localStorage, USER_KEY, null);

export const setAuthSession = (payload: { token?: string; refreshToken?: string; user?: unknown }) => {
  if (payload.token) {
    tokenState.value = payload.token;
    writeStorage(localStorage, TOKEN_KEY, payload.token);
  }
  if (payload.refreshToken) {
    refreshTokenState.value = payload.refreshToken;
    writeStorage(localStorage, REFRESH_TOKEN_KEY, payload.refreshToken);
  }
  if (payload.user) {
    userState.value = payload.user;
    writeJSON(localStorage, USER_KEY, payload.user);
  }
};

export const patchAuthSessionUser = <T extends Record<string, unknown> = Record<string, unknown>>(
  patch: Partial<T>
) => {
  const nextUser = {
    ...(getUser<T>() || ({} as T)),
    ...patch
  };

  setAuthSession({ user: nextUser });
  return nextUser;
};

export const clearAuthSession = () => {
  tokenState.value = "";
  refreshTokenState.value = "";
  userState.value = null;
  removeStorage(localStorage, TOKEN_KEY);
  removeStorage(localStorage, USER_KEY);
  removeStorage(localStorage, REFRESH_TOKEN_KEY);
  sessionStorage.clear();
};

export const isAuthenticated = (): boolean => Boolean(getToken() && getUser());

export const emitAuthExpired = (reason = "401") => {
  window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT, { detail: { reason } }));
};

export const useAuthSession = () => {
  const token = computed(() => tokenState.value);
  const user = computed(() => userState.value);
  const authenticated = computed(() => Boolean(tokenState.value && userState.value));

  return {
    token,
    user,
    authenticated,
    setAuthSession,
    patchAuthSessionUser,
    clearAuthSession
  };
};
