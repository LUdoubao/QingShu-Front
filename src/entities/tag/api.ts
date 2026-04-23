import { httpClient, unwrapResponseData } from "@/shared/api";

export const fetchTagOptions = async (params: Record<string, unknown>) => {
  const response = await httpClient.post("/tag/list", params);
  return unwrapResponseData<any>(response);
};
