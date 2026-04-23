import axios from "axios";
import { ENV } from "@/config/env";
import { clearAuthSession, emitAuthExpired, getToken } from "@/shared/auth/session";

const httpClient = axios.create({
  baseURL: `${ENV.API_FRONT}/api`,
  headers: {
    "Content-Type": "application/json"
  }
});

httpClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token && config.url !== "/user/login") {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.config?.skipErrorHandler) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401) {
      clearAuthSession();
      emitAuthExpired();
    }

    return Promise.reject(error);
  }
);

export default httpClient;
