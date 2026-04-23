import type { AxiosResponse } from "axios";

export interface BusinessResponse<T> {
  code: number;
  data: T;
  message?: string;
  success?: boolean;
}

export const unwrapResponseData = <T>(response: AxiosResponse<BusinessResponse<T>>): T => {
  const payload = response.data;
  if (payload?.code === 200 || payload?.success === true) {
    return payload.data;
  }

  throw new Error(payload?.message || "请求失败");
};
