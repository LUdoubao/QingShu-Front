import { httpClient, unwrapResponseData } from "@/shared/api";

export const submitReport = async (payload: Record<string, unknown>, userId?: number | string) => {
  const response = await httpClient.post("/user/report/submit", payload, {
    headers: userId ? { userId } : undefined,
    skipErrorHandler: true
  });
  return unwrapResponseData<any>(response);
};
