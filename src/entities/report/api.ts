import { httpClient, unwrapResponseData } from "@/shared/api";

export const submitReport = async (payload: Record<string, unknown>) => {
  const response = await httpClient.post("/user/report/submit", payload);
  return unwrapResponseData<any>(response);
};
